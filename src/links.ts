// The site and the planner are separate pages, so the planner can be kept from people who haven't paid.
// The single-file demo is one page, where both are hash routes.
const single = import.meta.env.MODE === 'single'

export const PLANNER = single ? '#planner' : '/planner/'
export const HOME = single ? '#home' : '/'
