import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import os from 'os'

// Obtener IPs de red
function getNetworkIPs() {
  const interfaces = os.networkInterfaces()
  const ips = []
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address)
      }
    }
  }
  return ips
}

const networkIPs = getNetworkIPs()
const primaryIP = networkIPs[0] || 'localhost'

export default defineConfig({
  plugins: [
    react(),
    // Opcional: analizador de bundle
    visualizer({
      filename: './dist/stats.html',
      open: false,
      gzipSize: true,
      brotliSize: true
    })
  ],

  // 🔥 CONFIGURACIÓN DEL SERVER PARA DESARROLLO
  server: {
    host: '0.0.0.0', // Permite acceso desde red
    port: 5173,
    strictPort: true,
    
    // Headers básicos para desarrollo
    headers: {
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    },
    
    cors: true,
    open: false,
    
    // Permitir servir archivos estáticos
    fs: {
      strict: false,
      allow: ['..', '.', '/public']
    },
    
    // Mostrar IPs al iniciar
    configureServer(server) {
      const basePrintUrls = server.printUrls
      server.printUrls = () => {
        basePrintUrls()
        console.log('\n📡 ACCESO DESDE RED LOCAL:')
        networkIPs.forEach((ip, index) => {
          console.log(`   http://${ip}:${server.config.server.port}`)
        })
        console.log('\n🔗 Archivos estáticos:')
        networkIPs.forEach((ip, index) => {
          console.log(`   http://${ip}:${server.config.server.port}/centipede.html`)
          console.log(`   http://${ip}:${server.config.server.port}/script.js`)
        })
        console.log('')
      }
    }
  },

  // 🔥 Configuración de preview (para probar build)
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true,
    
    headers: {
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin'
    },
    
    open: false,
    
    // Mostrar IPs al iniciar preview
    configurePreviewServer(server) {
      const basePrintUrls = server.printUrls
      server.printUrls = () => {
        basePrintUrls()
        console.log('\n📡 PREVIEW - ACCESO DESDE RED LOCAL:')
        networkIPs.forEach((ip, index) => {
          console.log(`   http://${ip}:${server.config.preview.port}`)
        })
        console.log('')
      }
    }
  },

  // 🔥 Optimizaciones específicas para producción
  optimizeDeps: {
    include: ['recharts', 'react', 'react-dom', 'react-router-dom', 'axios'],
    exclude: [],
    force: true
  },

  build: {
    // 🔥 Sourcemaps solo para debugging
    sourcemap: 'hidden',
    
    target: "es2020",
    minify: "terser",
    cssMinify: true,
    cssCodeSplit: true,
    reportCompressedSize: true,
    chunkSizeWarningLimit: 800,
    
    // 🔥 Minificación optimizada
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        pure_funcs: ['console.info', 'console.debug', 'console.warn'],
        passes: 2
      },
      format: {
        comments: false
      },
      mangle: {
        properties: {
          regex: /^_/
        }
      }
    },
    
    // 🔥 Optimización de assets
    assetsInlineLimit: 4096,
    modulePreload: {
      polyfill: true
    },
    
    rollupOptions: {
      output: {
        // 🔥 Chunks optimizados
        manualChunks(id) {
          if (id.includes("node_modules")) {
            // Core React
            if (id.includes('react-dom')) return 'vendor-react-dom'
            if (id.includes('react') && !id.includes('react-dom')) return 'vendor-react-core'
            
            // Routing
            if (id.includes('react-router')) return 'vendor-router'
            
            // Charts
            if (id.includes('recharts')) return 'vendor-charts'
            
            // HTTP
            if (id.includes('axios')) return 'vendor-http'
            
            // UI Libraries
            if (id.includes('@heroicons')) return 'vendor-icons'
            
            return 'vendor-misc'
          }
          
          // Chunks por funcionalidad
          if (id.includes('/pages/')) {
            const match = id.match(/pages\/([^\/]+)/)
            return match ? `page-${match[1]}` : 'page-misc'
          }
          
          if (id.includes('/components/')) {
            const match = id.match(/components\/([^\/]+)/)
            return match ? `comp-${match[1]}` : 'comp-misc'
          }
          
          if (id.includes('/contexts/')) {
            return 'chunk-contexts'
          }
          
          if (id.includes('/utils/')) {
            return 'chunk-utils'
          }
        },
        
        // 🔥 Nombres optimizados para caché
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.')
          const ext = info[info.length - 1]
          
          if (/\.(png|jpe?g|gif|svg|webp|avif)$/.test(assetInfo.name)) {
            return 'assets/images/[name]-[hash][extname]'
          }
          if (/\.(woff2?|eot|ttf|otf)$/.test(assetInfo.name)) {
            return 'assets/fonts/[name]-[hash][extname]'
          }
          if (/\.css$/.test(assetInfo.name)) {
            return 'assets/css/[name]-[hash][extname]'
          }
          return 'assets/[name]-[hash][extname]'
        }
      }
    },
    
    // 🔥 Configuración adicional
    emptyOutDir: true,    
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true
    }
  },
  
  // 🔥 Resolución de imports
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@pages': '/src/pages',
      '@utils': '/src/utils'
    }
  },
  
  // 🔥 Variables de entorno
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    'import.meta.env.PROD': true,
    'import.meta.env.DEV': false,
    // Variable para IP primaria (útil en algunos casos)
    'import.meta.env.VITE_PRIMARY_IP': JSON.stringify(primaryIP)
  },
  
  // 🔥 Configuración experimental
  experimental: {
    renderBuiltUrl(filename, { hostId, hostType, type }) {
      if (type === 'asset') {
        return { relative: true }
      }
      return { relative: true }
    }
  }
})