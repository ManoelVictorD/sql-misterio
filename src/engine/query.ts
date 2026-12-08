/**
 * Execução de consultas SQL do jogador.
 *
 * Segurança (A9/A10/B10 adaptado ao jogo 100% local):
 * - O SQL do jogador roda SÓ no SQLite embutido no navegador (sql.js),
 *   num banco em memória criado a partir dos dados fictícios do caso.
 * - Nada é enviado para servidor nenhum — não há servidor.
 * - Só consultas de LEITURA são permitidas: SELECT ou WITH. Qualquer
 *   tentativa de INSERT/UPDATE/DELETE/DROP/CREATE/PRAGMA/ATTACH ou de
 *   múltiplas instruções é rejeitada ANTES de executar.
 * - Limites: tamanho máximo da consulta e número máximo de linhas
 *   devolvidas, para nenhuma consulta travar a aba.
 * - Erros do motor são devolvidos de forma genérica, sem detalhe interno.
 */
import type { Database, QueryExecResult, SqlJsStatic, SqlValue } from 'sql.js';
import type { Caso } from '../cases/types';

export const MAX_QUERY_LENGTH = 2000;
export const MAX_ROWS = 100;

/** Palavras reservadas que nunca podem aparecer numa consulta do jogador. */
const PALAVRAS_PROIBIDAS = [
  'insert',
  'update',
  'delete',
  'drop',
  'alter',
  'create',
  'pragma',
  'attach',
  'detach',
  'vacuum',
  'replace',
  'truncate',
  'grant',
  'revoke',
  'reindex',
  'analyze',
  'savepoint',
  'release',
  'begin',
  'commit',
  'rollback',
  'transaction',
  'load_extension',
  'sqlite_master',
  'sqlite_schema',
  'sqlite_sequence',
];

export interface QueryResult {
  columns: string[];
  rows: SqlValue[][];
  truncated: boolean;
}

export type QueryOutcome =
  | { ok: true; result: QueryResult }
  | { ok: false; error: string };

/** Remove literais de string ('...') e identificadores ("...") do SQL. */
function removerLiterais(sql: string): string {
  // '...' com '' escapado, e "..." com "" escapado.
  return sql
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/"(?:[^"]|"")*"/g, '""');
}

/** Remove comentários -- e o bloco /* ... *\/ do início do SQL. */
function removerComentariosIniciais(sql: string): string {
  let resto = sql.trimStart();
  for (;;) {
    if (resto.startsWith('--')) {
      const fim = resto.indexOf('\n');
      resto = (fim === -1 ? '' : resto.slice(fim + 1)).trimStart();
    } else if (resto.startsWith('/*')) {
      const fim = resto.indexOf('*/');
      if (fim === -1) return '';
      resto = resto.slice(fim + 2).trimStart();
    } else {
      return resto;
    }
  }
}

export function validateQuery(sql: string): { ok: true } | { ok: false; error: string } {
  const texto = sql.trim();
  if (texto.length === 0) {
    return { ok: false, error: 'Escreva uma consulta SQL antes de executar.' };
  }
  if (texto.length > MAX_QUERY_LENGTH) {
    return {
      ok: false,
      error: `Consulta muito longa (máximo de ${MAX_QUERY_LENGTH} caracteres).`,
    };
  }

  const semLiterais = removerLiterais(texto);

  // Uma única instrução: ";" só pode aparecer no final.
  const corpo = semLiterais.trim().replace(/;+$/, '');
  if (corpo.includes(';')) {
    return {
      ok: false,
      error: 'Execute uma consulta por vez — remova o ";" do meio e deixe só o final (ou nenhum).',
    };
  }

  // Só leitura: tem que começar com SELECT ou WITH.
  const inicio = removerComentariosIniciais(semLiterais).toUpperCase();
  if (!inicio.startsWith('SELECT') && !inicio.startsWith('WITH')) {
    return {
      ok: false,
      error: 'Só consultas de leitura (SELECT ou WITH) são permitidas. Nada de INSERT, UPDATE, DELETE ou DROP.',
    };
  }

  // Palavras proibidas como palavra inteira (fora de literais).
  for (const palavra of PALAVRAS_PROIBIDAS) {
    const re = new RegExp(`\\b${palavra}\\b`, 'i');
    if (re.test(semLiterais)) {
      return {
        ok: false,
        error: `A palavra "${palavra.toUpperCase()}" não é permitida aqui — só consultas de leitura (SELECT).`,
      };
    }
  }

  return { ok: true };
}

/** Mensagem de erro genérica — nunca vaza detalhe interno (A8). */
function sanitizarErro(e: unknown): string {
  if (e instanceof Error) {
    // Erros do sql.js são do tipo 'near "X": syntax error' — seguros de exibir,
    // mas cortamos para no máximo 200 caracteres e removemos qualquer caminho.
    const msg = e.message.replace(/[A-Za-z]:\\[^\s"']+|\/[^\s"']+\//g, '').slice(0, 200);
    return msg.length > 0 ? `Erro na consulta: ${msg}` : 'Erro na consulta — confira a sintaxe SQL.';
  }
  return 'Erro na consulta — confira a sintaxe SQL.';
}

export function runQuery(db: Database, sql: string): QueryOutcome {
  const validacao = validateQuery(sql);
  if (!validacao.ok) {
    return { ok: false, error: validacao.error };
  }
  try {
    const conjuntos: QueryExecResult[] = db.exec(sql);
    const primeiro = conjuntos[0];
    if (primeiro === undefined) {
      return { ok: true, result: { columns: [], rows: [], truncated: false } };
    }
    const truncated = primeiro.values.length > MAX_ROWS;
    return {
      ok: true,
      result: {
        columns: primeiro.columns,
        rows: primeiro.values.slice(0, MAX_ROWS),
        truncated,
      },
    };
  } catch (e) {
    return { ok: false, error: sanitizarErro(e) };
  }
}

/** Cria o banco em memória de um caso (DDL + seed) e devolve o Database. */
export function createCaseDatabase(SQL: SqlJsStatic, caso: Caso): Database {
  const db = new SQL.Database();
  db.exec(caso.ddl);
  db.exec(caso.seed);
  return db;
}
