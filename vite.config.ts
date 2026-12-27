import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vite'

function serviceWorker(): Plugin {
  return {
    name: 'haeusle:service-worker',
    apply: 'build',
    // Runs after Vite's plugin that writes index.html into the bundle
    enforce: 'post',
    generateBundle(_options, bundle) {
      const worker = Object.values(bundle).find(
        (file) => file.type === 'chunk' && file.name === 'sw',
      )
      if (worker?.type !== 'chunk') throw new Error('The build has no chunk for src/sw.ts')
      const page = bundle['index.html']
      if (page?.type !== 'asset') throw new Error('The build has no index.html')

      const publicFiles = readdirSync('public').filter((name) => !name.startsWith('.'))
      const urls = [
        '/',
        ...publicFiles.map((name) => `/${name}`),
        ...Object.keys(bundle)
          .filter((name) => name !== 'index.html' && name !== worker.fileName)
          .map((name) => `/${name}`),
      ]
      // The page and public files change without getting a new name
      const hash = createHash('sha256').update(JSON.stringify(urls)).update(page.source)
      for (const name of publicFiles) hash.update(readFileSync(`public/${name}`))

      worker.code = worker.code
        .replaceAll('__PRECACHE__', JSON.stringify(urls))
        .replaceAll('__CACHE_NAME__', JSON.stringify(`haeusle-${hash.digest('hex').slice(0, 12)}`))
    },
  }
}

export default defineConfig({
  // Babel, because the Rust port is experimental. all_errors fails the build instead of skipping a component
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset({ panicThreshold: 'all_errors' })] }),
    serviceWorker(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  define: {
    __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync('package.json', 'utf8')).version),
    __RELEASE_NOTES__: JSON.stringify(readFileSync('CHANGELOG.md', 'utf8')),
  },
  build: {
    rolldownOptions: {
      // At /sw.js without a hash, so the browser finds updates at the same URL
      input: { index: 'index.html', sw: 'src/sw.ts' },
      output: {
        entryFileNames: (chunk) => (chunk.name === 'sw' ? 'sw.js' : 'assets/[name]-[hash].js'),
        codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] },
      },
    },
  },
  server: {
    proxy: { '/api': process.env.PB_URL ?? 'http://127.0.0.1:8090' },
  },
  // The layout tests run against preview, so they see what the hook in PocketBase sends
  preview: {
    headers: JSON.parse(readFileSync('pb_hooks/headers.json', 'utf8')),
  },
})
