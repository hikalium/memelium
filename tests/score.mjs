import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { replay } from './replay.mjs'
const dir=process.argv[2]
const values=name=>JSON.parse(readFileSync(join(dir,name+'.json')))
const mean=xs=>xs.reduce((v,x)=>v+x,0)/xs.length
const rms=xs=>Math.sqrt(mean(xs.map(x=>x*x)))
function corr(a,b){
  const x=a.map(n=>n-mean(a)),y=b.map(n=>n-mean(b))
  return mean(x.map((n,i)=>n*y[i]))/rms(x)/rms(y)
}
const checks=[]
function check(label,actual,min) {
  console.log(label,actual,'minimum',min)
  checks.push({label,actual,min})
}
for(const name of ['Smiling','Surprised480','Blinking480','astronaut','james480']) {
  const rows=values(name)
  const times=rows.slice(1).map(r=>r.ms).sort((a,b)=>a-b)
  console.log(name,rows.length,'p95 inference ms',times[Math.ceil(times.length*.95)-1])
  check(name+' detection',rows.filter(r=>r.face).length/rows.length,.95)
}
for(const [name,field,a,b,c,d] of [['Smiling','smile',10,25,75,90],['Surprised480','surprise',15,30,70,85]]){
  const frames=values(name)
  const idle=frames.filter(r=>r.i<=a||r.i>=d&&r.i<=(a===10?99:89)).map(r=>r.face?.[field]??0)
  const active=frames.slice(b,c+1).map(r=>r.face?.[field]??0)
  console.log(field,'neutral',mean(idle),'active',mean(active))
  check(field+' mean separation',mean(active)-mean(idle),.25)
}
const blink=values('Blinking480').map(({face:f})=>f?(f.blinkLeft+f.blinkRight)/2:0)
const closed=[4,16,29,38,60,69,78,90,98,108,115,122,130,138,147,157]
const open=[13,23,35,47,65,74,84,95,102,112,119,127,134,143,152,167]
console.log('blink samples',closed.map(i=>blink[i].toFixed(2)),open.map(i=>blink[i].toFixed(2)))
check('closed recall',closed.filter(i=>blink[i]>=.5).length/16,.75)
check('open recall',open.filter(i=>blink[i]<.5).length/16,.9)
const motion=replay(dir,'astronaut',4)
for(const k of ['x','y','roll']){
  const ref=motion.map(f=>f.truth[k])
  check(k+' raw correlation',corr(ref,motion.map(f=>f.face[k])),.95)
  check(k+' avatar correlation',corr(ref,motion.map(f=>f.pose[k])),.85)
  if(k==='roll') console.log('roll RMSE deg',rms(motion.map(f=>(f.truth.roll-f.pose.roll)*180/Math.PI)))
}
for(const mode of ['camera','mic','both']){
  const frames=replay(dir,'james480',12,mode)
  const silence=frames.filter(f=>[[3609,4577],[5022,5223],[7895,9099],[11138,11447]].some(([a,b])=>f.ms>a+150&&f.ms<b-60))
  const speech=frames.filter(f=>f.rms>.03)
  const aperture=f=>f.pose.open
  const rest=mean(silence.map(aperture)),talk=mean(speech.map(aperture))
  const r=corr(frames.map(aperture),frames.map(f=>f.face.open))
  console.log(mode,'vs visual aperture',r,'silent',rest,silence.length,'voiced',talk,speech.length)
  check(mode+' speech contrast',talk-rest,.06)
  if(mode==='both') check('combined vs visual aperture',r,.65)
}
assert.deepEqual(checks.filter(c=>!(c.actual>=c.min)),[])

// At the controller's 15 Hz input cadence, score every visible blink event.
// One sample on either side and two frames of causal delay are allowed.
const driven = replay(dir,'Blinking480',175/30)
const hits=closed.filter(i=>driven.slice(Math.max(0,i-1),i+3).some(
  f=>(f.pose.blinkLeft+f.pose.blinkRight)/2 >= .5))
console.log('Driven eyelids',hits.length,'of',closed.length,'misses',closed.filter(i=>!hits.includes(i)))
assert(hits.length>=12)
