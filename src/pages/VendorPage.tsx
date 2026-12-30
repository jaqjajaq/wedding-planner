import { createColumnHelper, tableFeatures, useTable } from '@tanstack/react-table'
import { ChevronRight, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { CategoryIcon, colorOf } from '../components/category'
import { Amount, Text, toAmount } from '../components/fields'
import { grid } from '../components/grid'
import { Button, Checkbox, cn, inputClass, Select } from '../components/ui'
import { money, shortDate, today } from '../format'
import { blankVendor, headcount, newId, quote, sectionMoney, type Section, type Vendor, type Wedding } from '../model'
import { remove, update, updateSection, updateVendor, upsert, useStore } from '../store'

/** One vendor per category can be chosen, and choosing is optional. */
const choose = (vendor: Vendor, on: boolean) =>
  update((d) => ({ ...d, vendors: d.vendors.map((v) => (v.sectionId === vendor.sectionId ? { ...v, chosen: on && v.id === vendor.id } : v)) }))

function DeleteVendor({ vendor }: { vendor: Vendor }) {
  const [confirming, setConfirming] = useState(false)
  return confirming ? (
    <Button size="sm" autoFocus onBlur={() => setConfirming(false)} onClick={() => remove('vendors', vendor.id)}>Delete?</Button>
  ) : (
    <Button size="icon" variant="ghost" aria-label={`Delete ${vendor.name}`} onClick={() => setConfirming(true)}><Trash2 className="size-4" /></Button>
  )
}

type Row = Vendor & { total: number; currency: Wedding['currency'] }
const features = tableFeatures({})
const helper = createColumnHelper<typeof features, Row>()
const cellInput = 'h-9 rounded-none border-transparent bg-transparent px-2 hover:border-stone-300 focus:bg-white'

const columns = helper.columns([
  helper.display({
    id: 'chosen', header: 'Chosen',
    cell: ({ row: { original: v } }) => <Checkbox aria-label={`Choose ${v.name}`} checked={v.chosen} onCheckedChange={(on) => choose(v, on)} />,
  }),
  helper.display({
    id: 'name', header: 'Vendor name',
    cell: ({ row: { original: v } }) => <Text required aria-label="Vendor name" value={v.name} onSave={(name) => updateVendor(v.id, { name })} className={cn(cellInput, 'min-w-48 font-medium')} />,
  }),
  helper.display({
    id: 'pricing', header: 'Fee type',
    cell: ({ row: { original: v } }) => (
      <Select label={`Fee type for ${v.name}`} className={cn(cellInput, 'w-32')} value={v.pricing} onChange={(pricing) => updateVendor(v.id, { pricing: pricing as Vendor['pricing'] })} options={[{ value: 'flat', label: 'Flat fee' }, { value: 'per_guest', label: 'Per guest' }]} />
    ),
  }),
  helper.display({
    id: 'fee', header: 'Fee',
    cell: ({ row: { original: v } }) => <Amount aria-label={`Fee for ${v.name}`} value={v.price} onSave={(price) => updateVendor(v.id, { price })} className={cn(cellInput, 'w-28 text-right')} />,
  }),
  helper.display({ id: 'total', header: 'Total', cell: ({ row: { original: v } }) => <span className="font-semibold">{money(v.total, v.currency)}</span> }),
  helper.display({
    id: 'contact', header: 'Contact person',
    cell: ({ row: { original: v } }) => <Text aria-label={`Contact person for ${v.name}`} value={v.contact} onSave={(contact) => updateVendor(v.id, { contact })} className={cn(cellInput, 'min-w-32')} />,
  }),
  helper.display({
    id: 'phone', header: 'Phone number',
    cell: ({ row: { original: v } }) => <Text type="tel" aria-label={`Phone number for ${v.name}`} value={v.phone} onSave={(phone) => updateVendor(v.id, { phone })} className={cn(cellInput, 'min-w-32')} />,
  }),
  helper.display({ id: 'delete', header: '', cell: ({ row: { original: v } }) => <DeleteVendor vendor={v} /> }),
])

function VendorTable({ section }: { section: Section }) {
  const { data } = useStore()
  const [name, setName] = useState('')
  const [fee, setFee] = useState('')
  const { expected } = headcount(data.guests)
  const rows = data.vendors.filter((v) => v.sectionId === section.id).map((v) => ({ ...v, total: quote(v, expected), currency: data.wedding.currency }))
  const table = useTable({ features, columns, data: rows, getRowId: (r: Row) => r.id })

  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold">Vendors</h2>
      <p className="text-sm text-stone-500">Tick the one you are going with, or leave all unticked while you compare.{rows.some((r) => r.pricing === 'per_guest') && ` Per-guest totals use ${expected} guests.`}</p>
      <div className="overflow-x-auto border border-stone-300">
        <table aria-label="Vendors" className={cn(grid.table, '[&_tr>*:first-child]:border-l-0 [&_tr>*:last-child]:border-r-0 [&_thead_th]:border-t-0')}>
          <thead className={grid.head}>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th key={header.id} className={cn(grid.th, header.column.id === 'total' ? 'text-right' : 'text-left', header.column.id === 'name' && 'w-full')}>
                    <table.FlexRender header={header} />
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className={cn(row.original.chosen && 'bg-emerald-50')}>
                {row.getAllCells().map((c) => (
                  <td key={c.id} className={cn(grid.td, ['name', 'pricing', 'fee', 'contact', 'phone'].includes(c.column.id) && 'px-0.5', c.column.id === 'total' && 'text-right', ['chosen', 'delete'].includes(c.column.id) && 'text-center [&>*]:mx-auto')}>
                    <table.FlexRender cell={c} />
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={columns.length} className={cn(grid.td, 'text-center text-stone-500')}>No vendors yet. Add the ones you are comparing below.</td></tr>}
          </tbody>
        </table>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            upsert('vendors', blankVendor(section.id, { name: name.trim(), price: toAmount(fee) }))
            setName('')
            setFee('')
          }}
          className="flex flex-wrap gap-2 border-t border-stone-200 p-2"
        >
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New vendor name" aria-label="New vendor name" className={cn(inputClass, 'min-w-48 flex-1')} />
          <input type="number" min={0} step="any" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="Fee" aria-label="New vendor fee" className={cn(inputClass, 'w-32')} />
          <Button type="submit" variant="secondary" disabled={!name.trim()}><Plus className="size-4" /> Add vendor</Button>
        </form>
      </div>
    </section>
  )
}

