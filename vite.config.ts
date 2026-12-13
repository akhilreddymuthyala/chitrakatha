import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const srcPath = decodeURIComponent(
  new URL('./src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
);
const nodeEnv = (
  globalThis as { process?: { env?: Record<string, string | undefined> } }
).process?.env;
const envPort = nodeEnv?.PORT;
const previewPort = envPort ? Number(envPort) : 4173;
const siteUrl = (nodeEnv?.SITE_URL || nodeEnv?.VITE_SITE_URL || '').trim().replace(/\/+$/, '');

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __SITE_URL__: JSON.stringify(siteUrl),
  },
  resolve: {
    alias: {
      '@': srcPath,
    },
  },
  preview: {
    host: '0.0.0.0',
    port: Number.isFinite(previewPort) ? previewPort : 4173,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['motion'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
