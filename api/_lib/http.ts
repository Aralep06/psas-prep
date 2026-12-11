/** Helper HTTP kecil untuk Vercel Functions (Web Request/Response). */
export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })

export async function readJson<T = Record<string, unknown>>(req: Request, maxBytes = 300_000): Promise<T> {
  const text = await req.text()
  if (text.length > maxBytes) throw new HttpError(413, 'Data terlalu besar.')
  if (!text) return {} as T
  try {
    const v = JSON.parse(text) as unknown
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error()
    return v as T
  } catch {
    throw new HttpError(400, 'Body harus berupa JSON object.')
  }
}

type Handler = (req: Request) => Promise<Response>

/** Membungkus handler per method dan mengubah error menjadi respons JSON. */
export function route(handlers: Partial<Record<'GET' | 'POST' | 'PUT' | 'DELETE', Handler>>) {
  return {
    async fetch(req: Request): Promise<Response> {
      const h = handlers[req.method as keyof typeof handlers]
      if (!h) return json(405, { message: 'Method tidak diizinkan.' })
      try {
        return await h(req)
      } catch (e) {
        if (e instanceof HttpError) return json(e.status, { message: e.message })
        console.error(e)
        return json(500, { message: 'Terjadi kesalahan di server. Coba lagi sebentar lagi.' })
      }
    },
  }
}
