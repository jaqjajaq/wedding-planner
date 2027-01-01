import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { unlock, unlocked } from '../access'
import { PRICE, SiteHeader, linkButton } from '../components/site'
import { Button, inputClass } from '../components/ui'
import { PLANNER } from '../links'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name'),
  email: z.email('Enter a valid email'),
})

// The single-file build has no server, so it only pretends to take payment.
const demo = import.meta.env.MODE === 'single'

async function startPayment(details: z.infer<typeof schema> & { requestId: string }) {
  const response = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details) })
  const result = (await response.json()) as { redirectUrl?: string; error?: string }
  if (!result.redirectUrl) throw new Error(result.error)
  location.assign(result.redirectUrl)
}

// "result" is "success" or "failed" when Ganap sends the buyer back.
export function Checkout({ result }: { result: string }) {
  const [demoPaid, setDemoPaid] = useState(false)
  const [requestId] = useState(() => crypto.randomUUID())
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { name: '', email: '' } })

  const pay = handleSubmit(async (details) => {
    if (demo) {
      unlock('demo')
      return setDemoPaid(true)
    }
    try {
      await startPayment({ ...details, requestId })
    } catch {
      setError('root', { message: 'The payment could not be started. Please try again.' })
    }
  })

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-10">
        {demoPaid || result === 'success' ? (
          <div role="status" className="text-center">
            <CircleCheck className="mx-auto size-12 text-emerald-700" aria-hidden />
            <h1 className="mt-4 text-2xl font-bold">{demo ? 'Demo order complete' : 'Thank you'}</h1>
            <p className="mt-2 text-stone-600">{demo ? 'Nothing was charged and your details were not saved.' : 'Once your payment is confirmed, we email your access link.'}</p>
            <a href={unlocked() ? PLANNER : '#home'} className={`${linkButton('primary')} mt-6`}>{unlocked() ? 'Open the planner' : 'Back to home'}</a>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold">Checkout</h1>
            {demo && <p className="mt-3 bg-amber-100 px-3 py-2 text-sm text-amber-900">This is a demo checkout. No payment is taken.</p>}
            {result === 'failed' && <p role="alert" className="mt-3 bg-red-100 px-3 py-2 text-sm text-red-800">That payment did not go through. You can try again.</p>}
            <div className="mt-4 flex justify-between border-y border-stone-200 py-3 font-semibold">
              <span>Bloom, one wedding</span>
              <span>{PRICE}</span>
            </div>
            <form noValidate onSubmit={pay} className="mt-5 grid gap-4">
              {([['name', 'Full name', 'text'], ['email', 'Email', 'email']] as const).map(([field, label, type]) => (
                <label key={field} className="text-sm font-medium">
                  {label}
                  <input type={type} autoComplete={field} aria-invalid={!!errors[field]} className={`${inputClass} mt-1`} {...register(field)} />
                  {errors[field] && <span role="alert" className="mt-1 block text-red-700">{errors[field].message}</span>}
                </label>
              ))}
              {errors.root && <p role="alert" className="text-sm text-red-700">{errors.root.message}</p>}
              <Button type="submit" disabled={isSubmitting} className="h-11">{demo ? `Pay ${PRICE} (demo)` : `Pay ${PRICE} with QR Ph`}</Button>
              <a href="#home" className={linkButton('ghost')}>Back</a>
            </form>
          </>
        )}
      </main>
    </>
  )
}
