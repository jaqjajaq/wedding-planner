import type { ReactNode } from 'react'
import { Sections } from '../components/Sections'
import { grid } from '../components/grid'
import { cn } from '../components/ui'
import { daysUntil, money, shortDate } from '../format'
import { budgetSummary, balances } from '../model'
import { useStore } from '../store'
import { VendorPage } from './VendorPage'

const cell = grid.td
const Table = ({ head, children }: { head: string[]; children: ReactNode }) => (
  <table className={cn(grid.table, 'bg-white [&_td]:whitespace-normal')}>
    <thead className={grid.head}>
      <tr>{head.map((h, i) => <th key={h} className={cn(grid.th, i === head.length - 1 ? 'text-right' : 'text-left')}>{h}</th>)}</tr>
    </thead>
    <tbody>{children}</tbody>
  </table>
)

export function Planner({ sub }: { sub: string }) {
  const { data } = useStore()
  const summary = budgetSummary(data)
  const owed = balances(data)
  const price = (v: number) => money(v, data.wedding.currency)
  const { date, names } = data.wedding
  const section = data.sections.find((s) => s.id === sub && s.hasVendors)
  if (section) return <VendorPage key={section.id} section={section} />
  const days = date ? daysUntil(date) : null
  const lines: [string, number][] = [
    ['Total budget', summary.total], ['Allocated budget', summary.allocated], ['Agreed costs', summary.agreed],
    ['Total paid', summary.paid], ['Outstanding balance', summary.outstanding], ['Unallocated budget', summary.unallocated],
  ]

  return (
    <>
      <h1 className="text-3xl font-bold">{names}’s Wedding</h1>
      <p className="mt-1 mb-6 text-sm text-stone-500">
        {date ? `${shortDate(date)} · ${days! > 0 ? `${days} days to go` : days === 0 ? 'today' : 'married'}` : 'No date set yet'}
      </p>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <Sections />
        <aside aria-label="Budget" className="space-y-6 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <section className="space-y-2">
            <h2 className="text-lg font-bold">Budget summary</h2>
            <Table head={['Budget item', 'Amount']}>
              {lines.map(([label, value], i) => (
                <tr key={label} className={cn(i === lines.length - 1 && (value < 0 ? 'bg-red-50 font-semibold text-red-800' : 'bg-emerald-50 font-semibold text-emerald-800'))}>
                  <td className={cell}>{label}</td>
                  <td className={cn(cell, 'text-right font-semibold')}>{price(value)}</td>
                </tr>
              ))}
            </Table>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-bold">Remaining balances</h2>
            <Table head={['Vendor', 'Left to pay']}>
              {owed.map(({ section, chosen, balance }) => (
                <tr key={section.id}>
                  <td className={cell}><a href={`#planner-${section.id}`} className="hover:underline">{chosen?.name}</a></td>
                  <td className={cn(cell, 'text-right')}>{price(balance)}</td>
                </tr>
              ))}
              {owed.length === 0 && <tr><td colSpan={2} className={cn(cell, 'text-center text-stone-500')}>Nothing owed.</td></tr>}
            </Table>
          </section>
        </aside>
      </div>
    </>
  )
}
