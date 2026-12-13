// Keep the published MediaPipe runtime and model byte-for-byte separate from
// bundled JavaScript. npm ci checks the package tarball against package-lock.
import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import http from 'node:http'
import { join } from 'node:path'

const packageRoot = 'node_modules/@mediapipe/tasks-vision'
const vendor = 'third_party/mediapipe'
const model = join(vendor, 'face_landmarker.task')
const url = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
const expected = '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff'

async function readOptional(file) {
  try {
    return await readFile(file)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

async function publish(file, bytes) {
  // Another dev session can be reading WebAssembly during a build.
  const tmp = file + '.' + randomUUID()
  await writeFile(tmp, bytes, { flag: 'wx' })
  await rename(tmp, file)
}

for (const [packageName, expectedVersion, license] of [
  ['@litertjs/core', '2.6.0', 'Apache-2.0'],
  ['@litertjs/wasm-utils', '2.6.0', 'Apache-2.0'],
  ['@mediapipe/tasks-vision', '0.10.22-rc.20250304', 'Apache-2.0'],
  ['@pixiv/three-vrm', '3.4.5', 'MIT'],
  ['three', '0.180.0', 'MIT'],
]) {
  const root = join('node_modules', packageName)
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  if (pkg.version !== expectedVersion || pkg.license !== license) {
    throw new Error('Review new version and update third_party notices for ' + packageName)
  }
  if (license === 'MIT') {
    const name = packageName.split('/').at(-1)
    const source = await readFile(join(root, 'LICENSE'), 'utf8')
    const notice = await readFile('third_party/' + name + '-LICENSE.txt', 'utf8')
    if (source.replaceAll('\r\n', '\n') !== notice.replaceAll('\r\n', '\n')) {
      throw new Error('Outdated third_party notice for ' + packageName)
    }
  }
}

await mkdir(vendor, { recursive: true })
for (const file of ['vision_bundle.mjs', 'vision_wasm_internal.js', 'vision_wasm_internal.wasm',
  'vision_wasm_nosimd_internal.js', 'vision_wasm_nosimd_internal.wasm']) {
  const source = file.endsWith('.mjs') ? packageRoot : join(packageRoot, 'wasm')
  const target = join(vendor, file)
  const bytes = await readFile(join(source, file))
  if (!(await readOptional(target))?.equals(bytes)) await publish(target, bytes)
}

const cached = await readOptional(model)
let data = cached
if (!data) {
  http.setGlobalProxyFromEnv?.()
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
  if (!response.ok) throw new Error('Face Landmarker download failed: HTTP ' + response.status)
  data = new Uint8Array(await response.arrayBuffer())
}
if (createHash('sha256').update(data).digest('hex') !== expected) {
  throw new Error('Face Landmarker SHA-256 mismatch. Check ' + model + ' before retrying.')
}
if (!cached) await publish(model, data)

// JSON playback runs the same blendshape model on landmarks without a camera.
// Use the compatible, single-threaded WASM variant on all browsers.
const lite = 'third_party/litert'
await mkdir(lite, {recursive:true})
for (const [source,target] of [
  ['wasm-utils/dist/index.js','utils.js'],
  ['core/dist/index.js','index.js'],
  ...['js','wasm'].map(ext=>['core/wasm/litert_wasm_compat_internal.'+ext,'litert_wasm_compat_internal.'+ext]),
]) {
  let bytes = await readFile(join('node_modules/@litertjs',source))
  if (target==='index.js') {
    const js=bytes.toString()
    if (!js.includes('"@litertjs/wasm-utils"')) throw Error('LiteRT import changed')
    bytes=Buffer.from('// Modified by memelium: relative wasm-utils import.\n'+js.replace('"@litertjs/wasm-utils"','"./utils.js"'))
  }
  const file=join(lite,target)
  if (!(await readOptional(file))?.equals(bytes)) await publish(file,bytes)
}
