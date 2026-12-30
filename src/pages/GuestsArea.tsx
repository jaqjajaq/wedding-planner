import { cn } from '../components/ui'
import { Guests } from './Guests'
import { Seating } from './Seating'

export function GuestsArea({ sub }: { sub: string }) {
  const seating = sub === 'seating'
  const tab = (active: boolean) => cn('border-b-2 px-3 py-2 text-sm font-medium', active ? 'border-emerald-700 text-emerald-900' : 'border-transparent text-stone-600 hover:text-stone-900')
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Guests</h1>
      <nav aria-label="Guest views" className="flex gap-1 border-b border-stone-200">
        <a href="#guests" aria-current={seating ? undefined : 'page'} className={tab(!seating)}>Guest list</a>
        <a href="#guests-seating" aria-current={seating ? 'page' : undefined} className={tab(seating)}>Seating chart</a>
      </nav>
      {seating ? <Seating /> : <Guests />}
    </div>
  )
}
