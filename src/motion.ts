import { direction, type Iris } from './gaze.ts'
import type { Settings } from './settings.ts'
import type { Face, Voice, Pose } from './signals.ts'

export const neutral = (): Pose => ({
  gazeX:0,gazeY:0,yaw:0,pitch:0,roll:0,x:0,y:0,z:0,blinkLeft:0,blinkRight:0,
  smile:0,surprise:0,open:0,vowels:[1,0,0,0,0],
})
export const needs = (s: Settings) => ({
  video: [s.head,s.face,s.blink,s.mouth].includes('camera') || s.mouth==='both',
  audio: s.mouth==='mic' || s.mouth==='both',
})
const clamp = (x:number, limit=1) => Math.max(-limit,Math.min(limit,x))
const mix = (a:number,b:number,t:number) => a+(b-a)*t
const limits = { yaw: Math.PI/4, pitch: Math.PI*25/180, roll: Math.PI/6, x:.55,y:.42,z:.7 }
const axes = Object.keys(limits) as (keyof typeof limits)[]
// A detected face drives the avatar until the next report replaces it. A short
// age limit alternates between the face and the neutral pose once reports are
// further apart than the limit, and the avatar trembles. A value is up to two
// detector latencies old, so this limit holds the pose up to 500 ms of latency.
const stalledMs = 1000
// One report without a face is a flicker of the detector. Two mean it has left.
const lostReports = 2

// Keep voice shape and aperture independent. A silent or unreliable vowel must
// not pull a visible mouth toward a default vowel.
export function target(s: Settings, face:Face|null, voice:Voice|null, origin:Face, auto:number) {
  const p = neutral()
  if (face && s.head==='camera') {
    for (const axis of axes) p[axis]=clamp(face[axis]-origin[axis],limits[axis])
  }
  if (s.blink==='auto') p.blinkLeft=p.blinkRight=auto
  if (face && s.blink==='camera') {
    p.blinkLeft=face.blinkLeft
    p.blinkRight=face.blinkRight
  }
  if (face && s.face==='camera') {
    p.smile=face.smile
    p.surprise=face.surprise
  }
  const f = s.mouth==='both'||s.mouth==='camera' ? face : null
  const a = s.mouth==='both'||s.mouth==='mic' ? voice : null
  const level = a ? clamp(a.open * s.sens/60) : 0
  if (a && f) {
    const weight = s.open==='camera' ? .2 : s.open==='audio' ? .8 : .5
    const confidence = a.confidence * Math.min(1, level*8)
    const ratio = s.ratio/100
    const blend = ratio*confidence / Math.max(.0001,1-ratio+ratio*confidence)
    p.vowels=f.vowels.map((value,i)=>mix(value,a.vowels[i],blend))
    const gate = s.open==='camera' ? f.lipGate ?? 1 : 1
    p.open=mix(f.open,level*gate,weight)
  } else if (a) {
    p.open=level
    p.vowels=a.vowels
  } else if (f) {
    p.open=f.open
    p.vowels=f.vowels
  }
  return p
}

export class Motion {
  private pose=neutral()
  private centerIris?:Iris
  private lastIris=-Infinity
  private origin?:Face
  private face:Face|null=null
  private audio:Voice|null=null
  private videoTime=-Infinity
  private misses=0
  private audioTime=-Infinity
  private last=-Infinity
  private nextBlink=-Infinity
  private calibration?:{start:number,frames:Face[]}
  private result?: (ok:boolean)=>void

  setFace(face:Face|null, ms:number) {
    this.misses=face ? 0 : this.misses+1
    if (!face) return
    if (face.iris) {
      this.centerIris??=face.iris
      this.lastIris=ms
    }
    this.face=face
    this.videoTime=ms
    this.origin??=face
    const cal=this.calibration
    if (cal && ms>=cal.start && ms-cal.start<=3000 && (ms-cal.start<=500 || cal.frames.length<2) && cal.frames.length<32) cal.frames.push(face)
  }
  setVoice(voice:Voice, ms:number) {
    this.audio=voice
    this.audioTime=ms
  }
  center(ms:number, done:(ok:boolean)=>void) {
    this.calibration={start:ms,frames:[]}
    this.result=done
  }
  clear(kind:'audio'|'video'){
    if(kind==='audio') this.audio=null
    else {
      this.face=null
      this.misses=0
      this.centerIris=undefined
      this.lastIris=-Infinity
      this.origin=undefined
      this.calibration=undefined
      this.result=undefined
    }
  }
  /** Age of the camera value in use, or null when none is fresh enough. */
  faceAge(ms:number):number|null {
    const age=ms-this.videoTime
    return this.face && this.misses<lostReports && age<=stalledMs ? age : null
  }
  sample(s:Settings,ms:number):Pose {
    const dt=Math.max(0,ms-this.last)
    this.last=ms
    const cal=this.calibration
    if (cal && ms-cal.start>=500 && (cal.frames.length>=2 || ms-cal.start>=3000)) {
      const valid=cal.frames.length>=2
      if (valid) {
        const origin=neutral()
        for(const axis of axes) origin[axis]=cal.frames.reduce((n,f)=>n+f[axis],0)/cal.frames.length
        this.origin=origin
        const eyes=cal.frames.flatMap(f=>f.iris?[f.iris]:[])
        this.centerIris=eyes.length<2 ? this.face?.iris : {
          x:eyes.reduce((sum,e)=>sum+e.x,0)/eyes.length,
          y:eyes.reduce((sum,e)=>sum+e.y,0)/eyes.length,
        }
      }
      this.calibration=undefined
      this.result?.(valid)
      this.result=undefined
    }
    if(ms>this.nextBlink+180) this.nextBlink=ms+3000+4000*Math.random()
    const blink=Math.max(0,1-Math.abs(ms-this.nextBlink-90)/90)
    const face=this.faceAge(ms)===null ? null : this.face
    const audio=ms-this.audioTime<=150 ? this.audio : null
    const p=target(s,face,audio,this.origin??neutral(),blink)
    const old=this.pose
    const gain=(tau:number)=>1-Math.exp(-dt/tau)
    const tracking=s.face==='camera' && face
    const gaze=tracking && face.iris && this.centerIris ? direction(face.iris,this.centerIris) : null
    // Hold both eyes together across a blink or a short disagreement.
    const weight=gaze ? gain(36) : tracking && ms-this.lastIris<=180 ? 0 : gain(90)
    p.gazeX=mix(old.gazeX,gaze?.x??0,weight)
    p.gazeY=mix(old.gazeY,gaze?.y??0,weight)
    for (const axis of axes) p[axis]=mix(old[axis],p[axis],gain(face?42:85))
    for (const k of ['blinkLeft','blinkRight','smile','surprise'] as const) {
      p[k]=mix(old[k],p[k],gain(k.startsWith('blink')?15:50))
    }
    p.open=mix(old.open,p.open,gain(p.open>old.open?30:60))
    p.vowels=p.vowels.map((v,i)=>mix(old.vowels[i],v,gain(28)))
    this.pose=p
    return p
  }
}
