/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Turns data saved by an earlier version into today's shape, before it is validated.
 * Payments used to sit on vendors (some only planned); now the ones actually made sit on the category.
 */
export function migrate(raw: unknown): unknown {
  const data = raw as any
  if (!Array.isArray(data?.sections) || data.sections.every((s: any) => s.payments)) return raw
  let { sections, tasks, vendors } = data

  // photography and videography each need their own primary vendor
  const at = sections.findIndex((s: any) => s.id === 'photo' && s.name === 'Photo and video')
  if (at >= 0 && !sections.some((s: any) => s.id === 'video')) {
    const photo = sections[at]
    const videoBudget = Math.round(photo.budget * 0.31)
    sections = sections.toSpliced(at, 1, { ...photo, name: 'Photography', budget: photo.budget - videoBudget }, { ...photo, id: 'video', name: 'Videography', icon: 'party', budget: videoBudget })
    tasks = tasks.map((t: any) => (t.id === 'videographer' ? { ...t, sectionId: 'video' } : t))
    vendors = vendors.map((v: any) => (v.id === 'n2' ? { ...v, sectionId: 'video', status: 'considering' } : v))
  }

  sections = sections.map((s: any) => ({
    ...s,
    payments: vendors
      .filter((v: any) => v.sectionId === s.id)
      .flatMap((v: any) => v.payments ?? [])
      .filter((p: any) => p.paid)
      .map((p: any) => ({ id: p.id, amount: p.amount, date: p.due })),
  }))

  // the fee is one number now: extra fees and hourly rates become a flat total
  const guests = (data.guests ?? []).filter((g: any) => g.response !== 'no').reduce((n: number, g: any) => n + g.adults + g.children, 0)
  const taken = new Set<string>()
  vendors = vendors.map((v: any) => {
    const flat = v.extra || v.pricing === 'per_unit'
    const units = v.pricing === 'per_guest' ? guests : v.pricing === 'per_unit' ? v.quantity : 1
    const chosen = v.status === 'chosen' && !taken.has(v.sectionId)
    if (chosen) taken.add(v.sectionId)
    return { ...v, chosen, pricing: flat ? 'flat' : v.pricing, price: flat ? v.price * units + (v.extra ?? 0) : v.price }
  })

  return { ...data, sections, tasks, vendors }
}
