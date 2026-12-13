import { storageKey } from './settings'

const deviceNames = ['front', 'audio', 'back'] as const
type DeviceName = typeof deviceNames[number]
const obsCamera = /\bobs\b/i

function release(stream: MediaStream) {
  stream.getTracks().forEach(track => track.stop())
}

export function setupDevices(onChange: () => void, onBackgroundLost: () => void) {
  const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
  const selects = {
    front: el<HTMLSelectElement>('front'),
    audio: el<HTMLSelectElement>('audio'),
    back: el<HTMLSelectElement>('back'),
  }
  const key = storageKey(location.pathname) + ':devices'
  const media = navigator.mediaDevices
  const row = el('cameraRow')
  const button = el<HTMLButtonElement>('backgroundStart')
  const dialog = el<HTMLDialogElement>('confirmCamera')
  const preview = el<HTMLVideoElement>('cameraPreview')
  const background = el<HTMLVideoElement>('cameraBackground')
  const message = (text: string) => { el('deviceStatus').textContent = text }
  let devices: MediaDeviceInfo[] = []
  let faceId = ''
  let stream: MediaStream | null = null
  let request = 0
  let listing = 0
  let pending = false

  function save() {
    try {
      const ids = Object.fromEntries(deviceNames.map(name => [name, selects[name].value]))
      localStorage.setItem(key, JSON.stringify(ids))
      el('storageStatus').textContent = ''
    } catch {
      el('storageStatus').textContent = '機器の選択を保存できません。このページでのみ設定を使います。'
    }
  }

  try {
    const raw = localStorage.getItem(key)
    if (raw !== null) {
      const ids = JSON.parse(raw)
      if (!deviceNames.every(name => typeof ids?.[name] === 'string')) throw Error('Invalid device settings')
      for (const name of deviceNames) {
        if (ids[name]) selects[name].add(new Option('前回の機器を確認中', ids[name], false, true))
      }
    }
  } catch {
    el('storageStatus').textContent = '機器の選択を復元できません。使用する機器を選び直してください。'
  }

  function cameras() {
    return devices.filter(d => d.kind === 'videoinput' && d.deviceId)
  }

  function isFace(id: string) {
    return id === faceId || id === (selects.front.value || faceId || cameras()[0]?.deviceId)
  }

  function updateButton() {
    const selected = selects.back.selectedOptions[0]
    const needsPermission = !cameras().some(d => d.label)
    button.textContent = pending ? 'キャンセル' : stream ? '背景カメラを停止'
      : needsPermission ? 'カメラの使用を許可' : '映像を確認する'
    button.disabled = !pending && !stream && (!media || (!needsPermission && (!selected?.value || selected.disabled)))
    el('cameraStatus').textContent = !media ? 'カメラを利用するにはHTTPSで開いてください。'
      : pending ? 'カメラを準備しています。' : stream ? '背景カメラを使用中です。'
      : needsPermission ? '機器の一覧取得のため、一時的にカメラを起動します。'
      : !cameras().some(d => !isFace(d.deviceId) && !obsCamera.test(d.label))
        ? '顔用とは別に、背景用のカメラを接続してください。'
      : '顔用と異なるカメラを選び、映像を確認してください。'
  }

  function stopBackground() {
    request++
    pending = false
    background.hidden = true
    if (dialog.open) dialog.close()
    preview.srcObject = null
    background.srcObject = null
    if (stream) release(stream)
    stream = null
    updateButton()
  }

  function loseBackground(text: string) {
    stopBackground()
    onBackgroundLost()
    message(text + ' 単色に戻しました。')
  }

  function syncOptions() {
    for (const name of deviceNames) {
      const select = selects[name]
      const chosen = select.value
      const list = name === 'audio' ? devices.filter(d => d.kind === 'audioinput' && d.deviceId) : cameras()
      for (const opt of Array.from(select.options)) {
        if (!opt.value || list.some(d => d.deviceId === opt.value)) continue
        if (opt.value !== chosen) opt.remove()
        else {
          opt.disabled = true
          opt.text = '未接続・要再選択'
        }
      }
      list.forEach((d, index) => {
        const option = Array.from(select.options).find(o => o.value === d.deviceId) ?? new Option('', d.deviceId)
        const label = d.label || (name === 'audio' ? 'マイク ' : 'カメラ ') + (index + 1)
        const used = name === 'back' && isFace(d.deviceId)
        const description = used ? label + '（顔用）' : label
        if (option.text !== description) option.text = description
        option.disabled = used || (name !== 'audio' && obsCamera.test(d.label))
        if (!option.parentNode) select.add(option)
      })
      if (select.value !== chosen) select.value = chosen
    }
    if (stream && selects.back.selectedOptions[0]?.disabled) {
      loseBackground('背景カメラが切断されたか顔用と重複しています。')
    }
    updateButton()
  }

  async function refresh() {
    const token = ++listing
    if (!media) return
    try {
      const found = await media.enumerateDevices()
      if (listing !== token) return
      devices = found
      syncOptions()
    } catch {
      if (listing === token) message('機器の一覧を取得できません。ブラウザの使用許可を確認してください。')
    }
  }

  async function startBackground() {
    if (stream || pending) return stopBackground()
    if (row.hidden || button.disabled) return
    const token = ++request
    const enumerateOnly = !cameras().some(d => d.label)
    const id = selects.back.value
    if (!enumerateOnly && (!id || isFace(id))) return
    pending = true
    updateButton()
    message('')
    try {
      const input = await media.getUserMedia({
        audio: false,
        video: enumerateOnly ? true : {
          deviceId: {exact: id}, width: {ideal: 1280}, height: {ideal: 720}, frameRate: {max: 30},
        },
      })
      if (token !== request) return release(input)
      stream = input
      if (enumerateOnly) {
        await refresh()
        if (token === request) stopBackground()
        return
      }
      const track = input.getVideoTracks()[0]
      if (!track || track.readyState !== 'live' || track.getSettings().deviceId !== id ||
          isFace(id) || obsCamera.test(track.label)) {
        return loseBackground('背景用に別のカメラを選んでください。')
      }
      track.onended = () => {
        if (token === request) loseBackground('背景カメラが切断されました。')
      }
      preview.srcObject = input
      await preview.play()
      if (token !== request) return
      if (document.body.classList.contains('clean')) return stopBackground()
      dialog.showModal()
    } catch {
      if (token === request) loseBackground('背景カメラを開始できません。接続と許可を確認してください。')
    }
  }

  el('acceptBackground').onclick = async () => {
    if (!stream || !dialog.open) return
    const token = request
    dialog.close()
    preview.srcObject = null
    background.srcObject = stream
    try {
      await background.play()
      if (token !== request) return
      pending = false
      background.hidden = false
      updateButton()
    } catch {
      if (token === request) loseBackground('背景カメラの映像を再生できません。')
    }
  }

  dialog.oncancel = stopBackground
  el('cancelBackground').onclick = stopBackground
  button.onclick = startBackground
  for (const name of deviceNames) {
    selects[name].onchange = () => {
      if (name === 'back') stopBackground()
      save()
      syncOptions()
      if (name !== 'back') onChange()
    }
  }
  media?.addEventListener('devicechange', refresh)
  window.addEventListener('pagehide', stopBackground)
  updateButton()
  void refresh()

  return {
    refresh,
    constraints(kind: 'audio' | 'video'): MediaTrackConstraints {
      const id = (kind === 'audio' ? selects.audio : selects.front).value
      return id ? {deviceId: {exact: id}} : {}
    },
    setFaceId(id: string) {
      if (faceId === id) return
      faceId = id
      syncOptions()
    },
    setBackground(active: boolean) {
      if (row.hidden === !active) return
      row.hidden = !active
      if (!active) stopBackground()
      else void refresh()
    },
    stopBackground,
    reset() {
      stopBackground()
      faceId = ''
      for (const name of deviceNames) selects[name].value = ''
      save()
      syncOptions()
    },
  }
}
