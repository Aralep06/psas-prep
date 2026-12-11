import { randomBytes } from 'node:crypto'
import { normEmail, publicUser, validateRegistration } from '../_lib/auth.js'
import { db } from '../_lib/db.js'
import { HttpError, json, readJson, route } from '../_lib/http.js'
import { signToken } from '../_lib/jwt.js'
import { hashPassword } from '../_lib/password.js'

export default route({
  async POST(req) {
    const body = await readJson(req, 10_000)
    const name = String(body.name ?? '').trim()
    const email = normEmail(body.email)
    const password = String(body.password ?? '')
    validateRegistration(name, email, password)
    const sql = await db()
    const id = `u_${randomBytes(9).toString('base64url').replace(/[-_]/g, 'x')}`
    const rows = await sql`
      INSERT INTO users (id, email, name, password_hash)
      VALUES (${id}, ${email}, ${name}, ${await hashPassword(password)})
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email, name`
    if (!rows.length) throw new HttpError(409, 'Email ini sudah terdaftar. Silakan masuk lewat tab "Masuk".')
    const user = publicUser(rows[0]!)
    return json(201, { token: signToken(user).token, user })
  },
})
