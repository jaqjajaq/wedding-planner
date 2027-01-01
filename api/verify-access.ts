import { fail, readAccessToken } from '../server/lib.js'

export async function POST(request: Request) {
  const { token } = ((await request.json().catch(() => null)) ?? {}) as { token?: unknown }
  const access = typeof token === 'string' ? readAccessToken(token) : undefined
  return access ? Response.json({ email: access.email }) : fail(403, 'invalid_link')
}
