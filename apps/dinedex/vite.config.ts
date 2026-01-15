import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  base: '/',  // Use root path when deployed on dinedex.valanthir.com
  plugins: [react()],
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
      '@ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@utils': path.resolve(__dirname, '../../packages/utils/src'),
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
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Manual chunks for better caching
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // React core - rarely changes
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('scheduler')) {
              return 'vendor-react'
            }
            // Supabase - separate chunk
            if (id.includes('@supabase')) {
              return 'vendor-supabase'
            }
            // Charts - lazy load these
            if (id.includes('recharts') || id.includes('apexcharts') || id.includes('d3')) {
              return 'vendor-charts'
            }
            // Radix UI components
            if (id.includes('@radix-ui')) {
              return 'vendor-radix'
            }
            // React Query
            if (id.includes('@tanstack')) {
              return 'vendor-query'
            }
            // Framer Motion - animations
            if (id.includes('framer-motion')) {
              return 'vendor-motion'
            }
          }
        },
      },
    },
  },
})
