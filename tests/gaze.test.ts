import assert from 'node:assert/strict'
import test from 'node:test'
import { binocular } from '../src/gaze.ts'
import { mapFace } from '../src/face.ts'
import { Motion, neutral } from '../src/motion.ts'
import { defaults } from '../src/settings.ts'
import { gazeClip } from './gaze.ts'

test('recorded gaze follows four holds and two opposite loops',()=>{
  const frames=gazeClip()
  assert.equal(frames.length,128)
  for (const {gazeX:x,gazeY:y} of frames) assert(Math.hypot(x,y)<=1.00001)
  for (const [i,p] of frames.entries()) {
    const {gazeX:x,gazeY:y}=p
    if (i<10) assert(Math.hypot(x,y)<.05)
    if (i>=21 && i<=32) assert(x>.88 && Math.abs(y)<.15)
    if (i>=36 && i<=45) assert(x<-.84 && Math.abs(y)<.15)
    if (i>=50 && i<=57) assert(y>.85 && Math.abs(x)<.45)
    if (i>=64 && i<=69) assert(y<-.45 && Math.abs(x)<.15 && p.blinkLeft<.55)
  }
  // Signed angular travel distinguishes a full loop from a side-to-side sweep.
  for (const [start,end,sign] of [[69,90,1],[93,110,-1]]) {
    let angle=0
    for(let i=start+1;i<=end;i++){
      const a=frames[i-1], b=frames[i]
      angle+=Math.atan2(a.gazeX*b.gazeY-a.gazeY*b.gazeX,a.gazeX*b.gazeX+a.gazeY*b.gazeY)
    }
    assert(Math.abs(angle*sign-2*Math.PI)<.35,String(angle))
  }
})

test('local iris coordinates survive roll and aspect; conflicting eyes are discarded',()=>{
  const point=(u:number,v=0)=>({x:.6*u+.8*v,y:2*(.8*u-.6*v),z:0})
  const sample={33:point(0),133:point(1),468:point(.66,.05),
    362:point(2),263:point(3),473:point(2.7,.07)}
  const iris=binocular(sample,2)!
  assert(Math.abs(iris.x-.18)<1e-6 && Math.abs(iris.y-.06)<1e-6)
  assert.equal(binocular({...sample,473:point(2.29,.07)},2),undefined)
  assert.equal(binocular({...sample,473:point(2.7,-.2)},2),undefined)
  assert.equal(binocular({...sample,133:point(0)},2),undefined)
  assert.equal(binocular({},2),undefined)
})

test('blink holds both eyes briefly, loss and disabled expressions relax, centering resets gaze',()=>{
  const motion=new Motion()
  const send=(x:number,ms:number)=>{
    motion.setFace({...neutral(),iris:{x,y:0}},ms)
    return motion.sample(defaults,ms)
  }
  send(0,0)
  const p=send(.2,100)
  assert(p.gazeX>.9)
  const closed=mapFace({matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-50,1],
    gaps:{left:.03,right:.03,lip:0,iris:{x:-.3,y:0}},scores:{eyeBlinkLeft:1,eyeBlinkRight:1}})!
  assert.equal(closed.iris,undefined)
  motion.setFace(closed,170)
  assert.equal(motion.sample(defaults,170).gazeX,p.gazeX)
  assert(motion.sample(defaults,600).gazeX<.01)
  motion.center(700,ok=>assert(ok))
  send(.19,710)
  send(.21,800)
  assert(Math.abs(send(.20,1200).gazeX)<.01)
  assert(send(0,1400).gazeX<-.9)
  motion.setFace(neutral(),1800)
  assert(Math.abs(motion.sample({...defaults,face:'off'},1800).gazeX)<.02)
  motion.clear('video')
  assert(Math.abs(send(-.15,2000).gazeX)<.01)
})

test('a closed-eye calibration uses the first reliable gaze on reopening',()=>{
  const motion=new Motion()
  motion.setFace({...neutral(),iris:{x:0,y:0}},0)
  motion.center(50,ok=>assert(ok))
  motion.setFace(neutral(),100)
  motion.setFace(neutral(),300)
  motion.sample(defaults,550)
  motion.setFace({...neutral(),iris:{x:.15,y:.04}},600)
  assert.equal(motion.sample(defaults,600).gazeX,0)
})
