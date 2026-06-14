import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['assets/logo.png'],
      manifest: {
        name: 'Create_AI_API',
        short_name: 'Create_AI_API',
        description: 'Generate API keys powered by the Create_AI chatbot',
        theme_color: '#c2532f',
        background_color: '#f6efe4',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/assets/logo.png',
            sizes: '1024x1024',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  server: {
    port: 5174,
  },
})
