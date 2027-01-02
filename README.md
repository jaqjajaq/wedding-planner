# Wedding planner (prototype)

React, TypeScript, Tailwind, Base UI, TanStack Table, React Hook Form + Zod, dnd kit, Dexie. Planner data stays in the browser; three Vercel functions handle payments.

    pnpm install
    pnpm dev            # local development (planner at /planner/)
    pnpm build          # type check and production build in dist/
    pnpm build:single   # one self-contained dist/index.html

Where things are: `src/model.ts` (data types and every total), `src/store.ts` (all storage, the place to add a backend), `src/pages/`.

The price in `src/price.ts` and the landing page text are placeholders.

## Live and preview

Vercel builds every push.

| Branch | Address |
| --- | --- |
| `main` | Live: https://mayaweddingplanner.vercel.app |
| `preview` | Preview: https://mayaweddingplanner-preview.vercel.app (needs a Vercel sign-in) |

Push new work to `preview`, check it there, then merge it into `main` to make it live. Planner data is kept per address, so testing on the preview never touches live data.

## Payments

Checkout (`#checkout`) sends the buyer to Ganap's payment page. When Ganap confirms payment, Resend emails an access link (`#access-...`). There is no database. Opening the link sets a cookie, and on Vercel `middleware.ts` sends the planner (`/planner/`) only to browsers with a valid one. Buyers can still share their link. `pnpm dev` and `pnpm preview` do not run the check, and the single-file demo unlocks after its pretend payment.

The public site and the planner are built separately, so the public files contain no planner code. Don't import planner code into `src/main.tsx`.

The functions are in `api/`, with shared code in `server/`. The single-file build has no server and only pretends to pay.

Full instructions are in [SETUP.md](SETUP.md).
