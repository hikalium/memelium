import { setupInstall } from './install'
import { tracker } from './tracker'
import { ModelChanged, readModel, saveModel, deleteModel } from './model-store'
import { defaults, maxBytes, parseSettings, storageKey, type Settings } from './settings'
import type { AvatarView } from './avatar'

const el = (id: string) => document.getElementById(id)!
const input = (id: string) => el(id) as HTMLInputElement
const note = (text: string) => { el('note').textContent = text }
const key = storageKey(location.pathname)
const background = el('background') as HTMLImageElement
const canvas = el('avatar') as HTMLCanvasElement
const sheet = new CSSStyleSheet()
sheet.insertRule('#screen[data-mode="solid"], #screen[data-mode="image"], #screen[data-mode="camera"] { }')
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
const rule = sheet.cssRules[0] as CSSStyleRule
let view: AvatarView | undefined
let settings = { ...defaults }
let saveEnabled = true
let photoUrl = ''
let currentModel: File | undefined
let savedName = ''
let revision:string | undefined
let loadId = 0
let loading = false
let storing = true

function updateModelButtons() {
  input('saveModel').disabled = loading || storing || !currentModel
  input('deleteModel').disabled = loading || storing || !savedName
}

function modelStatus(text: string) {
  el('modelStatus').textContent = text
}

const inputs = tracker(()=>settings,()=>apply({...settings,mode:'solid'}))
const controls = ['size','pos','mode','color','res','head','face','blink','mouth','open','ratio','sens'] as const

function render() {
  const {size,pos,mode,color,res} = settings
  input('hair').checked = settings.hair
  view?.setHair(settings.hair)
  for (const k of controls) input(k).value = String(settings[k])
  for (const k of ['ratio','sens'] as const) el(k+'Value').textContent = settings[k] + '%'
  input('open').disabled = input('ratio').disabled = settings.mouth !== 'both'
  input('sens').disabled = !['mic','both'].includes(settings.mouth)
  inputs.sync()
  el('sizeValue').textContent = size + '%'
  el('posValue').textContent = pos + '%'
  el('screen').dataset.mode = mode
  rule.style.backgroundColor = color
  el('photoRow').hidden = mode !== 'image'
  el('colorRow').hidden = mode !== 'solid'
  background.hidden = mode !== 'image' || !photoUrl
  const height = parseInt(res,10)
  view?.configure(height*16/9, height, size, pos)
}

function apply(next: Settings, message = '') {
  settings = next
  render()
  try {
    if (!saveEnabled) throw Error('Storage disabled')
    localStorage.setItem(key, JSON.stringify(settings))
    note(message)
  } catch {
    note('設定を保存できません。JSONに書き出すか、設定を初期化してください。')
  }
}

try {
  const saved = localStorage.getItem(key)
  if (saved !== null) settings = parseSettings(saved)
} catch {
  saveEnabled = false
  note('保存設定を復元できません。初期化またはJSON読込で保存を再開できます。')
}
render()

