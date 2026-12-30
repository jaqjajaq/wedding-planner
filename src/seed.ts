import { blankTask, blankVendor, type Data, type Guest, type Payment, type Section, type Task, type Vendor } from './model'

const paid = (id: string, amount: number, date: string): Payment => ({ id, amount, date })
const sampleSpend: Record<string, Payment[]> = {
  venue: [paid('p1', 50000, '2026-11-20')],
  cake: [paid('p4', 8000, '2026-12-10')],
  photo: [paid('p5', 10000, '2026-12-01')],
}

const section = (id: string, name: string, icon: string, color: string, budget: number, hasVendors = true): Section =>
  ({ id, name, icon, color, budget, hasVendors, payments: sampleSpend[id] ?? [] })

const sampleSections = (): Section[] => [
  section('general', 'General planning', 'heart', 'emerald', 0, false),
  section('venue', 'Venue', 'pin', 'indigo', 115000),
  section('catering', 'Catering', 'utensils', 'orange', 150000),
  section('cake', 'Cake', 'cake', 'pink', 10000),
  section('flowers', 'Flowers', 'flower', 'emerald', 15000),
  section('photo', 'Photography', 'camera', 'sky', 40000),
  section('video', 'Videography', 'party', 'indigo', 18000),
  section('attire', 'Attire and rings', 'shirt', 'violet', 43000),
  section('beauty', 'Hair and makeup', 'sparkles', 'rose', 12000),
  section('music', 'Entertainment', 'music', 'teal', 25000),
  section('stationery', 'Invitations and print', 'mail', 'amber', 8000),
  section('gifts', 'Favors and gifts', 'gift', 'rose', 8000),
  section('transport', 'Transport and stay', 'car', 'sky', 24000),
  section('other', 'Other services', 'tag', 'stone', 20000),
]

const task = (sectionId: string, id: string, title: string, patch: Partial<Task> = {}) => blankTask(sectionId, { id, title, ...patch })
const vendor = (sectionId: string, id: string, name: string, price: number, patch: Partial<Vendor> = {}) => blankVendor(sectionId, { id, name, price, ...patch })
const checks = (...items: [string, boolean][]) => items.map(([text, done], i) => ({ id: `c${i}`, text, done }))

const sampleTasks = (): Task[] => [
  task('general', 'date', 'Set wedding date', { type: 'setting', setting: 'date', status: 'done' }),
  task('general', 'money', 'Set wedding budget', { type: 'setting', setting: 'budget', status: 'done' }),
  task('general', 'theme', 'Choose a theme and colors', { due: '2027-01-07', checklist: checks(['Collect reference photos', true], ['Pick two main colors', false]) }),
  task('general', 'license', 'Apply for a marriage license', { checklist: checks(['Birth certificates', false], ['Certificate of no marriage', false], ['Pre-marriage seminar', false]) }),
  task('general', 'list', 'Draft the guest list', { type: 'guests', status: 'done' }),
  task('general', 'rsvp', 'Follow up on RSVPs', { type: 'guests' }),
  task('general', 'seating', 'Plan the seating chart', { type: 'guests', page: 'seating' }),
  task('general', 'timeline', "Finalize the day's timeline", { type: 'schedule' }),
  task('venue', 'church', 'Book the ceremony venue'),
  task('venue', 'reception', 'Book the reception venue', { status: 'done' }),
  task('venue', 'visit', 'Do a site visit for the floor plan'),
  task('catering', 'caterer', 'Book a caterer', { status: 'doing', due: '2027-01-21' }),
  task('catering', 'tasting', 'Schedule a food tasting'),
  task('catering', 'menu', 'Finalize the menu'),
  task('cake', 'order', 'Order the wedding cake', { status: 'done' }),
  task('cake', 'flavor', 'Confirm the flavor and design'),
  task('flowers', 'florist', 'Book a florist'),
  task('flowers', 'bouquet', 'Choose bouquet and table flowers'),
  task('photo', 'photographer', 'Book a photographer', { status: 'doing' }),
  task('video', 'videographer', 'Book a videographer'),
  task('photo', 'prenup', 'Plan the engagement shoot'),
  task('attire', 'gown', 'Buy or rent the wedding gown'),
  task('attire', 'suit', 'Get the suit or barong'),
  task('attire', 'rings', 'Order the wedding rings'),
  task('attire', 'fitting', 'Schedule dress fittings'),
  task('beauty', 'hmu', 'Book a hair and makeup artist'),
  task('beauty', 'trial', 'Do a hair and makeup trial'),
  task('music', 'host', 'Book a host'),
  task('music', 'band', 'Book a band or DJ'),
  task('music', 'songs', 'Pick ceremony and reception songs', { checklist: checks(['Processional', false], ['First dance', false], ['Parent dances', false]) }),
  task('stationery', 'invites', 'Order invitations'),
  task('stationery', 'std', 'Send save-the-dates', { type: 'guests', status: 'doing' }),
  task('stationery', 'send', 'Send invitations', { type: 'guests' }),
  task('stationery', 'thanks', 'Send thank-you notes', { type: 'guests' }),
  task('gifts', 'favors', 'Order guest favors'),
  task('gifts', 'sponsors', 'Choose gifts for sponsors and attendants'),
  task('transport', 'car', 'Book the bridal car'),
  task('transport', 'shuttle', 'Arrange guest transport'),
  task('transport', 'hotel', 'Reserve hotel rooms'),
  task('other', 'coordinator', 'Hire a wedding coordinator'),
]

