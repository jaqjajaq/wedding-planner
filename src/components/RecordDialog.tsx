import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type FieldValues } from 'react-hook-form'
import type { z } from 'zod'
import { COLORS, ICONS } from './category'
import { Button, Checkbox, cn, Confirm, inputClass, Modal, Select, type Option } from './ui'

export type Field = {
  name: string
  label: string
  type?: 'text' | 'number' | 'date' | 'checkbox' | 'textarea' | 'time' | 'icon' | 'color'
  options?: Option[]
  wide?: boolean
}

type Props<T extends FieldValues> = {
  title: string
  schema: z.ZodType<T, T>
  fields: Field[]
  record: T
  onSave: (record: T) => void
  onDelete?: () => void
  onClose: () => void
}

/** One add/edit form for every record type: fields are data, validation is the Zod schema. */
export function RecordDialog<T extends FieldValues>({ title, schema, fields, record, onSave, onDelete, onClose }: Props<T>) {
  const form = useForm<FieldValues>({ resolver: zodResolver(schema as z.ZodType<FieldValues, FieldValues>), defaultValues: record })
  const { register, control, formState: { errors } } = form

  return (
    <Modal open onClose={onClose} title={title}>
      <form onSubmit={form.handleSubmit((values) => { onSave(values as T); onClose() })} noValidate className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fields.map((f) => f.type === 'icon' || f.type === 'color' ? (
          <Controller key={f.name} control={control} name={f.name} render={({ field }) => (
            <div className="text-sm font-medium text-stone-700 sm:col-span-2">
              <p className="mb-1">{f.label}</p>
              <RadioGroup aria-label={f.label} value={field.value} onValueChange={field.onChange} className="flex flex-wrap gap-2">
                {Object.entries(f.type === 'icon' ? ICONS : COLORS).map(([key, option]) => (
                  <Radio.Root key={key} value={key} aria-label={key} className={cn('flex size-9 cursor-pointer items-center justify-center rounded-lg ring-offset-2 outline-offset-2 data-checked:ring-2 data-checked:ring-stone-900', f.type === 'icon' ? 'border border-stone-300' : (option as typeof COLORS[string]).solid)}>
                    {f.type === 'icon' && (() => { const Icon = option as typeof ICONS[string]; return <Icon className="size-4" /> })()}
                  </Radio.Root>
                ))}
              </RadioGroup>
            </div>
          )} />
        ) : (
          <label key={f.name} className={cn('flex flex-col gap-1 text-sm font-medium text-stone-700', (f.wide || f.type === 'textarea') && 'sm:col-span-2', f.type === 'checkbox' && 'flex-row items-center gap-2')}>
            {f.type === 'checkbox' ? (
              <Controller control={control} name={f.name} render={({ field }) => <Checkbox checked={field.value} onCheckedChange={field.onChange} />} />
            ) : null}
            {f.label}
            {f.options ? (
              <Controller control={control} name={f.name} render={({ field }) => <Select label={f.label} value={field.value} onChange={field.onChange} options={f.options!} />} />
            ) : f.type === 'textarea' ? (
              <textarea {...register(f.name)} rows={2} className={cn(inputClass, 'h-auto py-2 font-normal')} />
            ) : f.type === 'number' ? (
              <input type="number" min={0} step="any" {...register(f.name, { setValueAs: (v) => (v === '' ? 0 : Number(v)) })} className={cn(inputClass, 'font-normal')} />
            ) : f.type !== 'checkbox' ? (
              <input type={f.type ?? 'text'} {...register(f.name)} className={cn(inputClass, 'font-normal')} />
            ) : null}
            {errors[f.name] && <span className="text-xs text-red-700">{String(errors[f.name]?.message)}</span>}
          </label>
        ))}
        <div className="mt-2 flex items-center gap-2 sm:col-span-2">
          {onDelete && (
            <Confirm
              trigger={<Button variant="ghost" className="text-red-700">Delete</Button>}
              title="Delete this entry?"
              message="This cannot be undone."
              action="Delete"
              onConfirm={() => { onDelete(); onClose() }}
            />
          )}
          <Button variant="secondary" className="ml-auto" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  )
}
