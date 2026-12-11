/** Akses database Postgres (Neon via Vercel Marketplace). */
import { neon } from '@neondatabase/serverless'

export type Row = Record<string, unknown>
export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>

let cached: Sql | null = null
let schemaReady: Promise<void> | null = null

/** Untuk pengujian lokal: pasang implementasi SQL lain. */
export function setSqlForTests(sql: Sql | null) {
  cached = sql
  schemaReady = null
}

export function getSql(): Sql {
  if (cached) return cached
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) throw new Error('DATABASE_URL belum diatur. Hubungkan database Neon ke proyek di Vercel.')
  cached = neon(url) as unknown as Sql
  return cached
}

/** Membuat tabel bila belum ada (sekali per instance). */
export async function db(): Promise<Sql> {
  const sql = getSql()
  schemaReady ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`
    await sql`CREATE TABLE IF NOT EXISTS revoked_tokens (
      jti TEXT PRIMARY KEY,
      exp BIGINT NOT NULL
    )`
    await sql`CREATE TABLE IF NOT EXISTS progress (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key TEXT NOT NULL,
      doc JSONB NOT NULL,
      updated_at BIGINT NOT NULL,
      PRIMARY KEY (user_id, key)
    )`
  })().catch((e) => { schemaReady = null; throw e })
  await schemaReady
  return sql
}
