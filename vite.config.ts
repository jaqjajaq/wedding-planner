import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const singleEntry: Plugin = {
  name: 'single-entry',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('/src/main.tsx', '/src/single.tsx') },
}

// `pnpm build` runs twice: the public site, then `--mode planner`. Building them apart means they share
// no files, and everything of the planner's is under dist/planner/, which middleware.ts protects.
// `--mode single` inlines everything into one index.html for easy sharing.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'single' ? [singleEntry, viteSingleFile()] : [])],
  build: mode === 'planner'
    ? { assetsDir: 'planner/assets', emptyOutDir: false, rolldownOptions: { input: 'planner/index.html' } }
    : undefined,
}))
