// Server-only helpers for the functions in api/. Never import this from src/.
import { createHmac, timingSafeEqual } from 'node:crypto'

export function env(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}`)
  return value
}

// The public address of the site. Taken from settings, never from the request, so emailed links can't be redirected.
export const appUrl = () => env('APP_URL').replace(/\/+$/, '')

export const hmac = (text: string, secret: string, encoding: 'hex' | 'base64url' = 'hex') =>
  createHmac('sha256', secret).update(text).digest(encoding)

export function same(a: string, b: string) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)]
  return x.length === y.length && timingSafeEqual(x, y)
}

export const ACCESS_COOKIE = 'bloom_access'

// An access token is the payment and buyer, signed. The same payment always gives the same token,
// so no database is needed and a repeated webhook can't create a second link.
export function accessToken(ref: string, email: string) {
  const body = Buffer.from(JSON.stringify({ ref, email })).toString('base64url')
  return `${body}.${hmac(body, env('ACCESS_SECRET'), 'base64url')}`
}

export function readAccessToken(token: string): { ref: string; email: string } | undefined {
  const [body, signature, extra] = token.split('.')
  if (!body || !signature || extra !== undefined || !same(signature, hmac(body, env('ACCESS_SECRET'), 'base64url'))) return
  return JSON.parse(Buffer.from(body, 'base64url').toString())
}

export const fail = (status: number, error: string) => Response.json({ error }, { status })
