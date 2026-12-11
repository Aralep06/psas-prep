/** JWT HS256 yang ditandatangani server (tanpa dependensi luar). */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export interface TokenClaims {
  sub: string
  email: string
  name: string
  provider: 'jwt'
  iat: number
  exp: number
  jti: string
}

export const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60

const b64url = (b: Buffer | string) => Buffer.from(b).toString('base64url')

function secret(): string {
  const s = process.env.JWT_SECRET
  if (!s || s.length < 32) throw new Error('JWT_SECRET belum diatur (minimal 32 karakter).')
  return s
}

const sign = (data: string) => createHmac('sha256', secret()).update(data).digest()

export function signToken(user: { id: string; email: string; name: string }, ttl = TOKEN_TTL_SECONDS): { token: string; claims: TokenClaims } {
  const now = Math.floor(Date.now() / 1000)
  const claims: TokenClaims = { sub: user.id, email: user.email, name: user.name, provider: 'jwt', iat: now, exp: now + ttl, jti: randomBytes(12).toString('base64url') }
  const head = `${b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${b64url(JSON.stringify(claims))}`
  return { token: `${head}.${b64url(sign(head))}`, claims }
}

/** Memverifikasi tanda tangan & masa berlaku. Null bila tidak valid. */
export function verifyToken(token: string): TokenClaims | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [h, p, s] = parts as [string, string, string]
  try {
    const header = JSON.parse(Buffer.from(h, 'base64url').toString()) as { alg?: string }
    if (header.alg !== 'HS256') return null
    const expected = sign(`${h}.${p}`)
    const given = Buffer.from(s, 'base64url')
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
    const claims = JSON.parse(Buffer.from(p, 'base64url').toString()) as TokenClaims
    if (typeof claims.exp !== 'number' || claims.exp <= Date.now() / 1000) return null
    if (!claims.sub || !claims.jti) return null
    return claims
  } catch {
    return null
  }
}
