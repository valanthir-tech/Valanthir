import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  envDir: '../../',  // Load .env from monorepo root
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@lib': path.resolve(__dirname, './src/lib'),
      '@contexts': path.resolve(__dirname, './src/contexts'),
    },
  },
  server: {
    port: 3001,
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
            if (id.includes('recharts') || id.includes('d3')) {
              return 'vendor-charts'
            }
            // React Query
            if (id.includes('@tanstack')) {
              return 'vendor-query'
            }
          }
        },
      },
    },
  },
})
