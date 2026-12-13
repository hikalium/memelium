import type { VRM } from '@pixiv/three-vrm'

const radians = Math.PI / 180
const limit = (n = 0) => Number.isFinite(n) ? Math.max(-1,Math.min(n,1)) : 0

export function createEyeDriver(vrm: VRM) {
  const left = vrm.humanoid.getNormalizedBoneNode('leftEye')
  const right = vrm.humanoid.getNormalizedBoneNode('rightEye')
  if (!left || !right) return

  // LookAt also writes normalized and raw eye bones after humanoid.update().
  // Disable target tracking and consume pending angles before posing.
  if (vrm.lookAt) {
    vrm.lookAt.autoUpdate = false
    vrm.lookAt.reset()
  }

  // The viewer looks down -Z. A positive Y rotation points the eyes right.
  // rotateVRM0 reverses the local X axis, so only pitch changes sign.
  const pitch = (vrm.meta.metaVersion === '0' ? 5 : -5) * radians
  return ({gazeX, gazeY}: {gazeX?: number; gazeY?: number}) => {
    vrm.lookAt?.update(0)
    left.rotation.set(limit(gazeY)*pitch, limit(gazeX)*7*radians, 0, 'YXZ')
    right.quaternion.copy(left.quaternion)
  }
}
