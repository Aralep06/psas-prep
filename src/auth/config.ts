/** Konfigurasi dari environment (.env). Kosong = mode simulasi/demo. */
export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').trim().replace(/\/+$/, '')
