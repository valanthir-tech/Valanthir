import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  base: '/',  // Use root path when deployed on dinedex.valanthir.com
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon.svg', 'DineDex.svg', 'offline.html', 'robots.txt'], // standard assets
      manifest: {
        name: 'DineDex',
        short_name: 'DineDex',
        description: 'Transform your business with intelligent solutions.',
        theme_color: '#f9fafb',
        background_color: '#f9fafb',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: '/icons/favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/icon-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/icon-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/icon-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'maskable'
          },
          {
            src: '/icon-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  envDir: '../../',  // Load .env from monorepo root
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@lib': path.resolve(__dirname, './src/lib'),
      '@types': path.resolve(__dirname, './src/types'),
      '@contexts': path.resolve(__dirname, './src/contexts'),
      '@ui': path.resolve(__dirname, './src/components/ui'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@valanthir/utils': path.resolve(__dirname, './src/utils'),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false, // Disable for production (faster builds, smaller files)
    minify: 'esbuild',
    target: 'es2020',
    chunkSizeWarningLimit: 1000,
    // Reduce memory usage during build
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        // Manual chunks for better caching and smaller main bundle
        manualChunks: {
          // React core
          'vendor-react': ['react', 'react-dom', 'react-router-dom', 'scheduler'],
          // Supabase
          'vendor-supabase': ['@supabase/supabase-js'],
          // Charts - heavy libraries
          'vendor-charts': ['recharts', 'apexcharts', 'react-apexcharts'],
          // Radix UI components
          'vendor-radix': [
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-popover',
            '@radix-ui/react-select',
            '@radix-ui/react-tabs',
            '@radix-ui/react-toast',
            '@radix-ui/react-tooltip',
          ],
          // React Query
          'vendor-query': ['@tanstack/react-query', '@tanstack/react-table'],
          // Framer Motion - animations
          'vendor-motion': ['framer-motion'],
          // Forms
          'vendor-forms': ['react-hook-form', '@hookform/resolvers', 'zod'],
          // Utilities
          'vendor-utils': ['date-fns', 'clsx', 'tailwind-merge', 'class-variance-authority'],
        },
      },
    },
  },
})
