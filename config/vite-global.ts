import { defineConfig } from 'vite'
import { ViteComConfig } from './vite-com'

export default defineConfig(() => {
  ViteComConfig.build = {
    lib: {
      entry: 'src/global.ts',
      name: 'dog',
      formats: ['umd'],
      fileName: () => `global.js`
    },
    outDir:'dist',
    emptyOutDir: false,
    copyPublicDir: false,
  }
  ViteComConfig.define = {
    APP_ENV: '"global"'
  }
  return ViteComConfig
})
