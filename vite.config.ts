import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { defineConfig } from 'vite'

// Only these files are copied. Never include old models, developer fixtures,
// evaluation media or an arbitrary new file left in third_party.
const files = [
  'LICENSE',
  'third_party/README.md',
  'third_party/face-layout.json',
  'third_party/litert/index.js',
  'third_party/litert/utils.js',
  'third_party/litert/litert_wasm_compat_internal.js',
  'third_party/litert/litert_wasm_compat_internal.wasm',
  'third_party/Apache-2.0.txt',
  'third_party/three-LICENSE.txt',
  'third_party/three-vrm-LICENSE.txt',
  'third_party/mediapipe/face_landmarker.task',
  'third_party/mediapipe/vision_bundle.mjs',
  'third_party/mediapipe/vision_wasm_internal.js',
  'third_party/mediapipe/vision_wasm_internal.wasm',
  'third_party/mediapipe/vision_wasm_nosimd_internal.js',
  'third_party/mediapipe/vision_wasm_nosimd_internal.wasm',
]

const contentTypes: Record<string, string> = {
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
}

export default defineConfig({
  base: './',
  publicDir: "pwa",
  build: {
    rollupOptions: {
      output: {
        // Keep the shared scene graph and math separate from the WebGL renderer.
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
        },
        onlyExplicitManualChunks: true,
      },
    },
  },
  optimizeDeps: { entries: ['index.html'] },
  plugins: [{
    name: 'isolated-runtime',
    configureServer(server) {
      // Serve original bytes even in development, before Vite transforms JS.
      server.middlewares.use((req, res, next) => {
        const file = req.url?.split('?')[0].slice(1)
        if (!file || !files.includes(file)) return next()
        res.setHeader('Content-Type', contentTypes[extname(file)] ?? 'text/plain; charset=utf-8')
        res.end(readFileSync(file))
      })
    },
    generateBundle(_, bundle) {
      for (const part of Object.values(bundle)) {
        if (part.type === 'chunk' && Object.keys(part.modules).some(
          path => path.includes('/@mediapipe/') || path.includes('/third_party/'))) {
          this.error('Vendor module found inside application chunk ' + part.fileName)
        }
      }
      for (const fileName of files) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(fileName) })
      }
    },
  }],
})
