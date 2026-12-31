import type { Settings } from './settings'
import { Motion, needs, neutral } from './motion'
import { setupDevices } from './devices'
import { startFace } from './face'
import { meshRecorder } from './mesh-recorder'
import { startAudio } from './audio'
import { Diagnostics } from './diagnostics'

type Kind = 'video' | 'audio'
type Source = { status: string, failed?:boolean, stream?:MediaStream, release?:()=>void }

export function tracker(get:()=>Settings, restoreSolid:()=>void) {
  const recorder=meshRecorder()
  const track = document.querySelector<HTMLButtonElement>('#track')!
  const center = document.querySelector<HTMLButtonElement>('#center')!
  const status = document.getElementById('trackingStatus')!
  const devices = setupDevices(() => {
    if (running) stop('機器を変更しました。再開してください。')
  }, restoreSolid)
  const slots:Partial<Record<Kind,Source>>={}
  let running=false
  let motion=new Motion()
  let message=''
  const diagnostics=new Diagnostics()
  const started=new Date().toISOString()
  const exportLog=document.querySelector<HTMLButtonElement>('#diagnosticsExport')!
  exportLog.onclick=()=>{
    const now=performance.now()
    const log=diagnostics.report({
      exportedAt:new Date().toISOString(), pageStartedAt:started, nowMs:Math.round(now),
      userAgent:navigator.userAgent, processors:navigator.hardwareConcurrency,
      visibility:document.visibilityState, running, settings:get(),
      sources:Object.fromEntries(Object.entries(slots).map(([kind,slot])=>[kind,slot.status])),
    })
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(log)],{type:'application/json'}))
    link.download='memelium-diagnostics.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  }
  function refresh() {
    track.textContent=running?'トラッキング停止':'トラッキング開始'
    recorder.camera(!!slots.video?.release)
    center.disabled=!running||!slots.video?.release||(get().head!=='camera' && get().face!=='camera')
    const text=[slots.video?.status,slots.audio?.status,message].filter(Boolean).join(' · ')
    const next=text||(running?'自動まばたき':'停止中')
    if (status.textContent!==next) status.textContent=next
  }

  function dispose(kind:Kind) {
    const slot=slots[kind]
    delete slots[kind]
    slot?.stream?.getTracks().forEach(t=>t.stop())
    slot?.release?.()
    motion.clear(kind)
    if (kind==='video') devices.setFaceId('')
  }

  async function start(kind:Kind) {
    const video=kind==='video'
    const name=video?'カメラ':'マイク'
    const slot:Source={status:name+' 準備中'}
    slots[kind]=slot
    const current=()=>slots[kind]===slot
    function fail(error:unknown) {
      if (!current()) return
      const denied=error instanceof DOMException && error.name==='NotAllowedError'
      console.warn('Input unavailable',kind,error)
      dispose(kind)
      slots[kind]={failed:true,status:name+(denied?' 権限なし':' 利用不可')}
      if (get().blink!=='auto' && Object.values(slots).every(source=>source.failed)) {
        running=false
        message=Object.values(slots).map(source=>source.status).join(' · ')
        delete slots.audio
        delete slots.video
      }
      refresh()
    }
    try {
      if (!navigator.mediaDevices) throw Error('Media devices require HTTPS')
      const stream=await navigator.mediaDevices.getUserMedia({
        [kind]:{...devices.constraints(kind),...video?
          {width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}}:
          {channelCount:1,echoCancellation:true}},
      })
      if (!current()) return stream.getTracks().forEach(t=>t.stop())
      slot.stream=stream
      const source=stream.getTracks()[0]
      source.onended=()=>fail(Error('Device disconnected'))
      if(video) {
        if (/\bobs\b/i.test(source.label)) throw Error('OBS feedback prevented')
        devices.setFaceId(source.getSettings().deviceId??'')
      }
      void devices.refresh()
      const release=video ? await startFace(stream,(f,captured)=>{
        if (!current()) return
        motion.setFace(f,captured)
        diagnostics.detection(captured,performance.now(),f)
        slot.status=f?'顔を検出':'顔を探しています'
        refresh()
      },fail,recorder.sink) : await startAudio(stream,a=>{
        if(current()) motion.setVoice(a,performance.now())
      },fail)
      if (!current()) return release()
      slot.release=release
      slot.status=name+' 使用中'
      refresh()
    } catch(e) {fail(e)}
  }

  function sync() {
    const s=get()
    devices.setBackground(s.mode==='camera')
    if (!running) return
    const requested=needs(s)
    if(!requested.video&&!requested.audio&&s.blink!=='auto') return stop('入力元を選んでください。')
    for(const kind of ['video','audio'] as const){
      if(!requested[kind] && slots[kind]) dispose(kind)
      if(requested[kind] && !slots[kind]) void start(kind)
    }
    refresh()
  }

  function stop(reason='') {
    running=false
    dispose('audio')
    dispose('video')
    devices.stopBackground()
    motion=new Motion()
    message=reason
    refresh()
  }

  track.onclick=()=>{
    if(running) return stop()
    running=true
    message=''
    sync()
  }
  center.onclick=()=>{
    message='正面を向いてください'
    refresh()
    motion.center(performance.now(),ok=>{
      message=ok?'正面を設定しました':'顔を確認できませんでした'
      refresh()
    })
  }
  return { sync, stop, reset:()=>{stop();devices.reset()},
    pose:(now:number)=>{
      if (!running) return neutral()
      const pose=motion.sample(get(),now)
      diagnostics.frame(now,pose,motion.faceAge(now))
      return pose
    } }
}
