import { decodeRecording, poses } from './recording'
import { meshScores } from './mesh-scores'
import { createWireframe } from './wireframe'
import type { createMeshView } from './mesh-view'
import type { Pose } from './signals'
import { neutral } from './motion'

const byId=(id:string)=>document.getElementById(id)!
const control=(id:string)=>byId(id) as HTMLInputElement
const seconds=(t:number)=>(t/1000).toFixed(3)+' s'

export async function startPlayer(file:File, signal:AbortSignal, show:(pose:Pose)=>void) {
  if (file.size>32*1024**2) throw Error('Size')
  signal.throwIfAborted()
  const text=await file.text()
  signal.throwIfAborted()
  const frames=decodeRecording(text)
  signal.throwIfAborted()
  const canvas=byId('wire') as HTMLCanvasElement
  const solid=byId('surface') as HTMLCanvasElement
  const status=byId('playerStatus')
  const seek=control('seek')
  const play=control('play')
  const speed=control('speed')
  const mode=control('visual')
  let model:Awaited<ReturnType<typeof createMeshView>> | undefined
  const [draw,scores]=await Promise.all([createWireframe(canvas),meshScores(frames,signal)])
  signal.throwIfAborted()
  const output=poses(frames,scores)
  const end=frames.length-1
  const duration=frames[end].tMs
  const message='カメラのみの推定再生です。頭の姿勢は最初の向きを基準に近似しています。'
  let current=-1, running=false, clock=0, request=0, missing=false
  let position=frames[0].tMs
  const percent=(x:number)=>Math.round(x*100)+'%'
  function paint(i:number, gap=false) {
    const {points,aspect,tMs}=frames[i]
    current=i
    missing=gap
    const pose=gap ? neutral() : output[i]
    show(pose)
    if (!canvas.hidden) draw(gap?null:points,aspect)
    else model?.draw(gap?null:points,aspect)
    byId('frameNumber').textContent=gap?'検出なし':(i+1)+' / '+frames.length
    byId('values').textContent=gap?'顔が検出されていない区間':
      '開口 '+percent(pose.open)+'　閉眼　左 '+percent(pose.blinkLeft)+' ・ 右 '+percent(pose.blinkRight)
    byId('elapsed').textContent=seconds(gap?position:tMs)+' / '+seconds(duration)
    control('prev').disabled=!gap && i===0
    control('next').disabled=i===end
    seek.value=String(position)
  }
  function pause() {
    cancelAnimationFrame(request)
    play.textContent='再生'
    running=false
  }
  function step(i:number) {
    pause()
    position=frames[i].tMs
    paint(i)
  }
  function move(time:number) {
    position=Math.min(duration,time)
    let i=current<0||frames[current].tMs>position?0:current
    while (i<end && frames[i+1].tMs<=position) i++
    const gap=position-frames[i].tMs>150
    if (i!==current || gap!==missing || gap) paint(i,gap)
  }
  function tick(now:number) {
    move(position+Math.max(0,now-clock)*Number(speed.value))
    clock=now
    if (position>=duration) pause()
    else request=requestAnimationFrame(tick)
  }
  const opts={signal}
  play.addEventListener('click',()=>{
    if (running) return pause()
    if (current===end) step(0)
    running=true
    play.textContent='一時停止'
    clock=performance.now()
    request=requestAnimationFrame(tick)
  },opts)
  control('prev').addEventListener('click',()=>step(missing ? current : Math.max(0,current-1)),opts)
  control('next').addEventListener('click',()=>step(Math.min(end,current+1)),opts)
  seek.addEventListener('input',()=>{pause();move(seek.valueAsNumber)},opts)
  mode.addEventListener('change',async()=>{
    if (mode.value!=='wire' && !model) {
      mode.disabled=true
      try {
        const {createMeshView}=await import('./mesh-view')
        if (signal.aborted) return
        model=await createMeshView(solid)
        if (signal.aborted) return model.dispose()
      } catch {
        if (signal.aborted) return
        mode.value='wire'
        status.textContent='3Dを表示できません。ワイヤフレームに戻しました。'
      } finally {
        if (!signal.aborted) mode.disabled=false
      }
    }
    canvas.hidden=mode.value!=='wire'
    solid.hidden=!canvas.hidden
    model?.setOverlay(mode.value==='overlay')
    byId('rotateHint').hidden=solid.hidden
    paint(current,missing)
  },opts)
  signal.addEventListener('abort',()=>{
    pause()
    model?.dispose()
    draw(null,1)
  },{once:true})
  seek.min=String(position)
  seek.max=String(duration)
  speed.value='1'
  play.disabled=!end
  mode.disabled=false
  mode.value='wire'
  canvas.hidden=false
  solid.hidden=byId('rotateHint').hidden=true
  byId('playerControls').hidden=false
  status.textContent=message
  step(0)
}
