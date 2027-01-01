// Vercel Routing Middleware: only a browser holding a paid access token receives the planner's files.
import { next } from '@vercel/functions'
import { ACCESS_COOKIE, readAccessToken } from './server/lib.js'

export const config = { runtime: 'nodejs', matcher: ['/planner', '/planner/:path*'] }

export default function middleware(request: Request) {
  const cookies = (request.headers.get('cookie') ?? '').split(';').map((c) => c.trim())
  const token = cookies.find((c) => c.startsWith(`${ACCESS_COOKIE}=`))?.slice(ACCESS_COOKIE.length + 1)
  if (token && readAccessToken(token)) return next()
  // "#home" replaces whatever part of the planner's address the browser would otherwise carry over.
  return new Response(null, { status: 307, headers: { Location: '/#home', 'Cache-Control': 'no-store' } })
}
