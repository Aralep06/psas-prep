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
  provider: 'jwt'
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

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))])
}

let inflight: Promise<boolean> | null = null

/**
 * Menyamakan daftar akun lokal dengan cloud (bila aplikasi dibuka sebagai artifact):
 * akun dari cloud diunduh, akun lokal yang belum ada di cloud diunggah.
 * Mengembalikan true bila cloud berhasil dihubungi.
 */
export function syncRegistry(waitMs = 25000): Promise<boolean> {
  inflight ??= (async () => {
    try {
      const doc = await withTimeout(cloudDoc(), waitMs)
      if (!doc) return false
      const snap = await withTimeout(doc.get(), waitMs)
      if (!snap) return false
      const remote = (snap.exists ? (snap.data()?.accounts as Record<string, StoredAccount>) : null) ?? {}
      const local = readLocal()
      const merged = { ...remote, ...local }
      writeLocal(merged)
      const missing = Object.keys(merged).some((k) => JSON.stringify(remote[k]) !== JSON.stringify(merged[k]))
      if (missing) await doc.set({ accounts: merged, updatedAt: Date.now() })
      return true
    } catch {
      return false
    } finally {
      inflight = null
    }
  })()
  return inflight
}

export const normEmail = (e: string) => e.trim().toLowerCase()

const keyOf = (email: string, provider: StoredAccount['provider']) => `${provider}:${normEmail(email)}`

/** Mencari akun; bila tidak ada di browser ini, cek ke cloud dulu. */
export async function findAccount(email: string, provider: StoredAccount['provider'] = 'jwt'): Promise<{ account: StoredAccount | null; cloudChecked: boolean }> {
  const key = keyOf(email, provider)
  const local = readLocal()
  if (local[key]) return { account: local[key], cloudChecked: false }
  const ok = await syncRegistry()
  return { account: readLocal()[key] ?? null, cloudChecked: ok }
}

export async function saveAccount(acc: StoredAccount) {
  const all = readLocal()
  all[keyOf(acc.email, acc.provider)] = acc
  writeLocal(all)
  // Unggah ke cloud di latar belakang; bila gagal, dicoba lagi saat aplikasi dibuka berikutnya.
  void syncRegistry()
}

/** True bila aplikasi berjalan di artifact Claude (akun bisa tersinkron). */
export const canSyncAccounts = () => !!(window as unknown as { claude?: unknown }).claude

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
