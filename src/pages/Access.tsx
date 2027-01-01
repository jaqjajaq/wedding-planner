import { useEffect, useState } from 'react'
import { unlock } from '../access'
import { SiteHeader, linkButton } from '../components/site'
import { PLANNER } from '../links'

// Where the emailed link lands. The server checks that the link is genuine.
export function Access({ token }: { token: string }) {
  const [state, setState] = useState<{ email?: string; problem?: string }>({})

  useEffect(() => {
    let current = true
    setState({})
    fetch('/api/verify-access', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
      .then(async (response) => {
        if (response.status === 403) return { problem: 'This access link is not valid. Check that you copied all of it.' }
        if (!response.ok) throw new Error()
        const access = (await response.json()) as { email: string }
        unlock(token)
        return access
      })
      .catch(() => ({ problem: 'We could not check your link just now. Reload the page to try again.' }))
      .then((next) => { if (current) setState(next) })
    return () => { current = false }
  }, [token])

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <div role="status">
          {state.email ? (
            <>
              <h1 className="text-2xl font-bold">Access confirmed</h1>
              <p className="mt-2 text-stone-600">Paid for by {state.email}.</p>
              <a href={PLANNER} className={`${linkButton('primary')} mt-6`}>Open the planner</a>
            </>
          ) : <p className="text-stone-600">{state.problem ?? 'Checking your link…'}</p>}
        </div>
      </main>
    </>
  )
}
