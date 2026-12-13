import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { analyze } from '../src/audio.ts'
import { Motion } from '../src/motion.ts'
import { defaults } from '../src/settings.ts'

const letters='aiueo'
const dominant=(values:number[]) => values.indexOf(Math.max(...values))

test('silence, DC offset and low-level noise keep the mouth closed', () => {
  const samples=new Float32Array(640)
  for (const offset of [0,0.2,0.5]) {
    for (let i=0; i<samples.length; i++) samples[i]=offset+Math.sin(i)*0.003
    assert.equal(analyze(samples,16000).open,0,`Mouth opened at offset ${offset}`)
  }
})

// Original synthetic vocal tract fixture. An impulse train is filtered by
// three resonators. Use different formants and pitches from the field data.
function resonatedVoice(rate:number,pitch:number,resonances:number[]) {
  const wave=new Float32Array(rate/5)
  for (let t=0; t<wave.length; t+=rate/pitch) wave[Math.floor(t)]=1
  for (const hz of resonances) {
    const r=Math.exp(-Math.PI*85/rate)
    const a=2*r*Math.cos(2*Math.PI*hz/rate)
    for (let i=2; i<wave.length; i++) wave[i]+=a*wave[i-1]-r*r*wave[i-2]
  }
  const peak=wave.reduce((n,x)=>Math.max(n,Math.abs(x)),0)
  return wave.map(v=>v/peak*0.5)
}

test('ten synthetic pitches per vowel at common microphone sample rates', t => {
  const formants=[[810,1400,2700],[280,2200,3050],[330,1480,2430],[530,1900,2600],[470,960,2650]]
  for (const rate of [16000,44100,48000]) {
    const counts=formants.map((resonances,i) => {
      let correct=0
      for (let pitch=100; pitch<=235; pitch+=15) {
        const voice=analyze(resonatedVoice(rate,pitch,resonances),rate)
        if (voice.open>0.1 && dominant(voice.vowels)===i) correct++
      }
      return correct
    })
    t.diagnostic(JSON.stringify({rate,correctOutOfTen:counts}))
    assert(counts.every(n=>n>=7),`Expected at least 7/10 correct per vowel at ${rate} Hz, got ${counts}`)
  }
})

interface Event { roman:string; startMs:number; endMs:number }
const dataDir=new URL('../third_party/audio/',import.meta.url)
const {events}:{events:Event[]}=JSON.parse(readFileSync(new URL('kana.json',dataDir),'utf8'))
const wav=readFileSync(new URL('kana.wav',dataDir))
assert.equal(wav.readUInt32LE(24),16000)
assert.equal(wav.readUInt16LE(22),1)
assert.equal(wav.readUInt16LE(34),16)
assert.equal(wav.toString('ascii',36,40),'data')
assert.equal(wav.length,44+18*16000*2)
const samples=Float32Array.from({length:18*16000},(_,i)=>wav.readInt16LE(44+2*i)/32768)

for (const gain of [1,0.5]) {
  test(`Wikimedia Japanese syllables at gain ${gain}, causal 30 fps microphone motion`, t => {
    const motion=new Motion()
    const settings={...defaults,mouth:'mic'}
    const pcm=samples.map(x=>x*gain)
    let tick=40
    const frames=Array.from({length:540},(_,i)=>{
      const ms=i*1000/30
      for (; tick<=ms; tick+=10) {
        motion.setVoice(analyze(pcm.subarray((tick-40)*16,tick*16),16000),tick)
      }
      const pose=motion.sample(settings,ms)
      return {ms,open:pose.open,vowels:pose.vowels}
    })
    const confusion=Array.from(letters,()=>Array(5).fill(0) as number[])
    const errors:string[]=[]
    const onset:number[]=[], release:number[]=[]
    assert.equal(events.length,30)
    for (const {roman,startMs,endMs} of events) {
      const active=frames.filter(f=>f.ms>=startMs-60 && f.ms<endMs+220 && f.open>=0.2)
      assert(active.length,`No opening detected for ${roman} at ${startMs} ms`)
      onset.push(active[0].ms-startMs)
      release.push(active.at(-1)!.ms+1000/30-endMs)
      // Integrate visible weight over the acoustic interval shifted one
      // display frame to account for the controller's opening time.
      const window=active.filter(f=>f.ms>=startMs+1000/30 && f.ms<endMs+1000/30)
      assert(window.length,`No overlap for ${roman} at ${startMs} ms`)
      const masses=Array.from(letters,(_,i)=>window.reduce((a,f)=>a+f.open*f.vowels[i],0))
      const expected=letters.indexOf(roman.at(-1)!), actual=dominant(masses)
      confusion[expected][actual]++
      if (actual!==expected) errors.push(roman+'@'+startMs+'->'+letters[actual])
    }
    const silent=frames.filter(f=>!events.some(e=>f.ms>=e.startMs-60 && f.ms<e.endMs+200))
    const falseOpen=silent.filter(f=>f.open>=0.2).length
    const p95=(values:number[])=>Math.round(values.map(Math.abs).sort((a,b)=>a-b)[Math.ceil(0.95*values.length)-1])
    const score={gain,correct:events.length-errors.length,errors,confusion,
      onsetAbsP95Ms:p95(onset),releaseAbsP95Ms:p95(release),silentFrames:silent.length,falseOpen}
    t.diagnostic(JSON.stringify(score))
    assert(score.correct>=24,`Expected >=24/30 correct, got ${score.correct}: ${errors}`)
    assert(score.onsetAbsP95Ms<=100,`Onset P95 exceeded 100 ms: ${score.onsetAbsP95Ms}`)
    assert(score.releaseAbsP95Ms<=180,`Release P95 exceeded 180 ms: ${score.releaseAbsP95Ms}`)
    assert.equal(falseOpen,0,`False opening in ${falseOpen}/${silent.length} quiet frames`)
  })
}
