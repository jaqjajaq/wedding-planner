import { useState } from 'react'
import { CURRENCIES, dataSchema, weddingSchema } from '../model'
import { migrate } from '../migrate'
import { blankData, sampleData } from '../seed'
import { update, useStore } from '../store'
import { RecordDialog } from './RecordDialog'
import { Button, cn, Confirm, inputClass, Modal } from './ui'

export function WeddingDialog({ onClose }: { onClose: () => void }) {
  const { data } = useStore()
  return (
    <RecordDialog
      title="Wedding details"
      schema={weddingSchema}
      fields={[
        { name: 'names', label: 'Names', wide: true },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'currency', label: 'Currency', options: CURRENCIES.map((c) => ({ value: c, label: c })) },
        { name: 'budget', label: 'Total budget', type: 'number' },
      ]}
      record={data.wedding}
      onSave={(wedding) => update((d) => ({ ...d, wedding }))}
      onClose={onClose}
    />
  )
}

/** Backup is copy and paste because some hosts block file downloads. */
export function DataDialog({ onClose }: { onClose: () => void }) {
  const { data } = useStore()
  const [paste, setPaste] = useState('')
  const [message, setMessage] = useState('')

  const restore = () => {
    try {
      const restored = dataSchema.safeParse(migrate(JSON.parse(paste)))
      if (!restored.success) throw restored.error
      update(() => restored.data)
      setMessage('Backup restored.')
      setPaste('')
    } catch {
      setMessage('That is not a valid backup, so nothing changed.')
    }
  }

  return (
    <Modal open onClose={onClose} title="Your data">
      <div className="space-y-4 text-sm">
        <p className="text-stone-600">Everything is saved in this browser only. Clearing browser data removes it.</p>
        <Button
          variant="secondary"
          onClick={() => navigator.clipboard.writeText(JSON.stringify(data)).then(
            () => setMessage('Backup copied. Paste it into a file to keep it.'),
            () => { setPaste(JSON.stringify(data)); setMessage('Copying is blocked here. Select the text below and copy it.') },
          )}
        >
          Copy backup
        </Button>
        <label className="block font-medium">
          Restore from a backup
          <textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={3} placeholder="Paste backup text" className={cn(inputClass, 'mt-1 h-auto py-2 font-mono text-xs')} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Confirm trigger={<Button variant="secondary" disabled={!paste.trim()}>Restore</Button>} title="Replace your data?" message="Everything here is replaced by the backup." action="Restore" onConfirm={restore} />
          <Confirm trigger={<Button variant="ghost">Load sample data</Button>} title="Load sample data?" message="Everything here is replaced by the sample wedding." action="Load sample" onConfirm={() => { update(sampleData); setMessage('Sample data loaded.') }} />
          <Confirm trigger={<Button variant="ghost" className="text-red-700">Start blank</Button>} title="Start blank?" message="Guests, vendors, payments and dates are removed. Categories and tasks stay." action="Start blank" onConfirm={() => { update(blankData); setMessage('Cleared.') }} />
        </div>
        <p role="status" className="font-medium text-emerald-800">{message}</p>
      </div>
    </Modal>
  )
}
