/**
 * Verificação das pistas.
 *
 * A pista é resolvida quando o resultado da consulta do jogador contém as
 * colunas esperadas com exatamente os valores esperados (multiconjunto —
 * a ordem das linhas e das colunas não importa). Isso deixa o jogador
 * livre para escrever a consulta do jeito dele (alias, ordem de colunas,
 * SELECT *), desde que a resposta esteja certa.
 */
import type { SqlValue } from 'sql.js';
import type { ColunaEsperada, Pista } from '../cases/types';
import type { QueryResult } from './query';

/** Normaliza nome de coluna: minúsculas, sem espaços nem sublinhados. */
export function normalizarNomeColuna(nome: string): string {
  return nome.toLowerCase().replace(/[\s_]+/g, '');
}

function valoresIguais(a: SqlValue, b: SqlValue): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-9;
  }
  if (typeof a === 'string' && typeof b === 'string') {
    return a.trim() === b.trim();
  }
  if (a === null || b === null) {
    return a === b;
  }
  return String(a) === String(b);
}

/** Compara dois multiconjuntos de valores (ordem não importa). */
export function multiconjuntoIgual(a: SqlValue[], b: SqlValue[]): boolean {
  if (a.length !== b.length) return false;
  const resto = [...b];
  for (const valor of a) {
    const idx = resto.findIndex((v) => valoresIguais(valor, v));
    if (idx === -1) return false;
    resto.splice(idx, 1);
  }
  return resto.length === 0;
}

/** Encontra o índice da coluna esperada no resultado (-1 se não existir). */
export function encontrarColuna(columns: string[], esperada: ColunaEsperada): number {
  const nomesAceitos = [esperada.nome, ...(esperada.aceita ?? [])].map(
    normalizarNomeColuna,
  );
  return columns.findIndex((c) => nomesAceitos.includes(normalizarNomeColuna(c)));
}

export interface VerificacaoPista {
  ok: boolean;
  mensagem: string;
  colunasFaltando: string[];
}

export function verificarPista(result: QueryResult, pista: Pista): VerificacaoPista {
  if (result.rows.length === 0) {
    return {
      ok: false,
      mensagem: 'Sua consulta não retornou nenhuma linha. Confira os filtros (WHERE) e os valores.',
      colunasFaltando: [],
    };
  }

  const colunasFaltando: string[] = [];
  for (const esperada of pista.colunasEsperadas) {
    const idx = encontrarColuna(result.columns, esperada);
    if (idx === -1) {
      colunasFaltando.push(esperada.nome);
      continue;
    }
    const valoresObtidos = result.rows.map((linha) => linha[idx] ?? null);
    if (!multiconjuntoIgual(valoresObtidos, esperada.valores)) {
      return {
        ok: false,
        mensagem:
          'Os valores da coluna "' +
          esperada.nome +
          '" não batem com a pista. Confira os filtros — talvez falte (ou sobre) um registro.',
        colunasFaltando: [],
      };
    }
  }

  if (colunasFaltando.length > 0) {
    return {
      ok: false,
      mensagem:
        'Faltou retornar ' +
        (colunasFaltando.length === 1 ? 'a coluna ' : 'as colunas ') +
        colunasFaltando.map((c) => '"' + c + '"').join(', ') +
        '. Confira o SELECT.',
      colunasFaltando,
    };
  }

  return {
    ok: true,
    mensagem: 'Pista resolvida! Os dados confirmam a sua linha de investigação.',
    colunasFaltando: [],
  };
}
