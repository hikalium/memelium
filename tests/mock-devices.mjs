// Use synthetic inputs with the production face detector and audio processor.
export function installDevices(png) {
  // Leave CPU time for face inference on software WebGL. This is a functional
  // test, never a measurement of the page's frame rate or tracking latency.
  window.requestAnimationFrame = callback => setTimeout(() => callback(performance.now()), 750)
  window.cancelAnimationFrame = id => clearTimeout(id)
  const state = window.probe = {
    tracks: [], calls: [], denied: [], activeWorkers: 0, voice: false, contexts: [],
  }
  const portrait = new Image()
  portrait.src = 'data:image/png;base64,' + png
  const media = navigator.mediaDevices
  media.enumerateDevices = async () => ['front', 'rear', 'OBS Virtual Camera', 'mic'].map(id => ({
    kind: id === 'mic' ? 'audioinput' : 'videoinput', deviceId: id, label: id,
  }))
  media.getUserMedia = async ({ audio, video }) => {
    if (!!audio === !!video) throw Error('Expected separate input requests')
    const id = (audio || video).deviceId?.exact || (audio ? 'mic' : 'front')
    state.calls.push(id)
    if (state.denied.includes(id)) throw new DOMException('Denied by fixture', 'NotAllowedError')
    let stream
    if (audio) {
      const ctx = new AudioContext()
      const output = ctx.createMediaStreamDestination()
      for (const frequency of [750, 1350]) {
        const oscillator = ctx.createOscillator()
        oscillator.frequency.value = frequency
        oscillator.connect(output)
        oscillator.start()
      }
      await ctx.resume()
      stream = output.stream
      const timer = setInterval(() => {
        if (!stream.active) {
          clearInterval(timer)
          void ctx.close()
        }
      }, 100)
    } else {
      await portrait.decode()
      const canvas = document.createElement('canvas')
      canvas.width = portrait.width
      canvas.height = portrait.height
      const ctx = canvas.getContext('2d')
      stream = canvas.captureStream(15)
      const timer = setInterval(() => {
        if (stream.active) ctx.drawImage(portrait, 0, 0)
        else clearInterval(timer)
      }, 65)
    }
    const track = stream.getTracks()[0]
    const original = track.getSettings.bind(track)
    track.getSettings = () => ({ ...original(), deviceId: id })
    state.tracks.push({ id, track })
    return stream
  }
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args)
      state.activeWorkers++
    }
    terminate() {
      state.activeWorkers--
      super.terminate()
    }
  }
  window.AudioWorkletNode = class extends AudioWorkletNode {
    constructor(...args) {
      super(...args)
      state.contexts.push(this.context)
      this.port.addEventListener('message', ({ data }) => {
        if (data.audio?.open > 0 && data.audio.vowels?.length === 5) state.voice = true
      })
    }
  }
}
