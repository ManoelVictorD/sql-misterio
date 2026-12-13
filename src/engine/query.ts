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
 * - Teto REAL de execução (auditoria 13/12, itens 1 e 7): o sql.js NÃO
 *   expõe progress handler nem interrupt (conferido no build 1.17.0:
 *   Database só tem exec/prepare/step/create_function/updateHook), então
 *   não existe timeout síncrono possível na mesma thread. O teto é
 *   estrutural, em camadas, aplicado ANTES e DURANTE a execução:
 *   1. `WITH RECURSIVE` é rejeitado sempre — é a única forma de gerar
 *      linhas sem fim a partir das tabelas minúsculas do caso, e nenhum
 *      caso ensina recursão. Sem recursão, toda consulta lê tabelas
 *      finitas e pequenas.
 *   2. Funções que alocam/escrevem fora do banco são rejeitadas
 *      (readfile/writefile/load_extension/zeroblob/randomblob/printf/
 *      format/fts3_tokenizer e qualquer `pragma_*`/`sqlite_*` como
 *      função — ex.: `pragma_table_info(...)` leria o esquema). Neste
 *      build do sql.js readfile/writefile/load_extension nem existem
 *      ("no such function"), mas a rejeição é defesa em profundidade
 *      caso um build futuro as exponha.
 *   3. Tetos de forma que limitam o trabalho mesmo com agregação
 *      (count(*) sobre cross join não para no LIMIT): no máximo
 *      MAX_TABLE_REFS referências a tabela (FROM/JOIN/vírgula no FROM),
 *      MAX_SELECTS comandos SELECT, profundidade de parênteses
 *      MAX_DEPTH e poucos usos das funções/concatenação que amplificam
 *      texto (replace/|| em cadeia dobra o tamanho a cada nível).
 *   4. LIMIT forçado: sem LIMIT na consulta, anexamos `LIMIT 101`.
 *   5. Leitura preguiçosa via prepare/step parando na linha 101 — nunca
 *      `db.exec`, que materializava TODAS as linhas antes do corte.
 *      Cada célula também é cortada em MAX_CELL_LENGTH.
 * - Erros do motor são devolvidos de forma genérica, sem detalhe interno.
 */
import type { Database, SqlJsStatic, SqlValue } from 'sql.js';
import type { Caso } from '../cases/types';

export const MAX_QUERY_LENGTH = 2000;
export const MAX_ROWS = 100;
/** Referências a tabela (FROM/JOIN/vírgula) — teto do cross join. */
export const MAX_TABLE_REFS = 5;
/** Comandos SELECT (subconsultas/UNION/CTEs) por consulta. */
export const MAX_SELECTS = 20;
/** Profundidade de parênteses — teto da amplificação por aninhamento. */
export const MAX_DEPTH = 12;
/** Tamanho máximo de uma célula devolvida (caracteres/bytes). */
export const MAX_CELL_LENGTH = 10_000;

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

/**
 * Funções proibidas (nome seguido de "(" fora de literais). `replace`
 * está na lista de palavras acima como comando, mas como FUNÇÃO ela é
 * legítima (troca de texto) — por isso o teto dela é de quantidade,
 * tratado à parte, e não proibição.
 */
const FUNCOES_PROIBIDAS = [
  'readfile',
  'writefile',
  'load_extension',
  'zeroblob',
  'randomblob',
  'printf',
  'format',
  'fts3_tokenizer',
];

/** Tetos de amplificação de texto (cada nível pode dobrar o tamanho). */
const MAX_REPLACE_CALLS = 3;
const MAX_CONCAT_OPS = 10;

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

/**
 * Remove comentários `--` e `/* ... *\/` fora de literais/identificadores,
 * preservando o conteúdo de strings (um `'--'` continua `'--'`). Sem
 * isto, anexar o LIMIT forçado depois de um comentário final o deixaria
 * comentado — e um comentário no meio poderia esconder palavra proibida
 * da varredura (a varredura roda sobre o SQL já sem comentários).
 */
