import type { AuthResult, User } from '../types'
import { clearToken, createMockJWT, decodeJWT, getToken, userFromToken } from '../utils/jwt'
import { canSyncAccounts, findAccount, hashPassword, normEmail, randomId, saveAccount } from './accountStore'

import { API_URL } from '../config'

export { API_URL }
export const isMockMode = () => !API_URL

export class AuthError extends Error {}

export const GUEST_USER: User = { id: 'guest', name: 'Tamu', email: '', provider: 'guest' }

/* ---------- fetch ke backend ---------- */

/** fetch yang otomatis menyisipkan `Authorization: Bearer <token>`. Path relatif diawali API_URL. */
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  const url = /^https?:\/\//.test(input) ? input : `${API_URL}${input.startsWith('/') ? '' : '/'}${input}`
  return fetch(url, { ...init, headers })
}

async function postAuth(path: string, body: unknown): Promise<AuthResult> {
  let res: Response
  try {
    res = await authFetch(path, { method: 'POST', body: JSON.stringify(body) })
  } catch {
    throw new AuthError('Tidak bisa terhubung ke server. Periksa koneksi internet.')
  }
  const data = (await res.json().catch(() => ({}))) as { token?: string; accessToken?: string; access_token?: string; user?: Partial<User>; message?: string; error?: string }
  if (!res.ok) throw new AuthError(data.message ?? data.error ?? `Login gagal (HTTP ${res.status}).`)
  const token = data.token ?? data.accessToken ?? data.access_token
  if (!token || !decodeJWT(token)) throw new AuthError('Server tidak mengirim token JWT yang valid.')
  const fromToken = userFromToken(token)
  if (!fromToken) throw new AuthError('Token tidak berisi data pengguna (klaim sub).')
  return { token, user: { ...fromToken, ...data.user, provider: 'jwt' } as User }
}

/* ---------- validasi ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email wajib diisi.'
  if (!EMAIL_RE.test(email.trim())) return 'Format email tidak valid (contoh: nama@sekolah.sch.id).'
  return null
}
export function validatePassword(pw: string, forRegister = false): string | null {
  if (!pw) return 'Password wajib diisi.'
  if (forRegister && pw.length < 8) return 'Password minimal 8 karakter.'
  if (forRegister && !(/[A-Za-z]/.test(pw) && /\d/.test(pw))) return 'Password harus berisi huruf dan angka.'
  return null
}
export function validateName(name: string): string | null {
  if (!name.trim()) return 'Nama wajib diisi.'
  if (name.trim().length < 2) return 'Nama terlalu pendek.'
  return null
}

const mockDelay = () => new Promise((r) => setTimeout(r, 350))

/* ---------- API publik ---------- */

export async function loginWithEmail(email: string, password: string): Promise<AuthResult> {
  const err = validateEmail(email) ?? validatePassword(password)
  if (err) throw new AuthError(err)
  if (!isMockMode()) return postAuth('/auth/login', { email: normEmail(email), password })

  await mockDelay()
  const { account: acc, cloudChecked } = await findAccount(email)
  if (!acc || !acc.salt) {
    if (!canSyncAccounts()) throw new AuthError('Akun ini tidak ditemukan di browser ini. Tanpa server, akun hanya tersimpan di browser tempat kamu mendaftar. Buka lewat link artifact Claude agar akun bisa dipakai di browser lain, atau daftar ulang di sini.')
    if (!cloudChecked) throw new AuthError('Belum bisa memeriksa akun di cloud (koneksi lambat atau belum login Claude). Tunggu sebentar lalu coba lagi.')
    throw new AuthError('Akun dengan email ini belum terdaftar. Kalau kamu mendaftar di browser lain, buka aplikasinya sekali lagi di browser itu agar akun terkirim ke cloud, lalu coba lagi di sini. Atau pilih tab "Daftar Akun".')
  }
  if ((await hashPassword(password, acc.salt)) !== acc.passwordHash) throw new AuthError('Password salah. Coba lagi.')
  const user: User = { id: acc.id, name: acc.name, email: acc.email, provider: 'jwt' }
  return { user, token: createMockJWT(user) }
}

export async function registerWithEmail(name: string, email: string, password: string): Promise<AuthResult> {
  const err = validateName(name) ?? validateEmail(email) ?? validatePassword(password, true)
  if (err) throw new AuthError(err)
  if (!isMockMode()) return postAuth('/auth/register', { name: name.trim(), email: normEmail(email), password })

  await mockDelay()
  if ((await findAccount(email)).account) throw new AuthError('Email ini sudah terdaftar. Silakan masuk lewat tab "Masuk".')
  const salt = randomId(16)
  const user: User = { id: `u_${randomId(8)}`, name: name.trim(), email: normEmail(email), provider: 'jwt' }
  await saveAccount({ ...user, provider: 'jwt', salt, passwordHash: await hashPassword(password, salt), createdAt: new Date().toISOString() })
  return { user, token: createMockJWT(user) }
}

export function loginAsGuest(): AuthResult {
  return { user: GUEST_USER, token: null }
}

export async function logout(): Promise<void> {
  if (!isMockMode() && getToken()) {
    try { await authFetch('/auth/logout', { method: 'POST' }) } catch { /* tetap keluar secara lokal */ }
  }
  clearToken()
}
