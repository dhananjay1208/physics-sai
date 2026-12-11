import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const project = fileURLToPath(new URL('../', import.meta.url))
const destination = path.resolve(process.argv[2] ?? path.join(project, '../Sai - Physics Chapter Practice.html'))
const result = await build({
  root: project,
  logLevel: 'warn',
  build: {
    write: false,
    assetsInlineLimit: () => true,
    rollupOptions: { output: { inlineDynamicImports: true } }
  }
})
const files = result.output
const script = files.find(file => file.type === 'chunk' && file.isEntry)
const sheet = files.find(file => file.fileName.endsWith('.css'))
const index = files.find(file => file.fileName === 'index.html')
if (!script || !sheet || !index) throw new Error('Expected an HTML entry, script and stylesheet')
const favicon = await readFile(path.join(project, 'public/favicon.svg'))
const html = String(index.source)
  .replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/g, '')
  .replace('href="/favicon.svg"', 'href="data:image/svg+xml;base64,' + favicon.toString('base64') + '"')
  .replace(/<script type="module"[^>]* src="[^"]+"[^>]*><\/script>/, () =>
    '<script type="module">' + script.code.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(/<link rel="stylesheet"[^>]*href="[^"]+"[^>]*>/, () => '<style>' + sheet.source + '</style>')
if (/<(?:script|link)\b[^>]*(?:src|href)="\/assets\//i.test(html)) throw new Error('Unembedded Vite asset')
await writeFile(destination, html, 'utf8')
console.log('Offline Physics app saved to', destination)
