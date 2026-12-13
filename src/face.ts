import type { Face } from './signals'
import { apertures, indices, type Apertures, type Sample } from './apertures.ts'

const clamp = (n: number) => Math.min(1, Math.max(0,n))
const framePeriod = 1000 / 15

export type MeshSink = (ms:number, aspect:number, points:number[][]) => void
type Measurement = { gaps?:Apertures; points?:number[][]; matrix: number[]; scores: Record<string, number> }
type Reply = (Measurement & {sample:Sample}) | { ready: true } | { error: string } | null

/** Unmirrored. World axes point right, up, and towards the camera. */
export function mapFace(result: Measurement | null): Face | null {
  if (!result) return null
  const {matrix: m, scores} = result
  if (m.length !== 16 || !m.every(Number.isFinite)) return null
  const score = (key: string) => clamp(scores[key] ?? 0)
  const paired = (key: string) => (score(key+'Left') + score(key+'Right')) / 2
  // Downward gaze raises eyeBlink even with eyes open. Keep a dead band.
  const blink = (side: string) => clamp((score('eyeBlink'+side)-0.28) / 0.40)
  let blinkLeft = blink('Left'), blinkRight = blink('Right')
  const gaps = result.gaps
  const valid = (v:number) => Number.isFinite(v) && v >= 0
  if (gaps && valid(gaps.left) && valid(gaps.right)) {
    const {left,right} = gaps
    // Ignore mismatched confidence on a normal blink. A wink needs both
    // geometric separation and support from the corresponding eyelid score.
    const wink = (right-left > .11 && blinkLeft-blinkRight > .35) ||
                 (left-right > .11 && blinkRight-blinkLeft > .35)
    if (!wink) {
      const gap = (left+right)/2
      const pairedBlink = (blinkLeft+blinkRight)/2
      blinkLeft = blinkRight = clamp((.22-gap)/.115) * clamp(pairedBlink/.65)
    }
  }
  const jaw = score('jawOpen')
  const close = score('mouthClose')
  const pucker = score('mouthPucker')
  const funnel = score('mouthFunnel')
  const lip = gaps && valid(gaps.lip) ? gaps.lip : undefined
  const widthRatio = gaps?.width
  const geometric = lip !== undefined && widthRatio !== undefined && valid(widthRatio)
  // Pursed lips can hide the inner lip gap. A downward head tilt can also
  // trigger pucker, but puts the corners behind the outer eye line.
  const depth = gaps?.depth
  const pursed = geometric && depth !== undefined && Number.isFinite(depth)
    ? clamp((pucker-.90)/.07) * clamp((.52-widthRatio)/.04) *
      clamp(-depth/.08) * clamp((jaw-.05)/.025) * clamp(lip/.012)
    : 0
  const visible = lip === undefined ? 1 : clamp((lip-.05)/.05)
  const lipGate = Math.max(visible,pursed)
  // Lip landmarks alone can stay separated at rest. Require corroboration
  // from the jaw, but allow a small jaw motion to reveal a wider gap.
  const gapOpen = geometric ? Math.sqrt(clamp((lip-.05)/.16)) * clamp((jaw-.04)/.04) : 0
  const jawOpen = visible * clamp((jaw-.05)*6.5)
  const roundedOpen = pursed * (.48+.46*clamp((jaw-.08)/.07))
  const open = Math.max(jawOpen,gapOpen,roundedOpen) * (1-close)
  // A restrained, closed-lip smile produces weak corner displacement but
  // also activates the dimples. Use both cues on a compressive scale.
  const corners = paired('mouthSmile')
  const smile = Math.sqrt(clamp((corners + Math.min(corners, paired('mouthDimple')) - 0.025) * 2.5))
  const brows = score('browInnerUp') + paired('browOuterUp') * 0.5
  const wide = paired('eyeWide')
  const surprise = clamp((brows + wide - 0.08) * 2) * Math.max(visible,clamp(wide/.02))
  const spread = clamp(1.7 * Math.max(paired('mouthStretch'), corners))
  const shape = clamp((jaw - .055) * 2.65) * (1 - close)
  const round = geometric ? clamp((Math.max(funnel,pucker)-.38)/.45)
                          : clamp(1.45 * Math.max(funnel,pucker))
  // Use width relative to the outer eye span to distinguish a broad I
  // from E. A little E keeps the teeth apart on nearly closed I morphs.
  const broad = geometric ? clamp((widthRatio-.65)/.035) : 0
  const a = (1-round) * (geometric
    ? Math.max(clamp((.626-widthRatio)/.042),clamp((jaw-.15)/.09)) * (1-broad)
    : clamp((shape-.25)*1.6) * (1-.7*spread))
  const e = (1-round-a) * (geometric
    ? .27+.52*clamp((jaw-.07)/.05)*(1-broad)
    : clamp((shape-.10)*3))
  const o = round * (geometric ? clamp((jaw-.08)/.055) : clamp((shape-.15)*2.1))
  // MediaPipe supplies a column-major pose. Extract YXZ rotations so each
  // channel can be calibrated independently. Canonical distances are cm.
  const width = 14.4
  return {
    yaw: Math.atan2(m[8], m[10]),
    pitch: Math.atan2(-m[9], Math.hypot(m[8],m[10])),
    roll: Math.atan2(m[1],m[5]),
    x: m[12]/width, y: m[13]/width, z: (m[14] + 50)/width,
    gazeX:0, gazeY:0,
    iris:gaps && Math.min(gaps.left,gaps.right)>.115 && Math.max(blinkLeft,blinkRight)<.55
      ? gaps.iris : undefined,
    blinkLeft, blinkRight, lipGate,
    smile, surprise,
    open,
    vowels: [a,1-round-a-e,round-o,e,o],
  }
}

