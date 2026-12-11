/**
 * Progres belajar per akun. Dokumen sama dengan model sinkron di aplikasi:
 * `meta` (evaluasi ujian) dan `s-<idMapel>`, masing-masing dengan `updatedAt` (ms).
 *   GET /api/progress           -> { docs: { [key]: doc } }
 *   PUT /api/progress {key,doc} -> simpan bila doc.updatedAt >= versi di server
 */
import { requireUser } from './_lib/auth.js'
import { db } from './_lib/db.js'
import { HttpError, json, readJson, route } from './_lib/http.js'

const KEY_RE = /^(meta|s-[a-z0-9_-]{1,40})$/

export default route({
  async GET(req) {
    const { sub } = await requireUser(req)
    const sql = await db()
    const rows = await sql`SELECT key, doc FROM progress WHERE user_id = ${sub}`
    return json(200, { docs: Object.fromEntries(rows.map((r) => [String(r.key), r.doc])) })
  },
  async PUT(req) {
    const { sub } = await requireUser(req)
    const body = await readJson<{ key?: unknown; doc?: unknown }>(req)
    const key = String(body.key ?? '')
    const doc = body.doc as Record<string, unknown> | undefined
    if (!KEY_RE.test(key)) throw new HttpError(400, 'Kunci dokumen tidak valid.')
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) throw new HttpError(400, 'Dokumen tidak valid.')
    const updatedAt = Number(doc.updatedAt)
    if (!Number.isFinite(updatedAt) || updatedAt <= 0) throw new HttpError(400, 'updatedAt wajib diisi.')
    const sql = await db()
    const rows = await sql`
      INSERT INTO progress (user_id, key, doc, updated_at)
      VALUES (${sub}, ${key}, ${JSON.stringify(doc)}::jsonb, ${updatedAt})
      ON CONFLICT (user_id, key) DO UPDATE
        SET doc = EXCLUDED.doc, updated_at = EXCLUDED.updated_at
        WHERE progress.updated_at <= EXCLUDED.updated_at
      RETURNING updated_at`
    return json(200, { ok: true, applied: rows.length > 0 })
  },
})
