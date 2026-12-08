import { describe, expect, it } from 'vitest';
import { caso1 } from '../../cases/caso1';
import { createCaseDatabase, runQuery, validateQuery } from '../query';
import { carregarSqlJsTeste } from './sqljs-node';

describe('validateQuery — só leitura é permitida', () => {
  it('aceita SELECT simples', () => {
    expect(validateQuery('SELECT * FROM funcionarios;').ok).toBe(true);
  });

  it('aceita WITH (CTE)', () => {
    expect(
      validateQuery('WITH x AS (SELECT 1 AS n) SELECT * FROM x;').ok,
    ).toBe(true);
  });

  it('aceita SELECT com comentário no início', () => {
    expect(validateQuery('-- comentário\nSELECT 1;').ok).toBe(true);
  });

  it('rejeita consulta vazia', () => {
    expect(validateQuery('   ').ok).toBe(false);
  });

  it('rejeita INSERT', () => {
    expect(validateQuery("INSERT INTO funcionarios VALUES (99, 'X', 'Y', 'Z', 0);").ok).toBe(
      false,
    );
  });

  it('rejeita UPDATE e DELETE', () => {
    expect(validateQuery('UPDATE funcionarios SET nome = 1;').ok).toBe(false);
    expect(validateQuery('DELETE FROM funcionarios;').ok).toBe(false);
  });

  it('rejeita DROP, CREATE, ALTER e PRAGMA', () => {
    expect(validateQuery('DROP TABLE funcionarios;').ok).toBe(false);
    expect(validateQuery('CREATE TABLE x (id INTEGER);').ok).toBe(false);
    expect(validateQuery('ALTER TABLE funcionarios ADD COLUMN x TEXT;').ok).toBe(false);
    expect(validateQuery('PRAGMA foreign_keys = ON;').ok).toBe(false);
  });

  it('rejeita ATTACH (acesso a outro banco)', () => {
    expect(validateQuery("ATTACH DATABASE 'x.db' AS x;").ok).toBe(false);
  });

  it('rejeita múltiplas instruções', () => {
    expect(validateQuery('SELECT 1; SELECT 2;').ok).toBe(false);
    expect(validateQuery('SELECT 1; DROP TABLE funcionarios;').ok).toBe(false);
  });

  it('rejeita consulta gigante', () => {
    expect(validateQuery('SELECT ' + 'x'.repeat(3000)).ok).toBe(false);
  });

  it('não confunde palavra proibida dentro de literal', () => {
    // "delete" dentro de uma string não é comando — a consulta é válida.
    expect(
      validateQuery("SELECT * FROM funcionarios WHERE nome = 'delete';").ok,
    ).toBe(true);
  });

  it('rejeita palavra proibida colada no SELECT', () => {
    expect(validateQuery('SELECT * FROM funcionarios; DELETE FROM acessos;').ok).toBe(
      false,
    );
  });
});

describe('runQuery — execução real no SQLite embutido', () => {
  it('executa SELECT no banco do caso 1 e devolve linhas', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      const out = runQuery(db, 'SELECT nome FROM funcionarios ORDER BY id;');
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.columns).toEqual(['nome']);
      expect(out.result.rows.map((r) => r[0])).toEqual([
        'Marina Duarte',
        'Rafael Monteiro',
        'Camila Rocha',
        'Diego Almeida',
        'Patrícia Nunes',
        'Bruno Carvalho',
      ]);
    } finally {
      db.close();
    }
  });

  it('devolve erro genérico em sintaxe inválida, sem detalhe interno', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      const out = runQuery(db, 'SELECT nome FROMM funcionarios;');
      expect(out.ok).toBe(false);
      if (out.ok) return;
      expect(out.error).toContain('Erro na consulta');
      expect(out.error).not.toContain('/home/');
      expect(out.error).not.toContain('node_modules');
    } finally {
      db.close();
    }
  });

  it('limita o número de linhas devolvidas a 100', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = new SQL.Database();
    try {
      db.exec(
        'CREATE TABLE t (n INTEGER);' +
          Array.from({ length: 150 }, (_, i) => `INSERT INTO t VALUES (${i});`).join(''),
      );
      const out = runQuery(db, 'SELECT n FROM t;');
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.rows.length).toBe(100);
      expect(out.result.truncated).toBe(true);
    } finally {
      db.close();
    }
  });

  it('não altera o banco: SELECT não apaga nada', async () => {
    const SQL = await carregarSqlJsTeste();
    const db = createCaseDatabase(SQL, caso1);
    try {
      runQuery(db, 'SELECT * FROM funcionarios;');
      const out = runQuery(db, 'SELECT COUNT(*) AS total FROM funcionarios;');
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      expect(out.result.rows).toEqual([[6]]);
    } finally {
      db.close();
    }
  });
});
