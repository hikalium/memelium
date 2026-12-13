import { VRMExpression, VRMExpressionMorphTargetBind, type VRMExpressionManager } from '@pixiv/three-vrm'
import type { Pose } from './signals'

const vowels = ['aa', 'ih', 'ou', 'ee', 'oh']

// The VRoid Joy and Surprised presets open the lips even with every vowel
// at zero. Use the closed smile and independent eye and brow targets when
// the complete set exists on the face mesh. Other models keep their presets.
const targets = {
  browSmile: 'Fcl_BRW_Joy',
  browSurprise: 'Fcl_BRW_Surprised',
  left: 'Fcl_EYE_Joy_L',
  right: 'Fcl_EYE_Joy_R',
  eyesWide: 'Fcl_EYE_Surprised',
  corners: 'Fcl_MTH_Fun',
}

function splitFace(manager: VRMExpressionManager) {
  const binds = manager.getExpression('happy')?.binds
  if (!binds || binds.length !== 1 || !(binds[0] instanceof VRMExpressionMorphTargetBind)) return
  const {primitives} = binds[0]
  const parts = {} as Record<keyof typeof targets, VRMExpression>
  for (const key of Object.keys(targets) as (keyof typeof targets)[]) {
    const name = targets[key]
    const index = primitives[0]?.morphTargetDictionary?.[name]
    if (index === undefined || manager.getExpression(name) ||
        !primitives.every(mesh => mesh.morphTargetDictionary?.[name] === index &&
          mesh.morphTargetInfluences?.[index] !== undefined)) return
    const part = new VRMExpression(name)
    part.addBind(new VRMExpressionMorphTargetBind({primitives, index, weight: 1}))
    parts[key] = part
  }
  for (const part of Object.values(parts)) manager.registerExpression(part)
  return parts
}

export function createFaceDriver(manager?: VRMExpressionManager | null) {
  if (!manager) return
  const separateBlink = manager.getExpression('blinkLeft') && manager.getExpression('blinkRight')
  const parts = separateBlink && splitFace(manager)
  const surprised = manager.getExpression('surprised') ? 'surprised' : 'Surprised'
  return (pose: Pose) => {
    const {blinkLeft, blinkRight, open, smile, surprise} = pose
    const blink = Math.max(blinkLeft, blinkRight)
    if (separateBlink) {
      manager.setValue('blinkLeft', blinkLeft)
      manager.setValue('blinkRight', blinkRight)
    } else {
      manager.setValue('blink', (blinkLeft + blinkRight) / 2)
    }
    if (parts) {
      // Leave each closing eyelid to its own blink. The wide-eye target
      // affects both sides, so suppress it whenever either eye closes.
      const joy = smile * (1 - surprise)
      parts.browSmile.weight = joy
      parts.browSurprise.weight = surprise
      parts.left.weight = joy * (1 - blinkLeft) * 0.35
      parts.right.weight = joy * (1 - blinkRight) * 0.35
      parts.eyesWide.weight = surprise * (1 - blink)
      parts.corners.weight = joy * (1 - open)
    } else {
      const room = 1 - Math.max(blink, open) * 0.8
      manager.setValue('happy', smile * room)
      manager.setValue(surprised, surprise * room)
    }
    for (const [index, name] of vowels.entries()) manager.setValue(name, open * pose.vowels[index])
  }
}
