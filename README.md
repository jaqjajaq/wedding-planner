# Wedding planner (prototype)

React, TypeScript, Tailwind, Base UI, TanStack Table, React Hook Form + Zod, dnd kit, Dexie. Planner data stays in the browser; three Vercel functions handle payments.

    pnpm install
    pnpm dev            # local development
    pnpm build          # type check and production build in dist/
    pnpm build:single   # one self-contained dist/index.html

Where things are: `src/model.ts` (data types and every total), `src/store.ts` (all storage, the place to add a backend), `src/pages/`.

The price in `src/price.ts` and the landing page text are placeholders.

## Payments

Checkout (`#checkout`) sends the buyer to Ganap's payment page. When Ganap confirms payment, Resend emails an access link (`#access-...`). There is no database. The planner is locked until the access link has been opened in that browser (`src/access.ts`); this is a browser-side lock, not real protection. `pnpm dev` is always unlocked, and the single-file demo unlocks after its pretend payment.

The functions are in `api/`, with shared code in `server/`. The single-file build has no server and only pretends to pay.

Full instructions are in [SETUP.md](SETUP.md).
