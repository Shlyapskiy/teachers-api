import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export const dbPromise = open({
  filename: './teachers.db',
  driver: sqlite3.Database
});

export async function initDB() {
  const db = await dbPromise;
  await db.exec(`
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surname TEXT NOT NULL,
      subject TEXT NOT NULL,
      experience INTEGER NOT NULL,
      category TEXT NOT NULL
    )
  `);
  console.log("Database initialized");
}
