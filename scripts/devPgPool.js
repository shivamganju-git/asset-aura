// LOCAL DEVELOPMENT ONLY. Gives the api/ handlers a Postgres that runs inside the
// Vite dev server (PGlite), stored in .local-pgdata/ (git-ignored). Never used on Vercel.
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';

// Turns sql`... ${x} ...` into a parameterised query, like @vercel/postgres does.
function toQuery(strings, values) {
  const text = strings.reduce((acc, s, i) => acc + '$' + i + s);
  return [text, values];
}

export async function getDevPool() {
  if (!globalThis.__AA_PGLITE__) {
    const db = new PGlite(path.resolve(process.cwd(), '.local-pgdata'));
    await db.waitReady;
    globalThis.__AA_PGLITE__ = { db, lock: Promise.resolve() };
  }
  const state = globalThis.__AA_PGLITE__;
  const run = (strings, ...values) => state.db.query(...toQuery(strings, values));

  return {
    sql: run,
    query: (text, params) => state.db.query(text, params),
    // PGlite has a single connection, so transactions take turns.
    async connect() {
      let release;
      const previous = state.lock;
      state.lock = new Promise((resolve) => (release = resolve));
      await previous;
      return { sql: run, release };
    },
  };
}
