import { Tabs } from '@base-ui/react/tabs'
import { Database } from 'lucide-react'
import { useEffect, useState } from 'react'
import { unlocked } from './access'
import { DataDialog, WeddingDialog } from './components/Settings'
import { Button } from './components/ui'
import { Access } from './pages/Access'
import { Checkout } from './pages/Checkout'
import { GuestsArea } from './pages/GuestsArea'
import { Landing } from './pages/Landing'
import { Planner } from './pages/Planner'
import { Schedule } from './pages/Schedule'
import { useStore } from './store'

const pages = [
  { id: 'planner', label: 'Wedding Planner', Page: Planner },
  { id: 'guests', label: 'Guests', Page: GuestsArea },
  { id: 'schedule', label: 'Schedule', Page: Schedule },
]
const symbols = { PHP: '₱', USD: '$', EUR: '€', GBP: '£' }

// "#guests-seating" is the "seating" view of the guests page.
// No hash (or "#home") is the landing page, outside the planner.
function fromHash() {
  const [id, ...rest] = location.hash.slice(1).split('-')
  const site = !id || id === 'home' ? 'home' : id === 'checkout' || id === 'access' ? id : undefined
  return { page: site ?? pages.find((p) => p.id === id)?.id ?? 'planner', sub: rest.join('-') }
}
const go = (id: string) => { location.hash = id }

export function App() {
  const { data, saveError } = useStore()
  const [{ page, sub }, setRoute] = useState(fromHash)
  const [dialog, setDialog] = useState<'wedding' | 'data'>()

  useEffect(() => {
    const sync = () => setRoute(fromHash())
    addEventListener('hashchange', sync)
    return () => removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => { scrollTo(0, 0) }, [page])

  if (page === 'home') return <Landing />
  if (page === 'checkout') return <Checkout key={sub} result={sub} />
  if (page === 'access') return <Access token={sub} />
  if (!unlocked()) return <Landing />

  return (
    <Tabs.Root value={page} onValueChange={go}>
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center px-4 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
          <a href="#home" className="justify-self-start py-3 text-xl font-extrabold tracking-tight">Bloom</a>
          <Tabs.List className="order-last col-span-2 flex gap-4 overflow-x-auto md:order-none md:col-span-1">
            {pages.map((p) => (
              <Tabs.Tab key={p.id} value={p.id} onClick={() => go(p.id)} className="cursor-pointer border-b-2 border-transparent px-3 py-4 text-sm font-semibold whitespace-nowrap text-stone-600 hover:text-stone-900 data-active:border-emerald-800 data-active:text-emerald-900">
                {p.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <div className="flex justify-end gap-1">
            <Button variant="ghost" aria-label="Wedding details and currency" onClick={() => setDialog('wedding')}>{data.wedding.currency} · {symbols[data.wedding.currency]}</Button>
            <Button variant="ghost" onClick={() => setDialog('data')}><Database className="size-4" /> Data</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        {saveError && <p role="alert" className="mb-3 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900">This browser is not letting the app save, so changes are lost when you close the page.</p>}
        {pages.map(({ id, Page }) => (
          <Tabs.Panel key={id} value={id}><Page sub={sub} /></Tabs.Panel>
        ))}
      </main>
      {dialog === 'wedding' && <WeddingDialog onClose={() => setDialog(undefined)} />}
      {dialog === 'data' && <DataDialog onClose={() => setDialog(undefined)} />}
    </Tabs.Root>
  )
}
