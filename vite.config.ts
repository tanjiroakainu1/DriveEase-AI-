import type { ClientRequest } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

type DevProxy = {
  on(event: 'proxyReq', listener: (proxyReq: ClientRequest) => void): void
}

const openRouterProxy = (env: Record<string, string>) => ({
  '/openrouter-api': {
    target: 'https://openrouter.ai',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/openrouter-api/, '/api'),
    configure: (proxy: unknown) => {
      ;(proxy as DevProxy).on('proxyReq', (proxyReq: ClientRequest) => {
        const key = env.OPENROUTER_API_KEY?.trim()
        if (key) {
          proxyReq.setHeader('Authorization', `Bearer ${key}`)
        }
        proxyReq.setHeader('HTTP-Referer', env.VITE_APP_URL || 'http://localhost:5173')
        proxyReq.setHeader('X-Title', 'DriveEase')
      })
    },
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxy = openRouterProxy(env)

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
