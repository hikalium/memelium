import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mapFace } from '../src/face.ts'

const matrix = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-50,1]

test('missing faces and invalid matrices have no pose', () => {
  assert.equal(mapFace(null),null)
  assert.equal(mapFace({matrix:[],scores:{}}),null)
  assert.equal(mapFace({matrix:matrix.map(() => NaN),scores:{}}),null)
})

test('unmirrored camera axes and rotations agree with the avatar', () => {
  const c = Math.cos(0.3), s = Math.sin(0.3)
  const pose = mapFace({matrix:[c,s,0,0, -s,c,0,0, 0,0,1,0, 14.4,-7.2,-35.6,1], scores:{}})!
  assert.ok(Math.abs(pose.roll - 0.3) < 1e-6)
  assert.equal(pose.x,1)
  assert.equal(pose.y,-0.5)
  assert.ok(Math.abs(pose.z - 1) < 1e-6)
  const left = mapFace({matrix:[c,0,s,0, 0,1,0,0, -s,0,c,0, 0,0,-50,1],scores:{}})!
  assert.ok(Math.abs(left.yaw + 0.3) < 1e-6)
  const down = mapFace({matrix:[1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,-50,1],scores:{}})!
  assert.ok(Math.abs(down.pitch - 0.3) < 1e-6)
})

test('left and right eyelids are independent of emotion and lip closure', () => {
  const scores = {
    eyeBlinkRight:0.9, eyeBlinkLeft:0.03, mouthSmileLeft:0.8, mouthSmileRight:0.9,
    jawOpen:0.7, mouthClose:1, browInnerUp:0.9, eyeWideLeft:0.8,
  }
  const result = mapFace({matrix,scores})!
  assert.equal(result.blinkRight,1)
  assert.equal(result.blinkLeft,0)
  assert.equal(result.open,0)
  assert.ok(result.smile>0.8 && result.surprise>0.6)
})

test('open and rounded mouth shapes select the expected vowel family', () => {
  const samples: Record<string, number>[] = [
    {jawOpen:0.5},
    {jawOpen:0.04, mouthStretchLeft:0.8},
    {jawOpen:0.06, mouthPucker:0.8},
    {jawOpen:0.16, mouthSmileRight:0.9},
    {jawOpen:0.33, mouthFunnel:0.9},
  ]
  for (const [i, scores] of samples.entries()) {
    const {vowels} = mapFace({matrix,scores})!
    assert.ok(vowels.every(n => n >= 0 && n <= 1))
    assert.ok(Math.abs(vowels.reduce((sum,n) => sum+n,0) - 1) < 1e-6)
    assert.equal(vowels.indexOf(Math.max(...vowels)),i)
  }
})

test('quiet gaze and a closed jaw do not mask subtle expressions', () => {
  const rest = {eyeBlinkLeft:0.25, eyeBlinkRight:0.22, jawOpen:0.046}
  const neutral = mapFace({matrix,scores:rest})!
  assert.equal(neutral.blinkLeft + neutral.blinkRight + neutral.open,0)
  assert.equal(neutral.smile + neutral.surprise,0)
  const smile = mapFace({matrix,scores:{...rest, mouthSmileLeft:0.13, mouthSmileRight:0.09,
    mouthDimpleLeft:0.06, mouthDimpleRight:0.08}})!
  assert.ok(smile.smile>0.5 && smile.open===0 && smile.surprise===0)
  const surprise = mapFace({matrix,scores:{...rest, browInnerUp:0.3, browOuterUpLeft:0.21,
    browOuterUpRight:0.15}})!
  assert.ok(surprise.surprise>0.5 && surprise.smile===0)
})
