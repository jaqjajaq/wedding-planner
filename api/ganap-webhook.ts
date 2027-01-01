import { accessToken, appUrl, env, fail, hmac, same } from '../server/lib.js'
import { AMOUNT } from '../src/price.js'

type Paid = { event?: string; referenceNumber?: string; amount?: number; currency?: string; customer?: { email?: string | null } }

// Ganap calls this when someone has paid. It emails the buyer their access link.
// Any non-2xx answer asks for the call to be delivered again.
export async function POST(request: Request) {
  const raw = await request.text()
  if (!same(request.headers.get('x-ganap-signature') ?? '', hmac(raw, env('GANAP_SECRET_KEY')))) return fail(401, 'unauthorized')

  const { event, referenceNumber, amount, currency, customer } = JSON.parse(raw) as Paid
  if (event !== 'transaction.paid') return Response.json({ ignored: 'event' })
  if (!referenceNumber || !customer?.email || currency !== 'PHP' || !(Number(amount) >= AMOUNT)) {
    console.error('Ganap payment needs a manual check', referenceNumber)
    return Response.json({ ignored: 'payment' })
  }

  const link = `${appUrl()}/#access-${accessToken(referenceNumber, customer.email)}`
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
      // Resend drops repeats with the same key for 24 hours.
      'Idempotency-Key': `bloom-access/${referenceNumber}`,
    },
    body: JSON.stringify({
      from: env('EMAIL_FROM'),
      to: [customer.email],
      subject: 'Your Bloom access link',
      text: `Thank you for your payment.\n\nOpen your access link:\n${link}\n\nPayment reference: ${referenceNumber}\n`,
    }),
    signal: AbortSignal.timeout(15000),
  })
  if (response.ok) return Response.json({ sent: true })

  const error = (await response.json().catch(() => ({}))) as { name?: string }
  // The key was already used for this payment with other wording, so an email has gone out.
  if (error.name === 'invalid_idempotent_request') return Response.json({ sent: true })
  console.error('Resend failed', response.status, error.name, referenceNumber)
  return fail(500, 'email_not_sent')
}
