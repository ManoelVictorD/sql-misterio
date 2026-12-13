/**
 * Tipos mínimos do sql.js 1.14.0.
 *
 * O pacote sql.js não distribui tipos TypeScript próprios (não há campo
 * "types" no package.json nem .d.ts em dist/). Estas declarações cobrem
 * apenas a superfície usada pelo jogo (initSqlJs, Database.exec/prepare/close
 * e Statement.step/get/getColumnNames/free — leitura preguiçosa com teto),
 * para o projeto não depender de @types/sql.js (pacote de terceiros sem
 * manutenção garantida para a 1.14).
 */
declare module 'sql.js' {
  export type SqlValue = number | string | Uint8Array | null;

  export interface QueryExecResult {
    columns: string[];
    values: SqlValue[][];
  }

  export interface Statement {
    step(): boolean;
    get(): SqlValue[];
    getColumnNames(): string[];
    free(): boolean;
  }

  export interface Database {
    exec(sql: string): QueryExecResult[];
    prepare(sql: string): Statement;
    close(): void;
  }

  export interface SqlJsStatic {
    Database: new (data?: Uint8Array) => Database;
  }

  export interface InitSqlJsConfig {
    locateFile?: (file: string) => string;
    wasmBinary?: Uint8Array;
  }

  export default function initSqlJs(
    config?: InitSqlJsConfig,
  ): Promise<SqlJsStatic>;
}
