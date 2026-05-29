import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// On GitHub Pages this app is served from
// https://<user>.github.io/lvr-arb-capture-dashboard/, so assets must
// resolve relative to that subpath.
const REPO_BASE = '/lvr-arb-capture-dashboard/'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? REPO_BASE : '/',
  server: { port: 3000 },
}))
