import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set base to '/streamctrl/' when deploying to ashishvyas.com/streamctrl
// Use '/' for standalone Vercel deployment
export default defineConfig({
  plugins: [react()],
  base: '/',
})