export interface Detector {
  /** Takes ownership of image. Timestamps must increase within one stream. */
  detect(image: ImageBitmap, timeMs: number, sink?:MeshSink): Promise<Face | null>
  close(): void
}

export async function createDetector(): Promise<Detector> {
  const worker = new Worker(new URL('./face-worker.ts', import.meta.url))
  let closed = false
  let pending: {resolve: (value: Reply) => void; reject: (error: Error) => void} | undefined
  function close(reason = new Error('Face detector closed')) {
    if (closed) return
    closed = true
    worker.terminate()
    pending?.reject(reason)
    pending = undefined
  }
  worker.onerror = event => close(new Error(event.message || 'Face worker failed'))
  worker.onmessageerror = () => close(new Error('Face worker message failed'))
  worker.onmessage = ({data}: MessageEvent<Reply>) => {
    if (data && 'error' in data) return close(new Error(data.error))
    pending?.resolve(data)
    pending = undefined
  }
  async function send(data: object, transfer: ImageBitmap[] = []) {
    if (pending || closed) {
      transfer[0]?.close()
      throw Error('Face detector unavailable')
    }
    const timeout = window.setTimeout(
      () => close(new Error('Face detector timeout')), transfer.length ? 5000 : 30000,
    )
    try {
      return await new Promise<Reply>((resolve, reject) => {
        pending = {resolve,reject}
        try {
          worker.postMessage(data,transfer)
        } catch (error) {
          transfer[0]?.close()
          close(error instanceof Error ? error : Error(String(error)))
        }
      })
    } finally {
      clearTimeout(timeout)
    }
  }
  await send({indices,base:new URL('./third_party/mediapipe', document.baseURI).href})
  return {
    close: () => close(),
    async detect(image,timeMs,sink) {
      const aspect = image.width / image.height
      const result = await send({image,timeMs,mesh:!!sink},[image])
      if (sink && result && 'points' in result && result.points) sink(timeMs,aspect,result.points)
      if (!result || !('matrix' in result)) return null
      return mapFace({matrix:result.matrix,scores:result.scores,gaps:apertures(result.sample,aspect)})
    },
  }
}

/** Only one frame is in flight; the next capture uses the newest video frame. */
export async function startFace(
  stream: MediaStream,
  emit: (face: Face | null, captureMs: number) => void,
  fail: (error: Error) => void,
  recording?: () => MeshSink | undefined,
): Promise<() => void> {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.srcObject = stream
  let detector: Detector | undefined
  let closed = false
  let timer = 0
  function stop() {
    closed = true
    clearTimeout(timer)
    video.pause()
    video.srcObject = null
    detector?.close()
  }
  async function capture() {
    if (closed || !detector) return
    const timeMs = performance.now()
    try {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        const bitmap = await createImageBitmap(video)
        if (closed) return bitmap.close()
        const face = await detector.detect(bitmap,timeMs,recording?.())
        if (closed) return
        emit(face,timeMs)
      } else {
        emit(null,timeMs)
      }
      if (!closed) timer = window.setTimeout(capture, Math.max(0, framePeriod - (performance.now()-timeMs)))
    } catch (error) {
      if (!closed) {
        stop()
        fail(error instanceof Error ? error : Error(String(error)))
      }
    }
  }
  try {
    timer = window.setTimeout(stop, 12000)
    await video.play()
    clearTimeout(timer)
    if (closed) throw Error('Camera playback timeout')
    detector = await createDetector()
    void capture()
    return stop
  } catch (error) {
    stop()
    throw error
  }
}
