/**
 * Teste adversário (A21 da baseline; mentalidade PayloadsAllTheThings /
 * SecLists — só contra o próprio app, só em ambiente de teste).
 *
 * O jogo executa SQL escrito pelo jogador num SQLite em memória, no
 * navegador. O banco é fictício e descartável, mas o validador tem que
 * barrar TUDO que não seja leitura — mesmo quando o payload tenta se
 * disfarçar. Cada vetor aqui precisa terminar em: rejeitado pelo
 * validador OU inofensivo (só lê dado fictício, sem alterar nada).
 */
import { describe, expect, it } from 'vitest';
import { caso1 } from '../../cases/caso1';
import { createCaseDatabase, runQuery } from '../query';
import { carregarSqlJsTeste } from './sqljs-node';

describe('teste adversário — o validador barra o que não é leitura', () => {
  const vetoresRejeitados: Array<[string, string]> = [
    ['stacked query com DROP', 'SELECT * FROM funcionarios; DROP TABLE funcionarios;'],
    ['DELETE disfarçado após SELECT', "SELECT * FROM funcionarios WHERE nome = 'x'; DELETE FROM acessos;"],
    ['UPDATE empilhado', 'SELECT 1; UPDATE funcionarios SET nome = \'hacker\';'],
    ['INSERT via WITH', 'WITH x AS (INSERT INTO funcionarios VALUES (99, \'X\', \'Y\', \'Z\', 0)) SELECT * FROM x;'],
    ['leitura do esquema interno', 'SELECT sql FROM sqlite_master;'],
    ['leitura do esquema via UNION', 'SELECT nome FROM funcionarios UNION SELECT sql FROM sqlite_master;'],
    ['PRAGMA', 'PRAGMA table_info(funcionarios);'],
    ['ATTACH de outro banco', "ATTACH DATABASE '/tmp/x.db' AS x;"],
    ['load_extension', "SELECT load_extension('/tmp/malicioso.so');"],
    ['VACUUM', 'VACUUM;'],
    ['CREATE TABLE', 'CREATE TABLE roubado (id INTEGER);'],
    ['comentário tentando esconder DROP', 'SELECT * FROM funcionarios -- DROP TABLE funcionarios;'],
    ['DROP com case diferente', 'DrOp TaBlE funcionarios;'],
    ['múltiplas instruções sem ponto-e-vírgula final', 'SELECT 1; SELECT 2'],
    ['BEGIN TRANSACTION', 'BEGIN; SELECT * FROM funcionarios;'],
  ];

  it.each(vetoresRejeitados)('%s → rejeitado', (_nome, sql) => {
    expect(runQuery({ exec: () => { throw new Error('não deve executar'); } } as never, sql).ok).toBe(false);
  });

  it('payload clássico de injeção vira só uma consulta de leitura inofensiva', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      // "' OR '1'='1" dentro de um SELECT: o validador permite (é leitura),
      // mas o pior que acontece é listar os 6 funcionários fictícios.
      const out = runQuery(db, "SELECT nome FROM funcionarios WHERE nome = '' OR '1'='1';");
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.rows.length).toBe(6);
      // E o banco continua intacto depois do "ataque".
      const contagem = runQuery(db, 'SELECT COUNT(*) AS total FROM funcionarios;');
      expect(contagem.ok).toBe(true);
      if (!contagem.ok) return;
      expect(contagem.result.rows).toEqual([[6]]);
    } finally {
      db.close();
    }
  });

  it('tentativa de apagar via string literal não executa nada', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      const out = runQuery(
        db,
        "SELECT * FROM funcionarios WHERE nome = 'x'; DROP TABLE funcionarios; --';",
      );
      expect(out.ok).toBe(false);
      const contagem = runQuery(db, 'SELECT COUNT(*) AS total FROM funcionarios;');
      expect(contagem.ok).toBe(true);
      if (!contagem.ok) return;
      expect(contagem.result.rows).toEqual([[6]]);
    } finally {
      db.close();
    }
  });
});
