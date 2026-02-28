declare module 'better-sqlite3' {
  type BindValue = string | number | bigint | Buffer | null | undefined;

  export interface Statement<TResult = unknown> {
    run(...params: BindValue[]): { changes: number; lastInsertRowid: number | bigint };
    get(...params: BindValue[]): TResult;
    all(...params: BindValue[]): TResult[];
  }

  export default class Database {
    constructor(filename: string);
    pragma(statement: string): unknown;
    prepare<TResult = unknown>(sql: string): Statement<TResult>;
    exec(sql: string): this;
    close(): void;
  }
}
