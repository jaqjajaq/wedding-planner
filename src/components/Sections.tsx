import { createColumnHelper, rowExpandingFeature, tableFeatures, useTable } from '@tanstack/react-table'
import { ChevronDown, ChevronRight, Pencil, Plus } from 'lucide-react'
import { Fragment, useState } from 'react'
import { money } from '../format'
import { blankTask, sectionMoney, type Section, type Task } from '../model'
import { updateTask, upsert, useStore } from '../store'
import { blankSection, CategoryDialog, CategoryIcon, colorOf } from './category'
import { grid } from './grid'
import { pageFor, TaskDetails } from './TaskDetails'
import { Button, Checkbox, cn } from './ui'

const features = tableFeatures({ rowExpandingFeature })
const helper = createColumnHelper<typeof features, Task>()

const columns = helper.columns([
  helper.display({
    id: 'task', header: 'Task',
    cell: ({ row }) => {
      const task = row.original
      const page = pageFor(task)
      const open = row.getIsExpanded()
      const name = cn('min-w-0 flex-1 text-left font-medium hover:underline', task.status === 'done' && 'text-stone-500 line-through')
      return (
        <span className="flex items-center gap-2.5">
          <Checkbox aria-label={`${task.title} done`} checked={task.status === 'done'} onCheckedChange={(done) => updateTask(task.id, { status: done ? 'done' : 'todo' })} />
          {page ? <a href={page.href} className={name}>{task.title}</a>
            : <button type="button" onClick={() => row.toggleExpanded()} className={cn(name, 'cursor-pointer')}>{task.title}</button>}
          {task.notes && !open && <span className="max-w-48 truncate text-xs text-stone-500">{task.notes}</span>}
          <Button size="icon" variant="ghost" aria-label={`${open ? 'Close' : 'Edit'} ${task.title}`} aria-expanded={open} className="size-6 opacity-60" onClick={() => row.toggleExpanded()}>
            {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </Button>
        </span>
      )
    },
  }),
])

/** The tasks of one category, one row each; a row opens in place to edit it. */
function TaskRows({ data }: { data: Task[] }) {
  const table = useTable({ features, columns, data, getRowId: (r: Task) => r.id, getRowCanExpand: () => true, autoResetExpanded: false })
  return (
    <table aria-label="Tasks" className={cn(grid.table, 'whitespace-normal')}>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <Fragment key={row.id}>
            <tr className="hover:bg-emerald-50/40">
              {row.getAllCells().map((c) => (
                <td key={c.id} className="h-11 border-b border-stone-200 py-1.5 pr-3 pl-10">
                  <table.FlexRender cell={c} />
                </td>
              ))}
            </tr>
            {row.getIsExpanded() && (
              <tr>
                <td className="border-b border-stone-200 bg-stone-50 py-3 pr-3 pl-10"><TaskDetails task={row.original} /></td>
              </tr>
            )}
          </Fragment>
        ))}
      </tbody>
    </table>
  )
}

/** Type a name and press Enter. */
function AddTask({ sectionId }: { sectionId: string }) {
  const [title, setTitle] = useState('')
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; upsert('tasks', blankTask(sectionId, { title: title.trim() })); setTitle('') }}
      className="flex items-center gap-2 pr-3 pl-10"
    >
      <Plus aria-hidden className="size-4 text-emerald-800" />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" aria-label="Add a task" className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-emerald-800 focus:placeholder:text-stone-400" />
      {title.trim() && <Button type="submit" size="sm">Add</Button>}
    </form>
  )
}

// category | vendor | cost | payments, lined up all the way down the table
const columnsClass = 'grid grid-cols-2 items-center gap-x-3 px-3 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_7rem_10rem]'

// remembered while you move between pages
let remembered: Record<string, boolean> = { general: true, venue: true }