/** Payments already made for this category. They come off the chosen vendor's total. */
function Payments({ section }: { section: Section }) {
  const { data } = useStore()
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const { chosen, cost, paid, balance } = sectionMoney(data, section)
  const price = (v: number) => money(v, data.wedding.currency)

  return (
    <section className="max-w-xl space-y-2">
      <h2 className="text-lg font-bold">Payments</h2>
      <p className="text-sm text-stone-500">{chosen ? `${chosen.name}, total ${price(cost)}.` : 'Choose a vendor above to make a payment.'}</p>
      <table aria-label="Payments" className={grid.table}>
        <thead className={grid.head}>
          <tr>
            <th className={cn(grid.th, 'text-left')}>Paid on</th>
            <th className={cn(grid.th, 'text-right')}>Amount</th>
            <th className={cn(grid.th, 'w-12')}><span className="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          {section.payments.map((p) => (
            <tr key={p.id}>
              <td className={grid.td}>{shortDate(p.date)}</td>
              <td className={cn(grid.td, 'text-right')}>{price(p.amount)}</td>
              <td className={cn(grid.td, 'text-center')}>
                <Button size="icon" variant="ghost" className="size-6" aria-label={`Remove payment of ${price(p.amount)}`} onClick={() => updateSection(section.id, { payments: section.payments.filter((x) => x.id !== p.id) })}><X className="size-3.5" /></Button>
              </td>
            </tr>
          ))}
          {section.payments.length === 0 && <tr><td colSpan={3} className={cn(grid.td, 'text-center text-stone-500')}>No payments yet.</td></tr>}
        </tbody>
        <tfoot className={grid.foot}>
          <tr><td className={grid.td}>Paid</td><td className={cn(grid.td, 'text-right')}>{price(paid)}</td><td className={grid.td} /></tr>
          {chosen && <tr><td className={grid.td}>{balance < 0 ? 'Overpaid' : 'Left to pay'}</td><td className={cn(grid.td, 'text-right')}>{price(Math.abs(balance))}</td><td className={grid.td} /></tr>}
        </tfoot>
      </table>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!chosen || !toAmount(amount)) return
          updateSection(section.id, { payments: [...section.payments, { id: newId(), amount: toAmount(amount), date }] })
          setAmount('')
        }}
        className="flex flex-wrap gap-2"
      >
        <input type="number" min={0} step="any" disabled={!chosen} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" aria-label="Payment amount" className={cn(inputClass, 'min-w-32 flex-1 disabled:bg-stone-100')} />
        <input type="date" disabled={!chosen} value={date} onChange={(e) => setDate(e.target.value)} aria-label="Payment date" className={cn(inputClass, 'w-40 disabled:bg-stone-100')} />
        <Button type="submit" disabled={!chosen || !toAmount(amount)}>Make payment</Button>
      </form>
    </section>
  )
}

export function VendorPage({ section }: { section: Section }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1 text-sm text-stone-500">
            <li><a href="#planner" className="hover:text-stone-900 hover:underline">Wedding Planner</a></li>
            <li aria-hidden><ChevronRight className="size-4" /></li>
            <li aria-current="page" className="font-medium text-stone-900">{section.name} vendors</li>
          </ol>
        </nav>
        <div className={cn('flex items-center gap-3 border border-stone-300 px-3 py-2', colorOf(section.color).head)}>
          <CategoryIcon category={section} className="size-9 rounded-none bg-white" />
          <h1 className="text-2xl font-bold">{section.name}</h1>
        </div>
      </div>
      <VendorTable section={section} />
      <Payments section={section} />
    </div>
  )
}
