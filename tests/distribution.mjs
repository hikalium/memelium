import { globSync,readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'

const files=globSync('dist/**/*',{withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.parentPath+'/'+f.name)
const sizes=new Map(files.map(f=>[f,gzipSync(readFileSync(f)).length]))
const index=readFileSync('dist/index.html','utf8')
// Static hosts serve .ts as MPEG transport streams. Only publish built modules.
const modules=Array.from(index.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g),m=>m[1])
assert(modules.length>0,'Missing JavaScript entry point')
for(const url of modules) assert.match(url,/^\.\/assets\/[^/]+\.js$/)
const entry=['dist/index.html']
for(const [,url] of index.matchAll(/(?:href|src)="([^"]+)"/g)) {
  assert(url.startsWith('./'),url)
  const file='dist/'+url.slice(2)
  assert(sizes.has(file),file)
  entry.push(file)
}
const first=entry.reduce((n,file)=>n+sizes.get(file),0)
const all=Array.from(sizes.values()).reduce((a,b)=>a+b,0)
console.log('gzip bytes: HTML and direct assets',first,'full distribution',all)
assert(first<=1024**2,'Initial load exceeds 1 MiB')
assert(all<=20*1024**2,'Distribution exceeds 20 MiB')
for(const file of files){
  assert(!/\.(vrm|wav|mp4|webm)$|\/legacy\/|\/old\//i.test(file),file)
  if(file.startsWith('dist/third_party/')) {
    assert(readFileSync(file).equals(readFileSync(file.slice(5))),file)
  }
}
for(const file of ['LICENSE','third_party/Apache-2.0.txt','third_party/README.md',
  'third_party/face-layout.json','third_party/litert/index.js','third_party/litert/utils.js',
  'third_party/litert/litert_wasm_compat_internal.js','third_party/litert/litert_wasm_compat_internal.wasm',
  'third_party/mediapipe/vision_bundle.mjs','third_party/mediapipe/face_landmarker.task',
  'third_party/three-LICENSE.txt','third_party/three-vrm-LICENSE.txt']) {
  assert(sizes.has('dist/'+file),file)
}

// The same pinned MediaPipe task contains detection, tracking and replay.
const task=readFileSync('dist/third_party/mediapipe/face_landmarker.task')
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex')
assert.equal(sha256(task),'64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff')
for(const name of ['face_detector.tflite','face_landmarks_detector.tflite','face_blendshapes.tflite']){
  assert(task.includes(name),name)
}
assert.equal(sha256(task.subarray(2802960,2802960+955312)),
  '4f36dded049db18d76048567439b2a7f58f1daabc00d78bfe8f3ad396a2d2082')
const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest','utf8'))
assert.equal(manifest.display,'standalone')
assert.equal(manifest.scope,'./')
assert.equal(manifest.start_url,'./')
for(const size of [192,512]){
  const icon=manifest.icons.find(item=>item.sizes===size+'x'+size && !item.purpose)
  assert(icon?.src.startsWith('./') && sizes.has('dist/'+icon.src.slice(2)))
}
const worker=readFileSync('dist/sw.js','utf8')
const assets=JSON.parse(worker.match(/^const assets = (.+)$/m)[1])
assert.deepEqual(Object.keys(assets).sort(),files.filter(f=>f!=='dist/sw.js').map(f=>f.slice(5)).sort())
for (const [path,integrity] of Object.entries(assets)) {
  assert.equal(integrity,'sha256-'+createHash('sha256').update(readFileSync('dist/'+path)).digest('base64'),path)
}
