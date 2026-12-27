import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { globals: false, include: ['src/**/*.spec.{ts,tsx}'] },
})
