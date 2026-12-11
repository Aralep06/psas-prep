/**
 * Daftar akun untuk MODE SIMULASI (tanpa backend). Disimpan di localStorage,
 * dan bila aplikasi dibuka sebagai artifact Claude, dicerminkan ke penyimpanan
 * privat akun Claude agar akun yang sama bisa dipakai di perangkat lain.
 * Bukan pengganti server autentikasi sungguhan.
 */
import { claudeDB } from '../../hooks/cloudSync'

export interface StoredAccount {
  id: string
  name: string
  email: string
  provider: 'jwt' | 'google'
  avatar?: string
  /** SHA-256(salt + password), hanya untuk akun email */
  passwordHash?: string
  salt?: string
  createdAt: string
}

const KEY = 'psas_mock_users'

function readLocal(): Record<string, StoredAccount> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, StoredAccount> } catch { return {} }
}
function writeLocal(all: Record<string, StoredAccount>) {
  try { localStorage.setItem(KEY, JSON.stringify(all)) } catch { /* */ }
}

async function cloudDoc() {
  const c = await claudeDB()
  return c ? c.db.doc(`data/users/${c.uid}/registry`) : null
}

/** Mengambil daftar akun dari cloud (bila ada) dan menggabungkannya ke lokal. */
async function pullCloud(): Promise<Record<string, StoredAccount>> {
  const local = readLocal()
  try {
    const doc = await withTimeout(cloudDoc(), 4000)
    if (!doc) return local
    const snap = await withTimeout(doc.get(), 5000)
    const remote = (snap?.exists ? (snap.data()?.accounts as Record<string, StoredAccount>) : null) ?? {}
    const merged = { ...remote, ...local }
    writeLocal(merged)
    return merged
  } catch {
    return local
  }
}

async function pushCloud(all: Record<string, StoredAccount>) {
  try {
    const doc = await withTimeout(cloudDoc(), 4000)
    await doc?.set({ accounts: all, updatedAt: Date.now() })
  } catch { /* tetap tersimpan lokal */ }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))])
}

export const normEmail = (e: string) => e.trim().toLowerCase()

const keyOf = (email: string, provider: StoredAccount['provider']) => `${provider}:${normEmail(email)}`

export async function findAccount(email: string, provider: StoredAccount['provider'] = 'jwt'): Promise<StoredAccount | null> {
  const key = keyOf(email, provider)
  const local = readLocal()
  if (local[key]) return local[key]
  return (await pullCloud())[key] ?? null
}

export async function saveAccount(acc: StoredAccount) {
  const all = await pullCloud()
  all[keyOf(acc.email, acc.provider)] = acc
  writeLocal(all)
  await pushCloud(all)
}

/* ---------- hash password ---------- */
export function randomId(bytes = 8): string {
  const a = new Uint8Array(bytes)
  crypto.getRandomValues(a)
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data)
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Cadangan bila WebCrypto tidak tersedia (konteks tidak aman)
  let h = 0x811c9dc5
  for (const b of data) h = Math.imul(h ^ b, 0x01000193) >>> 0
  return `fnv-${h.toString(16)}`
}
