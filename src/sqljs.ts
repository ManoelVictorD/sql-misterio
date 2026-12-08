/**
 * Carrega o sql.js (SQLite compilado para WebAssembly) no navegador.
 *
 * O arquivo .wasm é empacotado pelo Vite e servido da mesma origem
 * (import com ?url) — nenhuma dependência externa, nada de CDN.
 */
import initSqlJs from 'sql.js';
import type { SqlJsStatic } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';

let cache: Promise<SqlJsStatic> | null = null;

export function carregarSqlJs(): Promise<SqlJsStatic> {
  if (cache === null) {
    cache = initSqlJs({ locateFile: () => wasmUrl });
  }
  return cache;
}
