import { defineConfig } from 'vite'
import { ViteComConfig } from './vite-com'

export default defineConfig(() => {
  ViteComConfig.build = {
    lib: {
      entry: 'src/us/editor-sb.ts',
      formats: ['es'],
      fileName: () => `editor-sb.js`
    },
    outDir:'dist',
    emptyOutDir: false,
    copyPublicDir: false,
  }
  ViteComConfig.define = {
    APP_ENV: '"editor-sb"'
  }
  return ViteComConfig
})
