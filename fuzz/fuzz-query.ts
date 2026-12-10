// fuzz-query.ts — A46 (fast-check): o validador de SQL do jogador
// (src/engine/query.ts) recebe texto digitado pelo jogador — entrada
// não confiável. Propriedades (do contrato documentado em query.ts):
// - validateQuery NUNCA lança exceção, qualquer que seja o texto;
// - o retorno é sempre { ok: true } ou { ok: false, error: string };
// - texto vazio ou com mais de 2000 caracteres é sempre rejeitado;
// - texto aceito é não vazio e tem no máximo 2000 caracteres.
// Roda SÓ no job `fuzz` (fuzz/vitest.fuzz.config.ts): o `npm test`
// padrão não pega este arquivo (sem sufixo .test).
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { MAX_QUERY_LENGTH, validateQuery } from '../src/engine/query';

const NUM_RUNS = Number(process.env.FUZZ_RUNS ?? 1000);

const PALAVRAS_SQL = [
  'SELECT', 'select', 'WITH', 'FROM', 'WHERE', 'INSERT', 'UPDATE',
  'DELETE', 'DROP', 'CREATE', 'PRAGMA', 'ATTACH', 'TABLE', 'funcionarios',
  'nome', 'salario', '*', ';', '--', '/*', '*/', "'", '"', '(', ')',
  'AND', 'OR', 'NOT', 'NULL', '1', '0', 'sqlite_master', 'BEGIN',
  'COMMIT', 'UNION', 'JOIN', 'ON', 'AS', 'ORDER', 'BY', 'LIMIT',
];

const sqlQuaseValidoArb = fc
  .array(fc.constantFrom(...PALAVRAS_SQL), { minLength: 0, maxLength: 12 })
  .map((partes) => partes.join(' '));

function checkResult(sql: string): void {
  // Invariante central: o validador nunca lança — erro de validação
  // vira retorno { ok: false }, nunca exceção.
  const r = validateQuery(sql);
  expect(typeof r.ok).toBe('boolean');
  if (r.ok) {
    expect(sql.trim().length).toBeGreaterThan(0);
    expect(sql.length).toBeLessThanOrEqual(MAX_QUERY_LENGTH);
  } else {
    expect(typeof r.error).toBe('string');
    expect(r.error.length).toBeGreaterThan(0);
  }
  if (sql.trim().length === 0 || sql.length > MAX_QUERY_LENGTH) {
    expect(r.ok).toBe(false);
  }
}

describe('fuzz: validateQuery', () => {
  it('nunca lança e respeita o contrato, para texto arbitrário', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 3000 }), (sql) => {
        checkResult(sql);
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('nunca lança e respeita o contrato, para SQL quase-válido', () => {
    fc.assert(
      fc.property(sqlQuaseValidoArb, (sql) => {
        checkResult(sql);
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('aceita SELECT e rejeita INSERT e vazio (sanidade)', () => {
    expect(validateQuery('SELECT * FROM funcionarios;').ok).toBe(true);
    expect(
      validateQuery("INSERT INTO funcionarios VALUES (99, 'X');").ok,
    ).toBe(false);
    expect(validateQuery('   ').ok).toBe(false);
    expect(validateQuery('x'.repeat(MAX_QUERY_LENGTH + 1)).ok).toBe(false);
  });
});
