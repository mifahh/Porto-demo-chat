import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  base: command === 'serve' ? '/' : '/Porto-demo-chat/',
  plugins: [
    vue({
      template: {
        compilerOptions: {
          // sakuga-* elements are sakuga-vfx custom elements; Vue must not try to resolve
          // them as components or compile their shadow DOM.
          isCustomElement: (tag) => tag.startsWith('sakuga-'),
        },
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
}))
