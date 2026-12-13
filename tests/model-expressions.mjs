import { visualVowels } from './visual-vowels.ts'
// Exercise the real VRM loader and shape data without drawing textures.
// Run with Node >= 22.18 and a local copy of the evaluation model.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { LoadingManager } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin } from '@pixiv/three-vrm'
import { createFaceDriver } from '../src/expressions.ts'
import { neutral } from '../src/motion.ts'

assert(process.argv[2], 'Usage: node tests/model-expressions.mjs path/to/avatar.vrm')
const file = await readFile(process.argv[2])
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({width: 1, height: 1})
const resources = new LoadingManager()
resources.setURLModifier(url => {
  if (!url.startsWith('blob:') && !url.startsWith('data:')) throw Error('External asset')
  return url
})
const gltf = await new GLTFLoader(resources)
  .register(parser => new VRMLoaderPlugin(parser))
  .parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.length), '')
const manager = gltf.userData.vrm.expressionManager
const drive = createFaceDriver(manager)
const meshes = manager.getExpression('happy').binds[0].primitives
const mesh = meshes[0]
const weight = name => mesh.morphTargetInfluences[mesh.morphTargetDictionary[name]]
const geometry = mesh.geometry
function y(index) {
  return geometry.attributes.position.getY(index) +
    geometry.morphAttributes.position.reduce((sum, attr, i) =>
      sum + attr.getY(index) * mesh.morphTargetInfluences[i], 0)
}
function gap() {
  // The two central skin vertices on the upper and lower inner lip rims.
  return (y(1493) - y(2486)) * 1000
}
function sample(partial) {
  drive({...neutral(), ...partial})
  manager.update()
  return gap()
}
const rest = sample({})
assert(Math.abs(rest) < 0.5, 'Expected closed lips at rest, measured mm: ' + rest)
for (const preset of ['happy', 'Surprised']) {
  manager.setValue(preset, 1)
  manager.update()
  const opening = gap()
  assert(opening > 8, preset + ' fixture lacks the expected mouth movement, mm: ' + opening)
  manager.resetValues()
}
for (const strength of [0.5, 1]) {
  const smile = sample({smile: strength})
  assert(Math.abs(smile) < 0.5, 'Smile opens lips, mm: ' + smile)
  assert.equal(weight('Fcl_BRW_Joy'), strength)
  assert.equal(weight('Fcl_MTH_Fun'), strength)
  const surprise = sample({surprise: strength})
  assert(Math.abs(surprise) < 0.5, 'Surprise opens lips, mm: ' + surprise)
  assert.equal(weight('Fcl_BRW_Surprised'), strength)
  assert.equal(weight('Fcl_EYE_Surprised'), strength)
}
for (const side of ['L', 'R']) {
  const blink = side === 'L' ? {blinkLeft: 1} : {blinkRight: 1}
  sample({smile: 1, ...blink})
  assert.equal(weight('Fcl_EYE_Close_' + side), 1)
  assert.equal(weight('Fcl_EYE_Joy_' + side), 0)
  assert(weight('Fcl_EYE_Joy_' + (side === 'L' ? 'R' : 'L')) > 0)
  assert.equal(weight('Fcl_MTH_Fun'), 1)
  sample({surprise: 1, ...blink})
  assert.equal(weight('Fcl_EYE_Surprised'), 0)
  assert.equal(weight('Fcl_EYE_Close_' + side), 1)
}
const a = sample({smile: 1, open: 1})
assert(a > 16, 'Vowel A failed to open lips, mm: ' + a)
assert.equal(weight('Fcl_MTH_Fun'), 0)
assert.equal(sample({}), rest)

// Measure the rendered morph combination, not only the input aperture.
// Silence in the default mixed mode must not hide visible articulation.
for (const mic of [false,true]) {
  const clips=[]
  let current
  for (const {label,pose} of visualVowels(mic)) {
    const distance=sample(pose)
    if (label==='rest') assert(Math.abs(distance)<.5,'Resting lips moved')
    if (!'aiueo'.includes(label)) {
      current=undefined
      continue
    }
    if (current?.label!==label) {
      current={label,values:[]}
      clips.push(current)
    }
    current.values.push(distance)
  }
  assert.equal(clips.length,15)
  const gaps=clips.map(({values})=>values.reduce((a,b)=>a+b,0)/values.length)
  console.log(mic?'Camera + silent mic':'Camera',gaps.map(n=>n.toFixed(2)).join(' '),'mm')
  assert(gaps.every(gap=>gap>1.5),'Expected visible separation on each vowel')
}
console.log('Model expressions passed')
