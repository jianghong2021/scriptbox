import { defineConfig } from 'vite'
import { ViteComConfig } from './vite-com'

export default defineConfig(() => {
  ViteComConfig.build = {
    lib: {
      entry: 'src/us/runtime.ts',
      name: 'Dog',
      formats: ['umd'],
      fileName: () => `runtime.js`
    },
    outDir:'dist/scripts',
    emptyOutDir: false,
    copyPublicDir: false,
  }
  ViteComConfig.define = {
    APP_ENV: '"DOG"'
  }
  return ViteComConfig
})
