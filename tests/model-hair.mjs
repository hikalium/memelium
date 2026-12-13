// Measure strand motion on the local evaluation rig, without loading textures.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { LoadingManager, Quaternion, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm'
import { createHair } from '../src/hair.ts'

assert(process.argv[2], 'Usage: node tests/model-hair.mjs path/to/avatar.vrm')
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
vrm.springBoneManager.reset()
const joints = [...vrm.springBoneManager.joints]
const targets = joints.filter(j => j.bone.name.startsWith('J_Sec_Hair'))
const others = joints.filter(j => !targets.includes(j))
const tips = targets.filter(j => !j.child).map(j => j.bone)
assert.equal(targets.length, 15)
assert.equal(tips.length, 5)
const head = vrm.humanoid.getRawBoneNode('head')
const control = vrm.humanoid.getNormalizedBoneNode('head')
const localTips = () => tips.map(tip => head.worldToLocal(tip.getWorldPosition(new Vector3())))
const initial = localTips()
const rest = targets.map(j => j.bone.quaternion.clone())
const hair = createHair(vrm)
assert(hair)
assert.equal(vrm.springBoneManager.joints.size, others.length)
assert(others.every(j=>vrm.springBoneManager.joints.has(j)))
function step(x, yaw, enabled = true) {
  vrm.scene.position.x = x
  control.rotation.y = yaw
  vrm.update(1/30)
  const before = others.map(j => j.bone.quaternion.clone())
  hair.update(1/30, enabled)
  for (const [i, joint] of others.entries()) {
    assert(joint.bone.quaternion.equals(before[i]), 'Unexpected motion in ' + joint.bone.name)
  }
  for (const [i, joint] of targets.entries()) {
    const angle = joint.bone.quaternion.angleTo(rest[i]) * 180 / Math.PI
    assert(angle <= 10.001, joint.bone.name + ' exceeded the swing limit, degrees: ' + angle)
  }
  const orientation = head.getWorldQuaternion(new Quaternion())
  const delta = localTips().map((v,i) => v.sub(initial[i]).applyQuaternion(orientation))
  return {
    mm: Math.max(...delta.map(v => v.length() * 1000)),
    dx: delta.reduce((sum,v) => sum + v.x, 0) * 1000 / delta.length,
  }
}
assert(step(0, 0).mm < 0.001)
for (const [name,x,yaw] of [['translation',0.035,0], ['rotation',0,0.4]]) {
  step(0, 0, false)
  step(0, 0)
  let peak = 0
  for (let i=1; i<=10; i++) {
    const {mm,dx} = step(x*i/10, yaw*i/10)
    peak = Math.max(peak,mm)
    if (x && i===1) assert(dx < 0, 'Hair should lag behind translation, dx (mm): ' + dx)
  }
  assert(peak > 1 && peak < 32, name + ' peak tip displacement (mm): ' + peak)
  const carry = step(x,yaw).mm
  assert(carry > 0.1, name + ' stopped without inertia, residual (mm): ' + carry)
  let residual
  for (let i=0;i<45;i++) residual = step(x,yaw).mm
  assert(residual < 0.1, name + ' failed to settle, residual (mm): ' + residual)
  console.log(name, 'peak/first still frame/settled (mm)', peak, carry, residual)
}
step(0.1, -0.7)
for (let i=0;i<20;i++) {
  const motion = step(-0.1 + i*0.01, i*0.02, false)
  assert(motion.mm < 0.001, 'Motion while disabled (mm): ' + motion.mm)
}
assert(step(0.09, 0.38).mm < 0.001, 'Re-enabling must discard stale motion')
assert(step(0.09, 0.38).mm < 0.001, 'Re-enabling must start at the current pose')
console.log('Hair checks passed')
