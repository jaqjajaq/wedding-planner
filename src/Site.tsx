import { useEffect, useState } from 'react'
import { Access } from './pages/Access'
import { Checkout } from './pages/Checkout'
import { Landing } from './pages/Landing'

// "#checkout-success" is the "success" result of the checkout page. Anything unknown is the landing page.
export function useHash() {
  const read = () => {
    const [page, ...rest] = location.hash.slice(1).split('-')
    return { page, sub: rest.join('-') }
  }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const sync = () => setRoute(read())
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => { scrollTo(0, 0) }, [route.page])
  return route
}

export function Site() {
  const { page, sub } = useHash()
  if (page === 'checkout') return <Checkout key={sub} result={sub} />
  if (page === 'access') return <Access token={sub} />
  return <Landing />
}
