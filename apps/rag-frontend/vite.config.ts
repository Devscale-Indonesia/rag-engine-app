import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

const config = defineConfig({
  envDir: projectRoot,
  resolve: { tsconfigPaths: true },
  server: {
    proxy: {
      '/api': 'http://localhost:8010',
    },
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