function removerComentarios(sql: string): string {
  let saida = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i] ?? '';
    const prox = sql[i + 1] ?? '';
    if (ch === "'" || ch === '"' || ch === '`') {
      // Literal/identificador: copia até o fechamento ('' escapado).
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === ch) {
          if (sql[j + 1] === ch) {
            j += 2;
            continue;
          }
          j += 1;
          break;
        }
        j += 1;
      }
      saida += sql.slice(i, j);
      i = j;
    } else if (ch === '-' && prox === '-') {
      const fim = sql.indexOf('\n', i);
      i = fim === -1 ? sql.length : fim;
      saida += ' ';
    } else if (ch === '/' && prox === '*') {
      const fim = sql.indexOf('*/', i + 2);
      i = fim === -1 ? sql.length : fim + 2;
      saida += ' ';
    } else {
      saida += ch;
      i += 1;
    }
  }
  return saida;
}

/**
 * Conta referências a tabela, SELECTs e profundidade de parênteses.
 * Vírgula dentro de uma cláusula FROM é join implícito e conta como
 * referência; vírgula na lista do SELECT, não. O estado "estou no FROM"
 * é por nível de parênteses, para subconsulta não confundir a conta.
 */
function medirForma(semLiterais: string): {
  tableRefs: number;
  selects: number;
  depth: number;
} {
  const tokens = semLiterais.match(/[A-Za-z_][A-Za-z0-9_]*|\(|\)|,/g) ?? [];
  let tableRefs = 0;
  let selects = 0;
  let depth = 0;
  let maxDepth = 0;
  const noFrom: boolean[] = [false];
  const fimDoFrom = new Set([
    'where',
    'group',
    'order',
    'having',
    'limit',
    'union',
    'intersect',
    'except',
    'window',
    'on',
    'using',
  ]);
  for (const token of tokens) {
    if (token === '(') {
      depth += 1;
      maxDepth = Math.max(maxDepth, depth);
      noFrom[depth] = false;
    } else if (token === ')') {
      depth = Math.max(0, depth - 1);
    } else if (token === ',') {
      if (noFrom[depth]) tableRefs += 1;
    } else {
      const palavra = token.toLowerCase();
      if (palavra === 'select') {
        selects += 1;
        noFrom[depth] = false;
      } else if (palavra === 'from' || palavra === 'join') {
        tableRefs += 1;
        noFrom[depth] = true;
      } else if (fimDoFrom.has(palavra)) {
        noFrom[depth] = false;
      }
    }
  }
  return { tableRefs, selects, depth: maxDepth };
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

  // A varredura de proibições roda sobre o texto original (comentário
  // com palavra proibida continua rejeitado, como antes — conservador);
  // só o início é lido sem comentários, para aceitar "-- nota\nSELECT".
  const semLiterais = removerLiterais(texto);
  const semComentarios = removerLiterais(removerComentarios(texto));

  // Uma única instrução: ";" só pode aparecer no final.
  const corpo = semLiterais.trim().replace(/;+$/, '');
  if (corpo.includes(';')) {
    return {
      ok: false,
      error: 'Execute uma consulta por vez — remova o ";" do meio e deixe só o final (ou nenhum).',
    };
  }

  // Só leitura: tem que começar com SELECT ou WITH.
  const inicio = semComentarios.trimStart().toUpperCase();
  if (!inicio.startsWith('SELECT') && !inicio.startsWith('WITH')) {
    return {
      ok: false,
      error: 'Só consultas de leitura (SELECT ou WITH) são permitidas. Nada de INSERT, UPDATE, DELETE ou DROP.',
    };
  }

  // RECURSIVE gera linhas sem fim (o teto de linhas não segura um
  // count(*) sobre CTE recursiva) e nenhum caso usa recursão.
  if (/\brecursive\b/i.test(semLiterais)) {
    return {
      ok: false,
      error: 'WITH RECURSIVE não é permitido aqui — ele pode gerar linhas sem fim e travar a aba. Use SELECT/WHERE/JOIN sobre as tabelas do caso.',
    };
  }

  // Palavras proibidas como palavra inteira (fora de literais).
  // `replace` é exceção: como função de texto é legítima; o comando
  // REPLACE INTO já cai no "só SELECT/WITH" e no ";" único.
  for (const palavra of PALAVRAS_PROIBIDAS) {
    if (palavra === 'replace') continue;
    const re = new RegExp(`\\b${palavra}\\b`, 'i');
    if (re.test(semLiterais)) {
      return {
        ok: false,
        error: `A palavra "${palavra.toUpperCase()}" não é permitida aqui — só consultas de leitura (SELECT).`,
      };
    }
  }

  // Funções proibidas e funções internas pragma_*/sqlite_*.
  for (const funcao of FUNCOES_PROIBIDAS) {
    if (new RegExp(`\\b${funcao}\\s*\\(`, 'i').test(semLiterais)) {
      return {
        ok: false,
        error: `A função "${funcao}" não é permitida aqui.`,
      };
    }
  }
  if (/\b(?:pragma|sqlite)_[A-Za-z0-9_]*\s*\(/i.test(semLiterais)) {
    return {
      ok: false,
      error: 'Funções internas do SQLite (pragma_*/sqlite_*) não são permitidas aqui.',
    };
  }

  // Amplificação de texto em cadeia.
  const replaceCalls = (semLiterais.match(/\breplace\s*\(/gi) ?? []).length;
  if (replaceCalls > MAX_REPLACE_CALLS) {
    return {
      ok: false,
      error: `Muitos replace() encadeados (máximo de ${MAX_REPLACE_CALLS}) — isso pode gerar texto gigante e travar a aba.`,
    };
  }
  const concatOps = (semLiterais.match(/\|\|/g) ?? []).length;
  if (concatOps > MAX_CONCAT_OPS) {
    return {
      ok: false,
      error: `Muitas concatenações "||" (máximo de ${MAX_CONCAT_OPS}) — isso pode gerar texto gigante e travar a aba.`,
    };
  }

  // Forma da consulta: teto de trabalho mesmo sob agregação/ordenação.
  const forma = medirForma(semLiterais);
  if (forma.tableRefs > MAX_TABLE_REFS) {
    return {
      ok: false,
      error: `Consulta com tabelas demais (máximo de ${MAX_TABLE_REFS} referências entre FROM e JOIN) — junções demais podem travar a aba.`,
    };
  }
  if (forma.selects > MAX_SELECTS) {
    return {
      ok: false,
      error: `Consulta com SELECTs demais (máximo de ${MAX_SELECTS} entre subconsultas e UNION).`,
    };
  }
  if (forma.depth > MAX_DEPTH) {
    return {
      ok: false,
      error: `Consulta aninhada demais (máximo de ${MAX_DEPTH} níveis de parênteses).`,
    };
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

/** Corta célula gigante (texto/blob) antes de devolver/renderizar. */
function cortarCelula(valor: SqlValue): { valor: SqlValue; cortada: boolean } {
  if (typeof valor === 'string' && valor.length > MAX_CELL_LENGTH) {
    return { valor: valor.slice(0, MAX_CELL_LENGTH), cortada: true };
  }
  if (valor instanceof Uint8Array && valor.length > MAX_CELL_LENGTH) {
    return { valor: valor.slice(0, MAX_CELL_LENGTH), cortada: true };
  }
  return { valor, cortada: false };
}

export function runQuery(db: Database, sql: string): QueryOutcome {
  const validacao = validateQuery(sql);
  if (!validacao.ok) {
    return { ok: false, error: validacao.error };
  }
  try {
    // Executa sem comentários e sem ";" final, com LIMIT forçado quando
    // a consulta não traz um (o LIMIT do jogador pode ser menor; se for
    // maior, a leitura por step abaixo para na linha 101 de qualquer
    // forma — o LIMIT forçado existe para o motor nem gerar o resto).
    const limpo = removerComentarios(sql.trim()).trim().replace(/;+$/, '');
    const temLimit = /\blimit\b/i.test(removerLiterais(limpo));
    const executavel = temLimit ? limpo : `${limpo} LIMIT ${MAX_ROWS + 1}`;

    const stmt = db.prepare(executavel);
    try {
      const columns = stmt.getColumnNames();
      const rows: SqlValue[][] = [];
      let truncated = false;
      while (rows.length <= MAX_ROWS && stmt.step()) {
        const linha = stmt.get().map((celula) => {
          const { valor, cortada } = cortarCelula(celula);
          if (cortada) truncated = true;
          return valor;
        });
        rows.push(linha);
      }
      if (rows.length > MAX_ROWS) {
        truncated = true;
        rows.length = MAX_ROWS;
      }
      return { ok: true, result: { columns, rows, truncated } };
    } finally {
      stmt.free();
    }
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
