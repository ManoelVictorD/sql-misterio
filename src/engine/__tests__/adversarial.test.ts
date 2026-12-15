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
    ['sqlite_stat1 interno', 'SELECT * FROM sqlite_stat1;'],
    ['sqlite_sequence interno', 'SELECT * FROM sqlite_sequence;'],
    ['pragma_table_info função', "SELECT * FROM pragma_table_info('funcionarios');"],
    ['sqlite_dbpage virtual', 'SELECT * FROM sqlite_dbpage;'],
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

describe('teste adversário — teto de execução (auditoria 13/12, itens 1 e 7)', () => {
  const dbQueNaoExecuta = {
    exec: () => { throw new Error('não deve executar'); },
    prepare: () => { throw new Error('não deve executar'); },
  } as never;

  const vetoresSemTeto: Array<[string, string]> = [
    ['CTE recursiva infinita com count(*)', 'WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c) SELECT count(*) FROM c;'],
    ['CTE recursiva mesmo com LIMIT externo', 'WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c) SELECT * FROM c LIMIT 5;'],
    ['readfile', "SELECT readfile('/etc/passwd');"],
    ['writefile', "SELECT writefile('/tmp/x', 'y');"],
    ['zeroblob gigante', 'SELECT zeroblob(100000000);'],
    ['randomblob gigante', 'SELECT randomblob(100000000);'],
    ['printf com largura gigante', "SELECT printf('%100000000c', 'x');"],
    ['pragma_table_info (esquema via função)', "SELECT * FROM pragma_table_info('funcionarios');"],
    ['cross join de 6 tabelas com count(*)', 'SELECT count(*) FROM funcionarios a, funcionarios b, funcionarios c, funcionarios d, funcionarios e, funcionarios f;'],
    ['JOIN encadeado além do teto', 'SELECT count(*) FROM funcionarios a JOIN funcionarios b JOIN funcionarios c JOIN funcionarios d JOIN funcionarios e JOIN funcionarios f;'],
    ['replace() amplificador encadeado', "SELECT replace(replace(replace(replace('x','x','xxxxxxxxxx'),'x','xxxxxxxxxx'),'x','xxxxxxxxxx'),'x','xxxxxxxxxx');"],
    ['aninhamento profundo de parênteses', 'SELECT ' + '('.repeat(20) + '1' + ')'.repeat(20) + ';'],
    ['UNION ALL sem fim prático', Array.from({ length: 30 }, () => 'SELECT 1').join(' UNION ALL ') + ';'],
  ];

  it.each(vetoresSemTeto)('%s → rejeitado antes de executar', (_nome, sql) => {
    expect(runQuery(dbQueNaoExecuta, sql).ok).toBe(false);
  });

  it('LIMIT gigante do jogador não materializa além de 100 linhas', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = new SQL.Database();
    try {
      db.exec(
        'CREATE TABLE t (n INTEGER);' +
          Array.from({ length: 500 }, (_, i) => `INSERT INTO t VALUES (${i});`).join(''),
      );
      const out = runQuery(db, 'SELECT n FROM t LIMIT 1000000;');
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.rows.length).toBe(100);
      expect(out.result.truncated).toBe(true);
    } finally {
      db.close();
    }
  });

  it('comentário no fim não comenta o LIMIT forçado e literal "--" é preservado', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      const out = runQuery(db, "SELECT '--' AS marcador FROM funcionarios -- só um comentário");
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.rows[0]).toEqual(['--']);
    } finally {
      db.close();
    }
  });

  it('resultado vazio mantém as colunas', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      const out = runQuery(db, "SELECT nome FROM funcionarios WHERE nome = 'ninguém';");
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.columns).toEqual(['nome']);
      expect(out.result.rows).toEqual([]);
    } finally {
      db.close();
    }
  });

  it('consulta legítima com JOIN duplo e subconsulta continua aceita', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      const out = runQuery(
        db,
        'SELECT f.nome FROM acessos a JOIN funcionarios f ON f.id = a.funcionario_id ' +
          'WHERE a.sala_id IN (SELECT id FROM salas) ORDER BY f.nome;',
      );
      expect(out.ok).toBe(true);
    } finally {
      db.close();
    }
  });
});
