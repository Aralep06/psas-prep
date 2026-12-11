/** GET /api/health — cek server, kunci JWT, dan koneksi database (tanpa data pribadi). */
import { db } from './_lib/db.js'
import { json, route } from './_lib/http.js'

export default route({
  async GET() {
    const jwt = (process.env.JWT_SECRET ?? '').length >= 32
    let database = false
    let users = 0
    try {
      const sql = await db()
      const rows = await sql`SELECT count(*)::int AS n FROM users`
      users = Number(rows[0]?.n ?? 0)
      database = true
    } catch (e) {
      console.error('health db', e)
    }
    return json(jwt && database ? 200 : 503, { ok: jwt && database, jwt, database, users })
  },
})
