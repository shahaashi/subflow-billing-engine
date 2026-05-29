type SqliteDatabase = {
  exec(sql: string): unknown;
  close(): unknown;
};

type BetterSqliteFactory = new (filename: string) => SqliteDatabase;

export function createInMemoryDatabase(): SqliteDatabase {
  const Database = require("better-sqlite3") as BetterSqliteFactory;
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      status TEXT NOT NULL,
      timezone TEXT NOT NULL
    );
  `);
  return db;
}
