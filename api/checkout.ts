import { createHash } from 'node:crypto'
import { z } from 'zod'
import { appUrl, env, fail, hmac } from '../server/lib.js'
import { AMOUNT } from '../src/price.js'

const input = z.object({
  requestId: z.uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
})

// Starts a Ganap payment and returns the address of Ganap's payment page.
export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail(400, 'Check your name and email.')
  const { requestId, name, email } = parsed.data

  const body = JSON.stringify({
    projectUuid: env('GANAP_PROJECT_UUID'),
    amount: AMOUNT,
    // Pressing Pay twice reuses the payment. Changing the details starts a new one.
    idempotencyKey: `bloom-${createHash('sha256').update(JSON.stringify([requestId, name, email])).digest('hex').slice(0, 32)}`,
    customerName: name,
    customerEmail: email,
    successRedirectUrl: `${appUrl()}/#checkout-success`,
    failureRedirectUrl: `${appUrl()}/#checkout-failed`,
  })
  const response = await fetch('https://api.ganap.net/v1/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Ganap-Signature': hmac(body, env('GANAP_SECRET_KEY')) },
    body,
    signal: AbortSignal.timeout(15000),
  })
  const result = (await response.json().catch(() => ({}))) as { redirectUrl?: string; error?: string }

  // A "Payment portal" project returns a web address. A "Webhook" project returns a raw QR code, which we don't draw.
  if (!response.ok || !result.redirectUrl?.startsWith('https://')) {
    console.error('Ganap checkout failed', response.status, result.error ?? 'no payment page address')
    return fail(502, 'The payment could not be started. Please try again.')
  }
  return Response.json({ redirectUrl: result.redirectUrl })
}
