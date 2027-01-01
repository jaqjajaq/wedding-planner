import { ACCESS_COOKIE, fail, readAccessToken } from '../server/lib.js'

// 400 days, the longest a browser keeps a cookie. The emailed link sets it again.
const MAX_AGE = 400 * 24 * 60 * 60

// Checks an emailed link. A genuine one gets the cookie that middleware.ts asks for.
export async function POST(request: Request) {
  const { token } = ((await request.json().catch(() => null)) ?? {}) as { token?: unknown }
  const access = typeof token === 'string' ? readAccessToken(token) : undefined
  if (!access) return fail(403, 'invalid_link')
  return Response.json({ email: access.email }, {
    headers: { 'Set-Cookie': `${ACCESS_COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax` },
  })
}
