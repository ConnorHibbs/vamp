import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export interface CounterStore {
  getCount: () => number;
  setCount: (value: number) => number;
  close: () => void;
}

export function createCounterStore(dbPath: string): CounterStore {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS counter (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      value INTEGER NOT NULL DEFAULT 0
    );

    INSERT OR IGNORE INTO counter (id, value) VALUES (1, 0);
  `);

  const selectStmt = db.prepare<[number], { value: number }>(
    'SELECT value FROM counter WHERE id = ?',
  );
  const updateStmt = db.prepare<[number, number]>(
    'UPDATE counter SET value = ? WHERE id = ?',
  );

  return {
    getCount() {
      const row = selectStmt.get(1);
      return row ? row.value : 0;
    },
    setCount(value: number) {
      updateStmt.run(value, 1);
      return this.getCount();
    },
    close() {
      db.close();
    },
  };
}