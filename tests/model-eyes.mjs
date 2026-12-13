import { gazeClip } from './gaze.ts'
// Verify the actual eye rotations after VRM.update, including the rig's
// rest axes and VRM 0 root correction. No camera or decoded texture is needed.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { LoadingManager, Object3D, Quaternion, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm'
import { createEyeDriver } from '../src/eye-driver.ts'

assert(process.argv[2], 'Usage: node tests/model-eyes.mjs path/to/avatar.vrm')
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
const vrm = gltf.userData.vrm
VRMUtils.rotateVRM0(vrm)
vrm.update(0)
vrm.scene.updateMatrixWorld(true)
const eyes = ['leftEye','rightEye'].map(name => vrm.humanoid.getRawBoneNode(name))
assert(eyes.every(Boolean), 'Fixture requires both eye bones')
const orientations = () => eyes.map(eye => eye.getWorldQuaternion(new Quaternion()))
const rest = orientations()
if (vrm.lookAt) {
  vrm.lookAt.target = new Object3D()
  vrm.lookAt.target.position.set(-4,1,2)
  vrm.lookAt.yaw = 60
}
const drive = createEyeDriver(vrm)
assert(drive)
const sample = (pose, x, y) => {
  if (vrm.lookAt) vrm.lookAt.yaw = 45
  drive(pose)
  vrm.update(1/30)
  vrm.scene.updateMatrixWorld(true)
  const delta = orientations().map((q,i) => q.multiply(rest[i].clone().invert()))
  assert(delta[0].angleTo(delta[1]) < 1e-5, 'Eyes disagree')
  const direction = new Vector3(0,0,1).applyQuaternion(delta[0])
  const yaw = Math.atan2(direction.x,direction.z)*180/Math.PI
  const up = Math.asin(direction.y)*180/Math.PI
  assert(Math.abs(yaw-x)<1e-4, 'Expected horizontal '+x+', observed '+yaw)
  assert(Math.abs(up-y)<1e-4, 'Expected vertical '+y+', observed '+up)
  if (!('vowels' in pose)) console.log('Raw world yaw/up (degrees)',yaw.toFixed(2),up.toFixed(2))
}
sample({gazeX:1,gazeY:1},7,5)
sample({gazeX:-1,gazeY:-1},-7,-5)
sample({gazeX:.5,gazeY:-.5},3.5,-2.5)
sample({gazeX:4,gazeY:-3},7,-5)
sample({},0,0)
for (const pose of gazeClip()) sample(pose,pose.gazeX*7,pose.gazeY*5)
sample({gazeX:NaN,gazeY:Infinity},0,0)

// Exercise the other normalized-axis convention without another model.
for (const metaVersion of ['0','1']) {
  const bones = {leftEye:new Object3D(),rightEye:new Object3D()}
  const driver = createEyeDriver({meta:{metaVersion},humanoid:{getNormalizedBoneNode:k=>bones[k]}})
  driver({gazeX:1,gazeY:1})
  assert.equal(Math.sign(bones.leftEye.rotation.x), metaVersion==='0' ? 1 : -1)
  assert.equal(Math.sign(bones.leftEye.rotation.y),1)
  assert(bones.rightEye.quaternion.equals(bones.leftEye.quaternion))
}
assert.equal(createEyeDriver({humanoid:{getNormalizedBoneNode:()=>null}}),undefined)
console.log('Model eyes passed')
