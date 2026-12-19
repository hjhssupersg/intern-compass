/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 仅本地 dev 使用：代理到已部署站点的 Function，改写 Origin/Referer/User-Agent 以通过网关校验；不进入 build 产物
const FUNCTION_ORIGIN = 'https://intern-compass-aqhthz2hyy7.qoder.zone'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/functions': {
        target: FUNCTION_ORIGIN,
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('origin', FUNCTION_ORIGIN)
            proxyReq.setHeader('referer', `${FUNCTION_ORIGIN}/`)
            proxyReq.setHeader(
              'user-agent',
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            )
          })
        },
      },
    },
  },
  test: {
    environment: 'node',
  },
})