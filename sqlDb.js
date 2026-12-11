// A real SQLite database running in the browser (sql.js = SQLite compiled to WebAssembly).
// The SQL injection challenge runs genuine SQL against it, so payloads behave
// exactly like they would against a real SQLite backend.
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { LEAKED_USERS } from '../data/users';

let SQLPromise = null;

function loadSql() {
  if (!SQLPromise) {
    SQLPromise = import('sql.js').then(({ default: initSqlJs }) => initSqlJs({ locateFile: () => wasmUrl }));
  }
  return SQLPromise;
}

const SEED_PARTS = [
  ['BRK-1120', 'Brake chamber, type 30/30', 14, 'A3'],
  ['BRK-2210', 'Slack adjuster, automatic', 8, 'A4'],
  ['BRK-3305', 'Brake shoe kit, 16.5 x 7', 22, 'A1'],
  ['AIR-0410', 'Air dryer cartridge', 11, 'B2'],
  ['AIR-0525', 'Gladhand seal, 10 pack', 40, 'B1'],
  ['ENG-7701', 'Oil filter, heavy duty', 36, 'C2'],
  ['ENG-7745', 'Fuel filter / water separator', 19, 'C3'],
  ['ELC-5502', 'LED stop/turn/tail lamp', 25, 'D1'],
  ['TIR-9001', 'Valve stem, steel, 2 pack', 60, 'E4'],
];

export async function createDatabase() {
  const SQL = await loadSql();
  const db = new SQL.Database();
  db.run(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL
    );
    CREATE TABLE parts (
      part_no TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      qty INTEGER NOT NULL,
      bin TEXT NOT NULL
    );
  `);
  // The admin's real password is not in any wordlist for this challenge,
  // so the only way in is through the query itself.
  const insertUser = db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)');
  for (const u of LEAKED_USERS) {
    const hash = u.role === 'admin' ? 'f3c1a9d0b7e24c55a8e6d1f09b2c7e41' : u.md5;
    insertUser.run([u.id, u.username, hash, u.role]);
  }
  insertUser.free();
  const insertPart = db.prepare('INSERT INTO parts VALUES (?, ?, ?, ?)');
  for (const p of SEED_PARTS) insertPart.run(p);
  insertPart.free();
  return db;
}

// Turn sql.js output ([{columns, values}]) into one simple table, or null.
export function toTable(results) {
  if (!results || results.length === 0) return null;
  const last = results[results.length - 1];
  return { columns: last.columns, rows: last.values };
}
