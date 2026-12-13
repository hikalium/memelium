import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { analyze } from '../src/voice-worklet.ts'
import { Motion } from '../src/motion.ts'
import { defaults } from '../src/settings.ts'

export function replay(dir,name,seconds,mode='both') {
  const kana=name==='kana'
  const speech=name==='james480'
  const input=kana?[]:JSON.parse(readFileSync(join(dir,name+'.json')))
  const sound=speech||kana
  const wav=sound?execFileSync('ffmpeg',['-loglevel','error','-i',
    kana?'third_party/audio/kana.wav':join(dir,name+'.webm'),
    '-vn','-t',String(seconds),'-ar','16000','-ac','1','-f','f32le','-'],{timeout:30000}):null
  const pcm=wav?new Float32Array(wav.buffer,wav.byteOffset,wav.length/4):null
  const config={...defaults,mouth:kana?'mic':speech?mode:'camera'}
  const motion=new Motion()
  let tick=40
  let index=-1
  const frames=[]
  for(let i=0;i<seconds*30;i++) {
    const ms=i*1000/30
    const j=Math.floor(i*(speech?29:30)/30)
    // Deliver only every second capture (approximately 15 Hz).
    if (!kana && j%2===0 && index!==j) {
      index=j
      motion.setFace(input[j].face,j*1000/(speech?29:30))
    }
    if(pcm) for(;tick<=ms;tick+=10)
      motion.setVoice(analyze(pcm.subarray((tick-40)*16,tick*16),16000),tick)
    const pose=motion.sample(config,ms)
    const slice=pcm?.subarray(Math.max(0,Math.floor(ms*16)-480),Math.floor(ms*16))
    const rms=slice?.length?Math.sqrt(slice.reduce((s,x)=>s+x*x,0)/slice.length):0
    frames.push({ms,pose,rms,face:input[j]?.face,truth:input[j]?.truth})
  }
  return frames
}
