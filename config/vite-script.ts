import { defineConfig } from 'vite'
import { ViteComConfig } from './vite-com'

export default defineConfig(() => {
  ViteComConfig.build = {
    lib: {
      entry: 'src/us/script.ts',
      formats: ['es'],
      fileName: () => `script.js`
    },
    outDir:'dist',
    emptyOutDir: false,
    copyPublicDir: false,
  }
  ViteComConfig.define = {
    APP_ENV: '"content"'
  }
  return ViteComConfig
})
