import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages: username.github.io 仓库部署在根路径
  base: '/',
  plugins: [react()],
})
