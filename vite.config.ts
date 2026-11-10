/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Op GitHub Pages draait de app onder /<reponaam>/ — de workflow zet BASE_PATH.
const base = process.env.BASE_PATH ?? '/'
// ARTIFACT=1: versie voor een claude.ai-artifact, waar service workers niet bestaan
const metPwa = !process.env.ARTIFACT

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    metPwa &&
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
      manifest: {
        name: 'Duel – drankspel',
        short_name: 'Duel',
        description: 'Duelleer, gok en drink. Een drankspel voor op één gsm.',
        lang: 'nl',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0b0712',
        theme_color: '#0b0712',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webp}'],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
