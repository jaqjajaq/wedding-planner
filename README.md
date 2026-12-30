# Wedding planner (prototype)

Frontend only: React, TypeScript, Tailwind, Base UI, TanStack Table, React Hook Form + Zod, dnd kit, Dexie.

    npm install
    npm run dev            # local development
    npm run build          # type check and production build in dist/
    npm run build:single   # one self-contained dist/index.html

Where things are: `src/model.ts` (data types and every total), `src/store.ts` (all storage, the place to add a backend), `src/pages/`.

Data is saved in the browser. Each section is a vendor category with tasks and vendors; see `src/components/Sections.tsx`, `TaskDetails.tsx` and `src/pages/VendorPage.tsx`.