for (const k of controls) {
  const control = input(k)
  control.oninput = () => apply({...settings, [k]: control.type === 'range' ? control.valueAsNumber : control.value})
}
input('hair').onchange = () => apply({...settings,hair:input('hair').checked})
el('restore').onclick = () => apply({...settings,size:100,pos:0})
el('defaults').onclick = () => {
  if (!confirm('設定を初期値に戻しますか？')) return
  inputs.reset()
  saveEnabled = true
  if (photoUrl) URL.revokeObjectURL(photoUrl)
  photoUrl = ''
  background.removeAttribute('src')
  input('photo').value = ''
  apply({...defaults}, '設定を初期化しました。')
}
el('exp').onclick = () => {
  const link = document.createElement('a')
  link.download = 'memelium-v1.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(settings,null,2)],{type:'application/json'}))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
el('imp').onclick = () => input('json').click()
input('json').onchange = async () => {
  const file = input('json').files?.[0]
  if (!file) return
  input('json').value = ''
  try {
    if (file.size > maxBytes) throw Error('File too large')
    const next = parseSettings(await file.text())
    inputs.stop()
    saveEnabled = true
    apply(next,'設定を読み込みました。')
  } catch {
    note('JSONの形式・値・容量（64 KiB以内）を確認してください。設定は変更していません。')
  }
}

input('photo').onchange = async () => {
  const file = input('photo').files?.[0]
  if (!file) return
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  try {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error('Unsupported image')
    await image.decode()
    if (input('photo').files?.[0] !== file) return
    if (photoUrl) URL.revokeObjectURL(photoUrl)
    photoUrl = background.src = url
    render()
    note('')
  } catch {
    input('photo').value = ''
    note('PNG・JPEG・WebPの画像を選択してください。')
  } finally {
    if (photoUrl !== url) URL.revokeObjectURL(url)
  }
}

async function load(file?: File, restoring = false) {
  if (!file) return
  if (!/\.vrm$/i.test(file.name)) return note('VRMファイルを選択してください。')
  const id = ++loadId
  loading = true
  updateModelButtons()
  note('アバターを読み込んでいます…')
  try {
    if (!view) {
      const {AvatarView} = await import('./avatar')
      if (id !== loadId) return
      view = new AvatarView(canvas)
      view.setDriver(now => playbackPose ?? inputs.pose(now))
      render()
    }
    await view.load(file)
    if (id !== loadId) return
    currentModel = file
    el('empty').hidden = true
    input('track').disabled = false
    el('fileName').textContent = file.name
    note('')
  } catch (error) {
    if (id !== loadId) return
    console.error('Avatar load failed', error)
    note(restoring ? '保存したVRMを復元できません。ファイルを選び直してください。'
      : '読み込めませんでした。VRM形式とWebGL 2の対応状況を確認してください。')
  } finally {
    if (id === loadId) {
      loading = false
      updateModelButtons()
    }
  }
}

async function restoreModel() {
  try {
    const entry = await readModel()
    if (entry === undefined) {
      modelStatus('VRMを保存すると、次回から自動で読み込みます。')
      return
    }
    revision = entry?.revision
    const saved = entry?.file
    if (!(saved instanceof File) || !/\.vrm$/i.test(saved.name)) {
      savedName = '保存データ'
      modelStatus('保存データが壊れています。削除するか、別のVRMで上書きしてください。')
      return
    }
    savedName = saved.name
    modelStatus('保存済み：' + savedName)
    // A manual file selection has priority over the startup read.
    if (loadId === 0) await load(saved, true)
  } catch {
    modelStatus('保存データを確認できません。VRMを手動で選択してください。')
  } finally {
    storing = false
    updateModelButtons()
  }
}

function storageFailure(error:unknown, message:string) {
  modelStatus(error instanceof ModelChanged
    ? '別のタブで保存内容が変わりました。変更せずに中止しました。再読み込みしてください。'
    : message)
}

input('saveModel').onclick = async () => {
  const file = currentModel
  if (!file || storing || loading) return
  if (savedName && !confirm('保存済みの「' + savedName + '」を上書きしますか？')) return
  storing = true
  updateModelButtons()
  modelStatus('このブラウザにVRMを保存しています…')
  try {
    revision = await saveModel(file, revision)
    savedName = file.name
    modelStatus('保存済み：' + savedName)
  } catch (error) {
    storageFailure(error, '保存できません。ブラウザの空き容量とサイトデータの許可を確認してください。')
  } finally {
    storing = false
    updateModelButtons()
  }
}

input('deleteModel').onclick = async () => {
  if (!savedName || storing || loading) return
  if (!confirm('このブラウザに保存した「' + savedName + '」を削除しますか？ 現在の表示は維持します。')) return
  storing = true
  updateModelButtons()
  try {
    await deleteModel(revision)
    revision = undefined
    savedName = ''
    modelStatus('保存したVRMを削除しました。')
  } catch (error) {
    storageFailure(error, '保存したVRMを削除できません。サイトデータの許可を確認してください。')
  } finally {
    storing = false
    updateModelButtons()
  }
}
void restoreModel()
input('vrm').onchange = () => {
  void load(input('vrm').files?.[0])
  input('vrm').value = ''
}
window.ondragover = event => event.preventDefault()
window.ondrop = event => {
  event.preventDefault()
  const file=event.dataTransfer?.files[0]
  if (file && /\.json$/i.test(file.name) && !document.body.classList.contains('clean')) void openPlayer(file)
  else void load(file)
}
el('clean').onclick = () => {
  if (el('empty').hidden) document.body.classList.add('clean')
  else note('先にVRMを選択してください。')
}
el('screen').ondblclick = () => document.body.classList.remove('clean')
window.onkeydown = event => {
  if (event.key === 'Escape') document.body.classList.remove('clean')
}
window.onpagehide = event => {
  exitPlayer()
  inputs.stop()
  if (event.persisted) return
  if (photoUrl) URL.revokeObjectURL(photoUrl)
  view?.dispose()
}

let playback:AbortController | undefined
let playbackPose:ReturnType<typeof inputs.pose> | undefined
function exitPlayer() {
  playback?.abort()
  playback=undefined
  playbackPose=undefined
  document.body.classList.remove('replaying')
  el('player').hidden=el('exitPlayer').hidden=el('playerControls').hidden=true
  el('frameNumber').textContent=''
}

async function openPlayer(file:File) {
  if (document.body.classList.contains('clean')) return
  exitPlayer()
  inputs.stop()
  const session=playback=new AbortController()
  document.body.classList.add('replaying')
  el('player').hidden=el('exitPlayer').hidden=false
  el('playerStatus').textContent='座標から表情を計算しています…'
  try {
    const {startPlayer}=await import('./player')
    await startPlayer(file,session.signal,pose=>{playbackPose=pose})
  } catch (error) {
    if (session.signal.aborted) return
    session.abort()
    console.warn('Recording unavailable',error instanceof Error ? error.name : 'Error')
    el('playerStatus').textContent='再生できません。memelium の座標JSON（32 MiB以内）と推定用ファイルの読み込みを確認してください。'
  }
}

el('exitPlayer').onclick=exitPlayer
el('loadRecording').onclick=()=>input('recording').click()
input('recording').onchange=()=>{
  const file=input('recording').files?.[0]
  input('recording').value=''
  if (file) void openPlayer(file)
}

setupInstall()
