import { test } from 'node:test'
import assert from 'node:assert/strict'
import { VRMExpression, VRMExpressionManager } from '@pixiv/three-vrm'
import { createFaceDriver } from '../src/expressions.ts'
import { neutral } from '../src/motion.ts'

test('models without the complete named face morphs keep the preset blend', () => {
  for (const surprise of ['surprised', 'Surprised']) {
    const manager = new VRMExpressionManager()
    for (const name of ['happy', surprise, 'blink', 'aa']) {
      manager.registerExpression(new VRMExpression(name))
    }
    const drive = createFaceDriver(manager)
    assert(drive)
    drive({...neutral(), smile: 1, surprise: 0.5, blinkLeft: 0.5, open: 0.25})
    assert.equal(manager.getValue('happy'), 0.6)
    assert.equal(manager.getValue(surprise), 0.3)
    assert.equal(manager.getValue('blink'), 0.25)
    assert.equal(manager.getValue('aa'), 0.25)
  }
})