export function Sections() {
  const { data } = useStore()
  const [expanded, setExpanded] = useState(remembered)
  const [editing, setEditing] = useState<Section>()
  const price = (v: number) => money(v, data.wedding.currency)
  const toggle = (id: string, open = !expanded[id]) => setExpanded((old) => (remembered = { ...old, [id]: open }))
  const cellButton = 'min-w-0 border border-transparent px-2 py-1 text-left hover:border-stone-400 hover:bg-white/70'

  return (
    <div className="@container min-w-0 border border-stone-300 bg-white [&_[role=checkbox]]:rounded-none">
      <div aria-hidden className={cn(columnsClass, 'hidden border-b border-stone-300 bg-stone-50 py-2 text-[13px] font-semibold text-stone-600 @2xl:grid')}>
        <span>Category</span>
        <span className="pl-2">Vendor</span>
        <span className="text-right">Cost / budget</span>
        <span className="pl-2">Payments</span>
      </div>
      {data.sections.map((section) => {
        const tasks = data.tasks.filter((t) => t.sectionId === section.id)
        const vendors = data.vendors.filter((v) => v.sectionId === section.id)
        const { chosen, cost, paid, balance } = sectionMoney(data, section)
        const href = `#planner-${section.id}`
        const open = !!expanded[section.id]
        return (
          <section key={section.id} aria-label={section.name} className="border-b border-stone-300">
            <div className={cn(columnsClass, 'min-h-14 gap-y-1 py-1.5', colorOf(section.color).head)}>
              <span className="col-span-2 flex min-w-0 items-center gap-2 @2xl:col-span-1">
                <button type="button" aria-expanded={open} onClick={() => toggle(section.id)} className="flex min-w-0 cursor-pointer items-center gap-2 text-left">
                  {open ? <ChevronDown className="size-4 shrink-0" /> : <ChevronRight className="size-4 shrink-0" />}
                  <CategoryIcon category={section} className="size-7 rounded-none bg-white" />
                  <span className="font-bold">{section.name}</span>
                  <span className="text-sm whitespace-nowrap text-stone-600">{tasks.filter((t) => t.status === 'done').length} / {tasks.length}</span>
                </button>
                <Button size="icon" variant="ghost" className="size-5 opacity-60" aria-label={`Edit ${section.name}`} onClick={() => setEditing(section)}><Pencil className="size-3" /></Button>
              </span>
              {section.hasVendors && (
                <>
                  <a href={href} aria-label={`${section.name} vendor: ${chosen?.name ?? 'none chosen'}`} className={cn(cellButton, 'flex items-center gap-1')}>
                    <span className={cn('min-w-0 flex-1 text-sm font-semibold break-words', !chosen && 'font-normal text-stone-600')}>
                      {chosen?.name ?? (vendors.length ? `Choose from ${vendors.length}` : 'Add vendor')}
                    </span>
                    <ChevronRight aria-hidden className="size-3.5 shrink-0 text-stone-500" />
                  </a>
                  <p className="text-right text-sm tabular-nums">
                    <span className={cn('block font-semibold', section.budget > 0 && cost > section.budget && 'text-red-700')}>{chosen ? price(cost) : '—'}</span>
                    <span className="block text-xs text-stone-600">of {price(section.budget)}</span>
                  </p>
                  {chosen || paid ? (
                    <a href={href} aria-label={`${section.name} payments`} className={cn(cellButton, 'col-span-2 text-sm tabular-nums @2xl:col-span-1')}>
                      <span className="block font-semibold">{paid ? `${price(paid)} paid` : 'Nothing paid'}</span>
                      {chosen && <span className="block text-xs text-stone-600">{balance > 0 ? `${price(balance)} left` : balance < 0 ? `${price(-balance)} overpaid` : 'Fully paid'}</span>}
                    </a>
                  ) : <span />}
                </>
              )}
            </div>
            {open && (
              <div className="border-t border-stone-300">
                <TaskRows data={tasks} />
                <AddTask sectionId={section.id} />
              </div>
            )}
          </section>
        )
      })}
      <Button variant="ghost" className="w-full justify-start rounded-none text-emerald-800" onClick={() => setEditing(blankSection())}><Plus className="size-4" /> Add category</Button>

      {editing && <CategoryDialog section={editing} onSaved={(s) => toggle(s.id, true)} onClose={() => setEditing(undefined)} />}
    </div>
  )
}