const sampleVendors = (): Vendor[] => [
  vendor('venue', 'r1', 'The Garden Pavilion', 95000, { chosen: true }),
  vendor('venue', 'r2', 'Harbor Hall', 100000),
  vendor('catering', 'f1', 'Olive & Thyme Catering', 950, { pricing: 'per_guest' }),
  vendor('catering', 'f2', 'Table Nine Kitchen', 850, { pricing: 'per_guest' }),
  vendor('cake', 'k1', 'Sweet Layers', 8000, { chosen: true }),
  vendor('flowers', 'w1', 'Petal Studio', 14000),
  vendor('photo', 'n1', 'Northlight Photography', 36000, { chosen: true }),
  vendor('video', 'n2', 'Reel Story Films', 18000),
  vendor('beauty', 'h1', 'Glow Hair & Makeup', 11000),
]

// name, last name, RSVP, adults, children, table
const parties: [string, string, Guest['response'], number, number, string][] = [
  ['Maria and Jose', 'Santos', 'yes', 2, 3, 't1'], ['Priya', 'Nair', 'yes', 2, 0, 'head'], ['Ben and Carla', 'Reyes', 'yes', 2, 2, 't1'],
  ['Tom', 'Becker', 'pending', 1, 0, ''], ['Aiko', 'Tanaka', 'yes', 2, 0, ''], ['Liam and Noor', 'Haddad', 'pending', 2, 0, ''],
  ['Grace', 'Okafor', 'no', 1, 0, ''], ['Daniel', 'Cruz', 'yes', 1, 0, 't2'], ['Elena and Marco', 'Rossi', 'pending', 2, 1, ''],
  ['Ramon and Liza', 'Dela Cruz', 'yes', 2, 4, 't2'], ['Teresa', 'Villanueva', 'yes', 4, 1, 't3'], ['Paolo and Mia', 'Garcia', 'yes', 2, 2, ''],
  ['Andrea', 'Lim', 'pending', 3, 0, ''], ['Miguel', 'Torres', 'yes', 5, 2, ''], ['Sofia', 'Mendoza', 'pending', 4, 2, ''],
  ['Carlo and Joy', 'Ramos', 'yes', 2, 3, ''], ['Bea', 'Aquino', 'pending', 6, 0, ''], ['Nathan', 'Sy', 'yes', 4, 0, ''],
]

export const sampleData = (): Data => ({
  version: 3,
  wedding: { names: 'Alex & Jamie', date: '2027-12-18', budget: 500000, currency: 'PHP' },
  sections: sampleSections(),
  tasks: sampleTasks(),
  vendors: sampleVendors(),
  tables: [{ id: 'head', name: 'Head table', seats: 10 }, ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `t${n}`, name: `Table ${n}`, seats: 10 }))],
  guests: parties.map(([firstNames, lastName, response, adults, children, tableId], i) => ({
    id: `g${i}`, firstNames, lastName, response, adults, children, tableId, email: '', invitedBy: i % 2 ? 'Jamie' : 'Alex',
    dietary: firstNames === 'Priya' ? 'Vegetarian' : firstNames === 'Daniel' ? 'Peanut allergy' : '',
    saveTheDate: i < 14, invited: i < 10, thankYou: false, notes: '',
  })),
  schedule: [
    ['08:00', 'Hair and makeup'], ['13:00', 'Photos with family'], ['15:00', 'Ceremony'], ['16:00', 'Cocktails'],
    ['17:30', 'Reception and dinner'], ['19:30', 'First dance'], ['21:00', 'Send-off'],
  ].map(([time, item], i) => ({ id: `s${i}`, time, item, notes: '' })),
})

/** The same sections and tasks, with nothing filled in. */
export const blankData = (): Data => ({
  version: 3,
  wedding: { names: 'Our wedding', date: '', budget: 0, currency: 'PHP' },
  sections: sampleSections().map((s) => ({ ...s, budget: 0, payments: [] })),
  tasks: sampleTasks().map((t) => ({ ...t, status: 'todo', due: '', checklist: t.checklist.map((c) => ({ ...c, done: false })) })),
  vendors: [],
  tables: [{ id: 'head', name: 'Head table', seats: 10 }],
  guests: [],
  schedule: [],
})
