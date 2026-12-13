import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mapFace } from '../src/face.ts'
import { Motion, neutral, target } from '../src/motion.ts'
import { defaults } from '../src/settings.ts'
import { apertures } from '../src/apertures.ts'

const matrix = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-50,1]
const voice = {open:1,confidence:1,vowels:[1,0,0,0,0]}
const rows = readFileSync(new URL('./fixtures/closed-mouth.csv',import.meta.url),'utf8').trim().split('\n').slice(1)

test('closed mouth during head motion and simultaneous blinking', () => {
  let motion = new Motion()
  let last = -1
  const shut = new Set<number>()
  const opened = new Set<number>()
  for (const row of rows) {
    const [clip,ms,lip,left,right,jawOpen,mouthClose,eyeBlinkLeft,eyeBlinkRight] = row.split(',').map(Number)
    if (clip !== last) motion = new Motion()
    last = clip
    const input = {matrix, gaps:{lip,left,right}, scores:{jawOpen,mouthClose,eyeBlinkLeft,eyeBlinkRight}}
    const f = mapFace(input)!
    assert.equal(f.open,0,'closed lips at '+ms)
    motion.setFace(f,ms)
    motion.setVoice(voice,ms)
    const pose = motion.sample(defaults,ms)
    assert.equal(pose.open,0,'camera priority at '+ms)
    assert.equal(pose.blinkLeft,pose.blinkRight,'paired eyes at '+ms)
    if (pose.blinkLeft>.8) shut.add(clip)
    if (pose.blinkLeft<.1) opened.add(clip)
  }
  for (const clip of [10,28,48,96,138,193,214,257,321,383,428]) {
    assert(shut.has(clip),'blink in clip '+clip)
    assert(opened.has(clip),'open eyes in clip '+clip)
  }
})

test('separated lids and lips allow a wink and speech, independent of audio-only control',()=>{
  for (const left of [false,true]) {
    const input = {matrix,gaps:{lip:.24,left:left ? .04 : .29,right:left ? .29 : .04},
      scores:{jawOpen:.22,eyeBlinkLeft:left ? .8 : .1,eyeBlinkRight:left ? .1 : .8}}
    const f=mapFace(input)!
    assert(f.open>.9)
    assert.equal(f.blinkLeft,Number(left))
    assert.equal(f.blinkRight,Number(!left))
    const closed=mapFace({...input,gaps:{...input.gaps,lip:.02}})!
    assert.equal(target({...defaults,mouth:'mic'},closed,voice,neutral(),0).open,1)
    assert.equal(target({...defaults,open:'audio'},closed,voice,neutral(),0).open,.8)
  }
})

test('image aspect and out-of-plane turn preserve relative lip and lid gaps',()=>{
  const points=Array.from({length:478},()=>({x:0,y:0,z:0}))
  for(const i of [291,263,133]) points[i]={x:.06,y:0,z:.08}
  for(const i of [14,374,145]) points[i].y=.04
  const {lip,left,right,width,depth}=apertures(points,2)
  assert.equal(width,1)
  assert.equal(depth,0)
  for(const value of [lip,left,right]) assert(Math.abs(value-.2)<1e-6)
})

test('a narrow resting gaze alone should not cause a blink',()=>{
  const input = {matrix,gaps:{lip:.01,left:.12,right:.13},
    scores:{eyeBlinkLeft:.16,eyeBlinkRight:.2}}
  const face = mapFace(input)!
  assert.equal(face.blinkLeft,0)
  assert.equal(face.blinkRight,0)
})
