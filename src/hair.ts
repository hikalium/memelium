import { VRMSpringBoneJoint, VRMSpringBoneManager, type VRM } from '@pixiv/three-vrm'
import type { Object3D } from 'three'

function isHair(bone: Object3D, head: Object3D) {
  // Only take over named hair chains attached to the head. Leave accessories,
  // clothing and unrecognized spring rigs under the model's normal control.
  for (let node: Object3D | null = bone; node !== head; node = node.parent) {
    if (!node || !/^(?:J_Sec_)?Hair(?:\d|_|\b)/i.test(node.name)) return false
  }
  return bone !== head
}

export function createHair(vrm: VRM) {
  const original = vrm.springBoneManager
  const head = vrm.humanoid.getRawBoneNode('head')
  if (!original || !head) return
  const hair = [...original.joints].filter(j => isHair(j.bone, head))
  const strands = hair.filter(j => j.child ? isHair(j.child, head) : j.bone.parent === head)
  if (!strands.length) return

  // The supplied VRoid rig shares a center with the clothes. Moving the
  // avatar also moves that center, canceling translation inertia. Reuse the
  // native solver and colliders with a world-space center for hair alone.
  // Never mutate the shared center's inverse-matrix cache.
  const springs = new VRMSpringBoneManager()
  for (const joint of hair) {
    if (!joint.child || strands.includes(joint)) original.deleteJoint(joint)
  }
  // The final nodes mark the ends of the strands. Avoid the artificial tail
  // that VRM 0 adds to leaves, except when it is the entire strand.
  const segments = strands.map(({bone, child, settings, colliderGroups}) => {
    springs.addJoint(new VRMSpringBoneJoint(bone, child, {
      ...settings,
      stiffness: Math.max(0.85, settings.stiffness),
      dragForce: Math.max(0.55, settings.dragForce),
    }, colliderGroups))
    return {bone, rest: bone.quaternion.clone()}
  })
  springs.setInitState()
  let active = false
  return {
    update(delta: number, enabled: boolean) {
      if (!enabled) {
        if (active) springs.reset()
        active = false
        return
      }
      // Start at the current pose after loading or switching on. No stale
      // velocity from motion while disabled should reach the first frame.
      if (!active) {
        springs.reset()
        active = true
        return
      }
      if (delta <= 0) return
      springs.update(Math.min(delta, 0.1))
      for (const {bone,rest} of segments) {
        // A discontinuity in tracking can move the root farther than the
        // length of a segment in one frame. Bound this visual deflection.
        const angle = rest.angleTo(bone.quaternion)
        const limit = Math.PI / 18
        if (angle > limit) {
          bone.quaternion.slerp(rest, 1 - limit / angle)
          bone.updateMatrix()
        }
      }
    },
  }
}
