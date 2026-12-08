/**
 * Carregador do sql.js para os testes (Node).
 *
 * No Node, o .wasm é lido do node_modules e passado como wasmBinary —
 * sem depender de servidor nem de fetch.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';
import type { SqlJsStatic } from 'sql.js';

export async function carregarSqlJsTeste(): Promise<SqlJsStatic> {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const wasmPath = path.resolve(
    dir,
    '../../../node_modules/sql.js/dist/sql-wasm.wasm',
  );
  const wasmBinary = readFileSync(wasmPath);
  return initSqlJs({ wasmBinary });
}
