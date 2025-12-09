import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom', // <--- IMPORTANTE
    globals: true          // <--- opcional pero recomendado
  },
})
