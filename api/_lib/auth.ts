import { db } from './db.js'
import { HttpError } from './http.js'
import { verifyToken, type TokenClaims } from './jwt.js'

export const normEmail = (e: unknown) => String(e ?? '').trim().toLowerCase()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export function validateRegistration(name: string, email: string, password: string) {
  if (name.trim().length < 2) throw new HttpError(400, 'Nama terlalu pendek.')
  if (name.length > 80) throw new HttpError(400, 'Nama terlalu panjang.')
  if (!EMAIL_RE.test(email) || email.length > 254) throw new HttpError(400, 'Format email tidak valid.')
  if (password.length < 8) throw new HttpError(400, 'Password minimal 8 karakter.')
  if (password.length > 200) throw new HttpError(400, 'Password terlalu panjang.')
  if (!(/[A-Za-z]/.test(password) && /\d/.test(password))) throw new HttpError(400, 'Password harus berisi huruf dan angka.')
}

/** Mengambil klaim token dari header Authorization; 401 bila tidak valid/dicabut. */
export async function requireUser(req: Request): Promise<TokenClaims> {
  const m = /^Bearer\s+(.+)$/i.exec(req.headers.get('authorization') ?? '')
  const claims = m ? verifyToken(m[1]!.trim()) : null
  if (!claims) throw new HttpError(401, 'Sesi tidak valid atau sudah kedaluwarsa. Silakan masuk lagi.')
  const sql = await db()
  const revoked = await sql`SELECT 1 FROM revoked_tokens WHERE jti = ${claims.jti}`
  if (revoked.length) throw new HttpError(401, 'Sesi sudah diakhiri. Silakan masuk lagi.')
  const user = await sql`SELECT 1 FROM users WHERE id = ${claims.sub}`
  if (!user.length) throw new HttpError(401, 'Akun tidak ditemukan.')
  return claims
}

export const publicUser = (u: Record<string, unknown>) => ({
  id: String(u.id), email: String(u.email), name: String(u.name), provider: 'jwt' as const,
})
