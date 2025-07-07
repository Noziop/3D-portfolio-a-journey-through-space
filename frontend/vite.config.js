import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    allowedHosts: ['www.fassih.fr'],
    host: '0.0.0.0', // Permet d'accéder au serveur depuis d'autres appareils sur le réseau local
    port: 5173, // Port par défaut de Vite
    strictPort: true, // Échoue si le port est déjà utilisé
    hmr: {
      protocol: 'wss', // Utilise WebSocket pour le rechargement à chaud
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // Alias pour l'architecture DDD
      '@domains': fileURLToPath(new URL('./src/domains', import.meta.url)),
      '@config': fileURLToPath(new URL('./src/domains/config', import.meta.url)),
      '@core': fileURLToPath(new URL('./src/domains/core', import.meta.url)),
      '@universe': fileURLToPath(new URL('./src/domains/universe', import.meta.url)),
      '@planets': fileURLToPath(new URL('./src/domains/planets', import.meta.url)),
      '@spaceship': fileURLToPath(new URL('./src/domains/spaceship', import.meta.url)),
      '@rendering': fileURLToPath(new URL('./src/domains/rendering', import.meta.url)),
      '@navigation': fileURLToPath(new URL('./src/domains/navigation', import.meta.url)),
      '@physics': fileURLToPath(new URL('./src/domains/physics', import.meta.url)),
      '@ui': fileURLToPath(new URL('./src/domains/ui', import.meta.url)),
      '@assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
      '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
      '@plugins': fileURLToPath(new URL('./src/plugins', import.meta.url)),
      '@services': fileURLToPath(new URL('./src/services', import.meta.url)),
      '@utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
    }
  }
})
