import { defineConfig, loadEnv, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fortuneHandler } from './server/fortune.ts'

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  function register(server: ViteDevServer | PreviewServer) {
    server.middlewares.use('/api/fortune', fortuneHandler(env))
  }
  return {
    // Never expose VITE_API_KEY to the client, including in production builds.
    envPrefix: 'PUBLIC_',
    define: { __HAS_AI__: JSON.stringify(Boolean(env.VITE_API_KEY?.trim())) },
    plugins: [react(), tailwindcss(), {
      name: 'fortune-api', configureServer: register, configurePreviewServer: register,
    }],
  }
})
