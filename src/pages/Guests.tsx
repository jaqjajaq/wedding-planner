import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable, type Columns } from '../components/DataTable'
import { RecordDialog, type Field } from '../components/RecordDialog'
import { Badge, Button, Select } from '../components/ui'
import { guestSchema, headcount, newId, partySize, type Guest, type Table } from '../model'
import { remove, upsert, useStore } from '../store'

const responseLabel = { pending: 'Waiting', yes: 'Coming', no: 'Declined' }
const responseTone = { pending: 'warn', yes: 'good', no: 'neutral' } as const

const columns = (tables: Table[]): Columns<Guest> => [
  { id: 'name', header: 'Name', accessorFn: (g) => `${g.firstNames} ${g.lastName}`.trim() },
  { id: 'response', header: 'RSVP', accessorFn: (g) => responseLabel[g.response], cell: ({ row }) => <Badge tone={responseTone[row.original.response]}>{responseLabel[row.original.response]}</Badge> },
  { id: 'size', header: 'Seats', accessorFn: partySize },
  { id: 'table', header: 'Table', accessorFn: (g) => tables.find((t) => t.id === g.tableId)?.name ?? '' },
  { accessorKey: 'invitedBy', header: 'Invited by' },
  { accessorKey: 'dietary', header: 'Dietary' },
  { id: 'invited', header: 'Invitation', accessorFn: (g) => (g.invited ? 'Sent' : 'Not sent') },
]

export function Guests() {
  const { data } = useStore()
  const [editing, setEditing] = useState<Guest>()
  const [filter, setFilter] = useState('all')
  const cols = useMemo(() => columns(data.tables), [data.tables])
  const rows = useMemo(() => data.guests.filter((g) => filter === 'all' || g.response === filter), [data.guests, filter])
  const count = headcount(data.guests)

  const fields: Field[] = [
    { name: 'firstNames', label: 'First name(s)' },
    { name: 'lastName', label: 'Last name' },
    { name: 'response', label: 'RSVP', options: Object.entries(responseLabel).map(([value, label]) => ({ value, label })) },
    { name: 'tableId', label: 'Table', options: [{ value: '', label: 'Not seated' }, ...data.tables.map((t) => ({ value: t.id, label: t.name }))] },
    { name: 'adults', label: 'Adults', type: 'number' },
    { name: 'children', label: 'Children', type: 'number' },
    { name: 'invitedBy', label: 'Invited by' },
    { name: 'email', label: 'Email' },
    { name: 'dietary', label: 'Dietary restrictions', wide: true },
    { name: 'saveTheDate', label: 'Save the date sent', type: 'checkbox' },
    { name: 'invited', label: 'Invitation sent', type: 'checkbox' },
    { name: 'thankYou', label: 'Thank-you sent', type: 'checkbox' },
    { name: 'notes', label: 'Notes', type: 'textarea' },
  ]

  return (
    <div className="space-y-3">
      <p className="text-sm text-stone-600">
        <strong>{count.confirmed}</strong> coming, <strong>{count.pending}</strong> waiting, <strong>{count.declined}</strong> declined.
      </p>
      <DataTable
        data={rows}
        columns={cols}
        onRowClick={setEditing}
        empty="No guests yet."
        search="Search guests"
        toolbar={
          <>
            <Select label="Filter by RSVP" className="w-36" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All RSVPs' }, ...Object.entries(responseLabel).map(([value, label]) => ({ value, label }))]} />
            <Button className="ml-auto" onClick={() => setEditing({ id: newId(), firstNames: '', lastName: '', email: '', invitedBy: '', response: 'pending', adults: 1, children: 0, dietary: '', tableId: '', saveTheDate: false, invited: false, thankYou: false, notes: '' })}>
              <Plus className="size-4" /> Add guest
            </Button>
          </>
        }
      />
      {editing && (
        <RecordDialog
          title={data.guests.some((g) => g.id === editing.id) ? 'Edit guest' : 'Add guest'}
          schema={guestSchema}
          fields={fields}
          record={editing}
          onSave={(g) => upsert('guests', g)}
          onDelete={data.guests.some((g) => g.id === editing.id) ? () => remove('guests', editing.id) : undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  )
}
