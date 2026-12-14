import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { sep } from 'node:path'

const source = readFileSync('dist/sw.js','utf8')
const assets = {}
for (const file of readdirSync('dist',{recursive:true,withFileTypes:true})) {
  if (!file.isFile()) continue
  const path = (file.parentPath + '/' + file.name).replaceAll(sep,'/').slice('dist/'.length)
  if (path === 'sw.js') continue
  const digest = createHash('sha256').update(readFileSync('dist/'+path)).digest('base64')
  assets[path] = 'sha256-' + digest
}
const manifest = JSON.stringify(assets,Object.keys(assets).sort())
const revision = createHash('sha256').update(source).update(manifest).digest('hex')
writeFileSync('dist/sw.js', `const revision = "${revision}"\nconst assets = ${manifest}\n${source}`)
