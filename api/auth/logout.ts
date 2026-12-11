import { requireUser } from '../_lib/auth.js'
import { db } from '../_lib/db.js'
import { json, route } from '../_lib/http.js'

export default route({
  async POST(req) {
    const claims = await requireUser(req)
    const sql = await db()
    await sql`INSERT INTO revoked_tokens (jti, exp) VALUES (${claims.jti}, ${claims.exp}) ON CONFLICT DO NOTHING`
    // Bersihkan catatan token yang sudah lewat masa berlakunya.
    await sql`DELETE FROM revoked_tokens WHERE exp < ${Math.floor(Date.now() / 1000)}`
    return json(200, { ok: true })
  },
})
