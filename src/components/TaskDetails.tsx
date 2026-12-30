import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Task } from '../model'
import { remove, update, updateTask, useStore } from '../store'
import { LiveInput, Text, toAmount } from './fields'
import { Button, cn, inputClass } from './ui'

export function pageFor(task: Task) {
  if (task.type === 'guests') return { href: task.page === 'seating' ? '#guests-seating' : '#guests', label: task.page === 'seating' ? 'Open the seating chart' : 'Open the guest list' }
  if (task.type === 'schedule') return { href: '#schedule', label: 'Open the schedule' }
}

/** The wedding date and total budget are filled in from their task. */
function Setting({ task }: { task: Task }) {
  const { data } = useStore()
  const isDate = task.setting === 'date'
  return (
    <label className="flex flex-col gap-1 font-medium text-stone-700">
      {isDate ? 'Wedding date' : `Total wedding budget (${data.wedding.currency})`}
      <LiveInput
        type={isDate ? 'date' : 'number'}
        min={0}
        value={isDate ? data.wedding.date : data.wedding.budget}
        onCommit={(v) => {
          update((d) => ({ ...d, wedding: { ...d.wedding, ...(isDate ? { date: v } : { budget: toAmount(v) }) } }))
          if (v) updateTask(task.id, { status: 'done' })
        }}
        className="font-normal"
      />
    </label>
  )
}

/** Opens under a task's row: rename, notes and delete, with no pop-up or side panel. */
export function TaskDetails({ task }: { task: Task }) {
  const [confirming, setConfirming] = useState(false)
  const page = pageFor(task)
  return (
    <div className="space-y-3 text-sm">
      <label className="flex flex-col gap-1 font-medium text-stone-700">
        Task name
        <Text required value={task.title} onSave={(title) => updateTask(task.id, { title })} />
      </label>
      {task.type === 'setting' && <Setting task={task} />}
      <label className="flex flex-col gap-1 font-medium text-stone-700">
        Notes
        <textarea defaultValue={task.notes} onChange={(e) => updateTask(task.id, { notes: e.target.value })} rows={2} className={cn(inputClass, 'h-auto py-2 font-normal')} />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {page && <a href={page.href} className="mr-2 font-medium text-emerald-800 underline">{page.label}</a>}
        {confirming ? (
          <>
            <span className="ml-auto">Delete this task?</span>
            <Button size="sm" onClick={() => remove('tasks', task.id)}>Yes, delete</Button>
            <Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>Keep</Button>
          </>
        ) : (
          <Button size="sm" variant="ghost" className="ml-auto text-red-700" onClick={() => setConfirming(true)}><Trash2 className="size-3.5" /> Delete task</Button>
        )}
      </div>
    </div>
  )
}
