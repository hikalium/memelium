import assert from 'node:assert/strict'
import test from 'node:test'
import { defaults } from '../src/settings.ts'
import { Motion, neutral, target, needs } from '../src/motion.ts'
const f={...neutral(),open:.4,smile:.8,blinkLeft:1,x:2}
const a={open:.9,confidence:1,vowels:[0,1,0,0,0]}
test('aperture and vowel routing are independent',()=>{
  const p=target(defaults,f,a,neutral(),0)
  assert.equal(p.open,.5)
  assert.deepEqual(p.vowels,[.4,.6,0,0,0])
  assert.equal(p.smile,.8)
  assert.equal(p.blinkLeft,1)
  assert.equal(p.x,.55)
  assert.equal(target(defaults,null,a,neutral(),0).open,.9)
  assert.equal(target({...defaults,mouth:'camera'},null,a,neutral(),0).open,0)
  assert.equal(target({...defaults,mouth:'mic'},f,null,neutral(),0).open,0)
  assert.equal(target({...defaults,mouth:'off'},f,a,neutral(),0).open,0)
})
test('offline sources expire, pose returns, voice continues',()=>{
  const m=new Motion()
  m.setFace(neutral(),0)
  m.sample(defaults,0)
  m.setFace(f,40)
  assert(m.sample(defaults,40).x>.2)
  m.setVoice(a,1540)
  const p=m.sample(defaults,1540)
  assert(p.x<.01 && p.open>.8)
  assert(m.sample(defaults,2100).open<.01)
})
test('a slow detector keeps the pose steady between its reports',()=>{
  // Reports slower than 75 ms used to expire before the next one arrived.
  for (const latency of [40,80,100,130,200,450]) {
    const m=new Motion()
    m.setFace(neutral(),0)
    const period=Math.max(1000/15,latency)
    let capture=10, low=Infinity, high=-Infinity
    for (let t=0;t<8000;t+=1000/30) {
      for (;capture+latency<=t;capture+=period) m.setFace({...neutral(),yaw:.3},capture)
      const {yaw}=m.sample(defaults,t)
      if (t>4000) {
        low=Math.min(low,yaw)
        high=Math.max(high,yaw)
      }
    }
    assert(low>.299 && high<.301,'latency '+latency+' ms: yaw '+low+' to '+high)
  }
})
test('one report without a face does not move the pose',()=>{
  for (const latency of [30,80,130]) {
    const m=new Motion()
    m.setFace(neutral(),0)
    const period=Math.max(1000/15,latency)
    let capture=10, count=0, low=Infinity
    for (let t=0;t<8000;t+=1000/30) {
      for (;capture+latency<=t;capture+=period) m.setFace(++count%10 ? {...neutral(),yaw:.3} : null,capture)
      const {yaw}=m.sample(defaults,t)
      if (t>4000) low=Math.min(low,yaw)
    }
    assert(low>.299,'latency '+latency+' ms: yaw fell to '+low)
  }
})
test('two reports without a face relax the pose, a stalled detector after one second',()=>{
  const m=new Motion()
  m.setFace(neutral(),0)
  m.sample(defaults,0)
  m.setFace({...f,x:.3},100)
  assert.equal(m.faceAge(900),800)
  assert(m.sample(defaults,900).x>.29)
  assert.equal(m.faceAge(1101),null)
  assert(m.sample(defaults,2000).x<.01)
  m.setFace({...f,x:.3},2100)
  assert(m.sample(defaults,2200).x>.2)
  m.setFace(null,2200)
  assert.equal(m.faceAge(2250),150)
  m.setFace(null,2270)
  assert.equal(m.faceAge(2270),null)
  assert(m.sample(defaults,2800).x<.01)
  m.setFace({...f,x:.3},2900)
  assert.equal(m.faceAge(3200),300)
})
test('centering uses the mean of a new window and preserves the last valid origin',()=>{
  const m=new Motion()
  m.center(0,ok=>assert(ok))
  m.setFace({...f,x:.1},100)
  m.setFace({...f,x:.3},400)
  assert(Math.abs(m.sample(defaults,500).x-.1)<1e-6)
  m.center(600,ok=>assert(!ok))
  m.sample(defaults,3600)
  m.setFace({...f,x:.2},3700)
  assert(m.sample(defaults,3700).x<.001)
})
test('source switches constrain permissions',()=>{
  const off={...defaults,head:'off',blink:'auto',face:'off',mouth:'off'}
  assert.deepEqual(needs(off),{video:false,audio:false})
  assert.deepEqual(needs({...off,mouth:'mic'}),{video:false,audio:true})
  assert.deepEqual(needs({...defaults,mouth:'camera'}),{video:true,audio:false})
})

test('a slow camera can complete calibration without an unbounded wait',()=>{
  const m=new Motion()
  let ok:boolean|undefined
  m.center(0,result=>{ok=result})
  m.setFace(f,250)
  m.sample(defaults,550)
  assert.equal(ok,undefined)
  m.setFace(f,900)
  m.sample(defaults,950)
  assert.equal(ok,true)
  m.center(1000,result=>{ok=result})
  m.sample(defaults,4000)
  assert.equal(ok,false)
})
