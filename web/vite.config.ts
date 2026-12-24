import { svelte } from '@sveltejs/vite-plugin-svelte'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    svelte(),
    VitePWA({
      registerType: 'prompt',
      useCredentials: true, // manifest cần cookie khi đi qua ngrok
      manifest: {
        name: 'Tiệm tạp hoá', short_name: 'Tạp hoá', lang: 'vi', display: 'standalone', orientation: 'portrait', start_url: '/', id: '/',
        theme_color: '#15803d', background_color: '#f8faf8',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,wasm}'],
        maximumFileSizeToCacheInBytes: 4e6,
        navigateFallbackDenylist: [/^\/api\//, /^\/_/]
      }
    })
  ],
  server: { proxy: { '/api': 'http://127.0.0.1:8090' } },
  build: { target: 'es2022' }
})
