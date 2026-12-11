/**
 * Server lokal untuk mencoba backend tanpa Vercel/Neon: database Postgres di memori (PGlite).
 * Jalankan: npm run api:local  lalu buka http://localhost:8770
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { setSqlForTests } from '../api/_lib/db.ts'
import register from '../api/auth/register.ts'
import login from '../api/auth/login.ts'
import logout from '../api/auth/logout.ts'
import me from '../api/auth/me.ts'
import progress from '../api/progress.ts'

process.env.JWT_SECRET ??= 'local-dev-secret-local-dev-secret-123456'
const pg = new PGlite()
setSqlForTests(async (strings, ...values) => {
  const text = strings.reduce((a, s, i) => a + s + (i < values.length ? `$${i + 1}` : ''), '')
  return (await pg.query(text, values as unknown[])).rows as Record<string, unknown>[]
})
const routes: Record<string, { fetch(r: Request): Promise<Response> }> = {
  '/api/auth/register': register, '/api/auth/login': login, '/api/auth/logout': logout, '/api/auth/me': me, '/api/progress': progress,
}
const dist = process.argv[2] ?? 'dist'
http.createServer(async (req, res) => {
  const u = new URL(req.url!, 'http://localhost')
  const h = routes[u.pathname]
  if (h) {
    const chunks: Buffer[] = []; for await (const c of req) chunks.push(c as Buffer)
    const r = await h.fetch(new Request(u, { method: req.method, headers: req.headers as Record<string, string>, body: ['GET', 'HEAD'].includes(req.method!) ? undefined : Buffer.concat(chunks) }))
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return
  }
  const f = path.join(dist, u.pathname === '/' ? 'index.html' : u.pathname)
  try { const d = fs.readFileSync(f); res.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html'); res.end(d) } catch { res.statusCode = 404; res.end() }
}).listen(8770, () => console.log('listening'))
