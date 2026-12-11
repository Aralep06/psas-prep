import { publicUser, requireUser } from '../_lib/auth.js'
import { db } from '../_lib/db.js'
import { json, route } from '../_lib/http.js'

export default route({
  async GET(req) {
    const claims = await requireUser(req)
    const sql = await db()
    const rows = await sql`SELECT id, email, name FROM users WHERE id = ${claims.sub}`
    return json(200, { user: publicUser(rows[0]!), exp: claims.exp })
  },
})
