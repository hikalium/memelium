/// <reference types="vite/client" />
import type { Voice } from './signals'
import { analyze } from './voice-worklet.ts'

export { analyze }

// The worklet owns its PCM buffer. Only timestamped voice estimates leave it.
export async function startAudio(
  stream: MediaStream, emit: (audio: Voice) => void, fail: (error: Error) => void,
): Promise<() => void> {
  const context = new AudioContext({latencyHint:'interactive'})
  let node: AudioWorkletNode | undefined
  let source: MediaStreamAudioSourceNode | undefined
  let stopped = false
  function stop() {
    if (stopped) return
    stopped = true
    source?.disconnect()
    if (node) {
      node.port.onmessage = null
      node.onprocessorerror = null
      node.port.close()
      node.disconnect()
    }
    if (context.state !== 'closed') void context.close().catch(fail)
  }
  try {
    const resumed = context.resume()
    const module = import('./voice-worklet.ts?worker&url')
    const [, {default: url}] = await Promise.all([resumed,module])
    await context.audioWorklet.addModule(url)
    source = context.createMediaStreamSource(stream)
    node = new AudioWorkletNode(context,'memelium-voice',{channelCount:1,channelCountMode:'explicit'})
    node.port.onmessage = ({data}: MessageEvent<{audio:Voice, time:number}>) => {
      if (!stopped && context.currentTime - data.time <= 0.15) emit(data.audio)
    }
    node.onprocessorerror = () => {
      stop()
      fail(new Error('Audio analysis stopped unexpectedly'))
    }
    // Web Audio pulls connected nodes. The processor leaves output buffers silent.
    source.connect(node).connect(context.destination)
    return stop
  } catch (error) {
    stop()
    throw error
  }
}
