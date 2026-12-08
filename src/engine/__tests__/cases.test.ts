/**
 * Integridade dos casos: cada pista tem que ser SOLUCIONÁVEL de verdade.
 *
 * Para cada caso, este teste:
 * 1. cria o banco real (DDL + seed) no SQLite embutido;
 * 2. executa a consulta de referência de cada pista;
 * 3. verifica que o resultado bate com o esperado da pista.
 *
 * Se um dado do seed mudar e quebrar uma pista, este teste fica vermelho
 * antes de qualquer jogador perceber.
 */
import { describe, expect, it } from 'vitest';
import { CASOS } from '../../cases';
import { createCaseDatabase, runQuery } from '../query';
import { verificarPista } from '../verify';
import { carregarSqlJsTeste } from './sqljs-node';

describe('integridade dos casos', () => {
  it('existem 3 casos, com ids únicos', () => {
    expect(CASOS).toHaveLength(3);
    const ids = CASOS.map((c) => c.id);
    expect(new Set(ids).size).toBe(3);
  });

  it.each(CASOS.map((c) => [c.titulo, c]))(
    'caso "%s": estrutura válida',
    (_titulo, caso) => {
      // Uma pista decisiva, e só uma.
      expect(caso.pistas.filter((p) => p.decisiva)).toHaveLength(1);
      // O culpado está entre os suspeitos.
      expect(caso.suspeitos.map((s) => s.id)).toContain(caso.culpadoId);
      // Pistas com ids únicos, 3 dicas cada, solução não vazia.
      const ids = caso.pistas.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const pista of caso.pistas) {
        expect(pista.dicas).toHaveLength(3);
        expect(pista.solucao.trim().length).toBeGreaterThan(0);
        expect(pista.colunasEsperadas.length).toBeGreaterThan(0);
      }
      // As tabelas do explorador de esquema existem no DDL.
      for (const tabela of caso.tabelas) {
        expect(caso.ddl).toContain(`CREATE TABLE ${tabela.nome}`);
      }
    },
  );

  it.each(CASOS.map((c) => [c.titulo, c]))(
    'caso "%s": todas as pistas são solucionáveis com a consulta de referência',
    async (_titulo, caso) => {
      const SQL = await carregarSqlJsTeste();
      const db = createCaseDatabase(SQL, caso);
      try {
        for (const pista of caso.pistas) {
          const out = runQuery(db, pista.solucao);
          expect(out.ok).toBe(true);
          if (!out.ok) {
            throw new Error(`Pista ${pista.id}: a solução falhou — ${out.error}`);
          }
          const ver = verificarPista(out.result, pista);
          expect(
            ver.ok,
            `Pista ${pista.id} (${pista.titulo}): ${ver.mensagem}`,
          ).toBe(true);
        }
      } finally {
        db.close();
      }
    },
  );

  it.each(CASOS.map((c) => [c.titulo, c]))(
    'caso "%s": o relatório final nomeia o culpado e a prova o condena',
    (_titulo, caso) => {
      const culpado = caso.suspeitos.find((s) => s.id === caso.culpadoId)!;
      const partes = culpado.nome.split(' ');
      const primeiroNome = partes[0] ?? '';
      const sobrenome = partes[partes.length - 1] ?? '';
      // A resolução conta a história completa com o nome do culpado.
      expect(caso.resolucao).toContain(culpado.nome);
      // A prova (1 frase) menciona o culpado pelo nome ou sobrenome.
      expect(
        caso.prova.includes(culpado.nome) ||
          caso.prova.includes(primeiroNome) ||
          caso.prova.includes(sobrenome),
      ).toBe(true);
    },
  );
});
