import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    // PWA: instalável no computador e no celular (RNF01).
    VitePWA({
      // 'prompt': a versão nova espera a pessoa tocar em "Atualizar" (components/layout/AvisosApp.jsx).
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'APP FONO — Clínica-Escola de Fonoaudiologia UNIVALE',
        short_name: 'APP FONO',
        description: 'Agenda, prontuário e documentos clínicos da Clínica-Escola de Fonoaudiologia.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#0d7680',
        background_color: '#f6f8fa',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Guarda só a "casca" do app (HTML, JS, CSS, ícones). Dados da API NUNCA ficam em cache (LGPD).
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: {
    port: 5173,
    // Os esquemas das anamneses ficam em ../formularios (compartilhados com o backend).
    fs: { allow: ['..'] },
    // Em desenvolvimento, /api vai para o backend: sem CORS.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
