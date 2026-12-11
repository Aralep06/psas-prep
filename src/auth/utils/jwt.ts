import type { JWTPayload, User } from '../types'

export const TOKEN_KEY = 'psas_access_token'

/* ---------- penyimpanan token ---------- */
export function saveToken(token: string) {
  try { localStorage.setItem(TOKEN_KEY, token) } catch { /* penyimpanan diblokir */ }
}
export function getToken(): string | null {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY) } catch { /* */ }
}

/* ---------- Base64URL ---------- */
function base64UrlEncode(input: string | Uint8Array): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlDecode(input: string): string {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
  const bin = atob(padded)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** Membaca payload JWT tanpa verifikasi tanda tangan. Null bila format tidak valid. */
export function decodeJWT<T = JWTPayload>(token: string | null | undefined): T | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3 || !parts[1]) return null
  try {
    const payload = JSON.parse(base64UrlDecode(parts[1])) as unknown
    return payload && typeof payload === 'object' ? (payload as T) : null
  } catch {
    return null
  }
}

/** True bila token tidak terbaca, tidak punya `exp`, atau sudah lewat `exp` (dengan toleransi `skewSeconds`). */
export function isTokenExpired(token: string | null | undefined, skewSeconds = 0): boolean {
  const p = decodeJWT(token)
  if (!p || typeof p.exp !== 'number') return true
  return Date.now() / 1000 >= p.exp - skewSeconds
}

/** Detik tersisa sampai token kedaluwarsa (0 bila sudah lewat). */
export function secondsUntilExpiry(token: string | null | undefined): number {
  const p = decodeJWT(token)
  if (!p || typeof p.exp !== 'number') return 0
  return Math.max(0, Math.floor(p.exp - Date.now() / 1000))
}

export const MOCK_TOKEN_TTL_SECONDS = 24 * 60 * 60

/**
 * JWT simulasi untuk mode lokal (tanpa VITE_API_URL). Formatnya header.payload.signature
 * Base64URL yang valid, berlaku 24 jam. Tanda tangannya BUKAN rahasia kriptografis:
 * hanya untuk menguji alur, bukan pengganti backend sungguhan.
 */
export function createMockJWT(user: Pick<User, 'id' | 'email' | 'name' | 'avatar' | 'provider'>, ttlSeconds = MOCK_TOKEN_TTL_SECONDS): string {
  const now = Math.floor(Date.now() / 1000)
  const header = { alg: 'HS256', typ: 'JWT', kid: 'psas-mock' }
  const payload: JWTPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + ttlSeconds,
    provider: user.provider === 'google' ? 'google' : 'jwt',
    ...(user.avatar ? { picture: user.avatar } : {}),
  }
  const head = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(payload))}`
  return `${head}.${base64UrlEncode(mockSignature(head))}`
}

/** Tanda tangan tiruan deterministik (FNV-1a 32-bit diulang) agar segmen ketiga berisi Base64URL valid. */
function mockSignature(input: string): Uint8Array {
  const out = new Uint8Array(32)
  let h = 0x811c9dc5
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i) + round
      h = Math.imul(h, 0x01000193) >>> 0
    }
    out[round * 4] = h >>> 24
    out[round * 4 + 1] = (h >>> 16) & 0xff
    out[round * 4 + 2] = (h >>> 8) & 0xff
    out[round * 4 + 3] = h & 0xff
  }
  return out
}

/** Membentuk objek User dari payload token. */
export function userFromToken(token: string): User | null {
  const p = decodeJWT(token)
  if (!p?.sub) return null
  return {
    id: String(p.sub),
    email: String(p.email ?? ''),
    name: String(p.name ?? p.email ?? 'Siswa'),
    avatar: p.picture,
    provider: p.provider === 'google' ? 'google' : 'jwt',
  }
}
