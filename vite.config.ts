import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        root: resolve(root, 'index.html'),
        uk: resolve(root, 'uk/index.html'),
        ru: resolve(root, 'ru/index.html'),
        en: resolve(root, 'en/index.html'),
      },
    },
  },
})
