// Files in api/ that start with "_" are helpers, not Vercel routes.
import { createPool } from '@vercel/postgres';

let pool;

// In local development, vite.config.js puts an in-memory Postgres (PGlite) here
// so the careers APIs can be tested without touching the production database.
export function getPool() {
  if (globalThis.__AA_DEV_POOL__) return globalThis.__AA_DEV_POOL__;
  if (!pool) {
    pool = createPool({
      connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
    });
  }
  return pool;
}

export async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.sql`BEGIN`;
    const result = await fn(client);
    await client.sql`COMMIT`;
    return result;
  } catch (err) {
    try {
      await client.sql`ROLLBACK`;
    } catch {
      // ignore rollback failure; the original error is what matters
    }
    throw err;
  } finally {
    client.release();
  }
}

export function parseId(raw) {
  const s = String(raw ?? '').trim();
  if (!/^\d{1,9}$/.test(s)) return null;
  const n = Number(s);
  return n > 0 ? n : null;
}
