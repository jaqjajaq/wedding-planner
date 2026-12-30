import { useState, type ComponentProps } from 'react'
import { cn, inputClass } from './ui'

/** Saves when you leave the field or press Enter. */
export function LiveInput({ value, onCommit, className, ...props }: Omit<ComponentProps<'input'>, 'value' | 'onChange'> & { value: string | number; onCommit: (text: string) => void }) {
  return (
    <input
      {...props}
      key={value}
      defaultValue={value}
      onBlur={(e) => e.target.value !== String(value) && onCommit(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className={cn(inputClass, className)}
    />
  )
}
export const toAmount = (text: string) => Math.max(0, Number(text) || 0)

/** Saves as you type, so closing the pop-up never loses an edit. A required field keeps its last value while empty. */
export function Text({ value, onSave, required, className, ...props }: Omit<ComponentProps<'input'>, 'value' | 'onChange'> & { value: string; onSave: (v: string) => void; required?: boolean }) {
  const [draft, setDraft] = useState(value)
  return (
    <input
      {...props}
      value={draft}
      onChange={(e) => { setDraft(e.target.value); if (!required || e.target.value.trim()) onSave(e.target.value) }}
      onBlur={() => required && !draft.trim() && setDraft(value)}
      className={cn(inputClass, 'font-normal', className)}
    />
  )
}

export function Amount({ value, onSave, ...props }: Omit<ComponentProps<'input'>, 'value' | 'onChange'> & { value: number; onSave: (v: number) => void }) {
  const [draft, setDraft] = useState(value ? String(value) : '')
  return (
    <input
      {...props}
      type="number"
      min={0}
      placeholder="0"
      value={draft}
      onChange={(e) => { setDraft(e.target.value); onSave(toAmount(e.target.value)) }}
      className={cn(inputClass, 'font-normal', props.className)}
    />
  )
}

