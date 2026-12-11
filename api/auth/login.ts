import { normEmail, publicUser } from '../_lib/auth.js'
import { db } from '../_lib/db.js'
import { HttpError, json, readJson, route } from '../_lib/http.js'
import { signToken } from '../_lib/jwt.js'
import { verifyPassword } from '../_lib/password.js'

// Hash tiruan agar waktu respons sama walau email tidak terdaftar.
const DUMMY = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$' + 'A'.repeat(86)

export default route({
  async POST(req) {
    const body = await readJson(req, 10_000)
    const email = normEmail(body.email)
    const password = String(body.password ?? '')
    if (!email || !password) throw new HttpError(400, 'Email dan password wajib diisi.')
    const sql = await db()
    const rows = await sql`SELECT id, email, name, password_hash FROM users WHERE email = ${email}`
    const row = rows[0]
    const ok = await verifyPassword(password, row ? String(row.password_hash) : DUMMY)
    if (!row || !ok) throw new HttpError(401, 'Email atau password salah.')
    const user = publicUser(row)
    return json(200, { token: signToken(user).token, user })
  },
})
