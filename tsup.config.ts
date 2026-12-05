/**
 * @author Nich
 * @website x.com/nichxbt
 * @github github.com/Sperax
 * @license MIT
 */
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    lib: 'src/lib.ts',
    index: 'src/index.ts'
  },
  format: ['cjs'],
  sourcemap: true,
  outDir: 'build',
  clean: true,
  splitting: false,
  treeshake: true,
  external: [
    '@modelcontextprotocol/sdk',
    'viem',
    'zod',
    'express',
    'cors',
    'dotenv'
  ],
  esbuildOptions(options) {
    options.alias = {
      '@': './src'
    }
  }
})
