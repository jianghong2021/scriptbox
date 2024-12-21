import { defineConfig } from 'vite'
import { ViteComConfig } from './vite-com'

export default defineConfig(() => {
  ViteComConfig.build = {
    lib: {
      entry: 'src/us/gm.ts',
      name: 'GM',
      formats: ['umd'],
      fileName: () => `gm.js`
    },
    outDir:'dist/scripts',
    emptyOutDir: false,
    copyPublicDir: false,
  }
  ViteComConfig.define = {
    APP_ENV: '"GM"'
  }
  return ViteComConfig
})
