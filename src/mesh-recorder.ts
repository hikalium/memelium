import type { MeshSink } from './face'

// MediaPipe's standard topology is shared across captures. Preserve index order
// so a consumer can draw FACE_LANDMARKS_TESSELATION and the two iris contours.
type Frame = { tMs:number; aspect:number; points:number[][] }
const duration = 60_000

export function meshRecorder() {
  const button = (id:string) => document.getElementById(id) as HTMLButtonElement
  const record = button('meshRecord')
  const save = button('meshExport')
  const clear = button('meshClear')
  const panel = document.getElementById('meshPanel')!
  const status = document.getElementById('meshStatus')!
  const frames:Frame[] = []
  let available = false
  let sink:MeshSink | undefined
  let timer = 0
  let start = 0
  let note = ''

  function update() {
    record.disabled = !available || (!sink && !!frames.length)
    record.textContent = sink ? '記録停止' : '記録開始'
    save.disabled = !frames.length || !!sink
    clear.disabled = !frames.length || !!sink
    panel.toggleAttribute('data-recording', !!sink)
    if (sink) {
      const seconds = Math.floor((performance.now()-start)/1000)
      status.textContent = '記録中 · '+seconds+'秒 · '+frames.length+'フレーム'
    } else if (frames.length) {
      status.textContent = frames.length+'フレーム。次の記録は消去後に開始できます。'
    } else {
      status.textContent = note || (available ? '記録できます。' : 'カメラを使ってトラッキングを開始してください。')
    }
  }
  function stop() {
    if (!sink) return
    clearInterval(timer)
    sink = undefined
    if (!frames.length) note = '記録できませんでした。顔を検出してから再開してください。'
    update()
  }
  record.onclick = () => {
    if (sink) return stop()
    if (!available || frames.length) return
    start = performance.now()
    note = ''
    const receive:MeshSink = (ms,aspect,points) => {
      // A result may arrive after stop, including during a subsequent take.
      if (sink !== receive || ms < start || ms-start >= duration) return
      if (points.length !== 478 || !points.every(p=>p.length===3 && p.every(Number.isFinite))) return
      frames.push({tMs:Math.floor(ms-start),aspect,points})
    }
    sink = receive
    timer = window.setInterval(() => {
      if (performance.now()-start >= duration) stop()
      else update()
    }, 500)
    update()
  }
  save.onclick = () => {
    if (sink || !frames.length) return
    const blob = new Blob([JSON.stringify({format:'mediapipe-face-478-v1',frames})],{type:'application/json'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'memelium-face.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  }
  clear.onclick = () => {
    if (sink || !confirm('このページの記録を消去しますか？')) return
    frames.length = 0
    note = ''
    update()
  }
  update()
  return {
    sink:()=>sink,
    camera(ready:boolean) {
      if (available===ready) return
      available = ready
      if (!ready) stop()
      update()
    },
  }
}
