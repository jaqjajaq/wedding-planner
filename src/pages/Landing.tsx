import { CalendarClock, Store, Users } from 'lucide-react'
import { unlocked } from '../access'
import { PRICE, SiteHeader, linkButton } from '../components/site'
import { PLANNER } from '../links'

const features = [
  { icon: Store, title: 'Vendors and payments', text: 'Compare vendors in each category, pick one and see what is left to pay.' },
  { icon: Users, title: 'Guests and seating', text: 'Keep the guest list and drag each party to a table.' },
  { icon: CalendarClock, title: 'Day schedule', text: 'Line up the day so everyone knows where to be.' },
]

export function Landing() {
  const open = unlocked()
  return (
    <>
      <SiteHeader>{open && <a href={PLANNER} className={linkButton('ghost')}>Open the planner</a>}</SiteHeader>
      <main className="mx-auto max-w-6xl px-4 sm:px-8">
        <section className="py-16 text-center sm:py-24">
          <h1 className="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">Plan the whole wedding in one place</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-stone-600">Tasks, vendors, budget, guests and the day itself, without juggling spreadsheet tabs.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#checkout" className={linkButton('primary')}>Get Bloom</a>
          </div>
          {!open && <p className="mt-4 text-sm text-stone-600">Already bought it? Open the access link in your email.</p>}
        </section>
        <ul className="grid gap-4 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="border border-stone-200 p-5">
              <Icon className="size-6 text-emerald-700" aria-hidden />
              <h2 className="mt-3 font-semibold">{title}</h2>
              <p className="mt-1 text-stone-600">{text}</p>
            </li>
          ))}
        </ul>
        <section className="mx-auto my-16 max-w-sm border border-stone-200 bg-emerald-50 p-6 text-center">
          <h2 className="font-semibold">One wedding, one payment</h2>
          <p className="mt-2 text-4xl font-extrabold">{PRICE}</p>
          <p className="mt-1 text-sm text-stone-600">Placeholder price</p>
          <a href="#checkout" className={`${linkButton('primary')} mt-5`}>Get Bloom</a>
        </section>
      </main>
    </>
  )
}
