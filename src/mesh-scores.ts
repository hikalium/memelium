type Frame = { points: number[][]; aspect: number }
type Reply = { scores: Record<string, number>[] } | { error: string }

// Match MediaPipe's 146-point image-space input. Only the selected x and y
// coordinates cross into the worker. No coordinates are sent to a server.
export async function meshScores(frames: Frame[], signal: AbortSignal): Promise<Record<string, number>[]> {
  signal.throwIfAborted()
  if (!frames.length) return []
  const base = new URL('./third_party/', document.baseURI).href
  const response = await fetch(base + 'face-layout.json', {signal})
  if (!response.ok) throw Error('Face layout unavailable')
  const layout: {indices:number[]; names:string[]} = await response.json()
  if (layout.indices.length !== 146 || layout.names.length !== 52) throw Error('Unexpected face layout')
  const input = new Float32Array(frames.length * 146 * 2)
  let offset = 0
  for (const {points, aspect} of frames) {
    const height = 640 / aspect
    for (const index of layout.indices) {
      const [x,y] = points[index]
      input[offset++] = Math.fround(x) * 640
      input[offset++] = Math.fround(y) * height
    }
  }
  if (!input.every(Number.isFinite)) throw Error('Invalid facial coordinates')
  signal.throwIfAborted()
  const worker = new Worker(new URL('./scores-worker.ts', import.meta.url))
  let abort: () => void = () => {}
  let timeout = 0
  try {
    return await new Promise<Record<string, number>[]>((resolve,reject) => {
      abort = () => reject(signal.reason)
      signal.addEventListener('abort', abort, {once:true})
      timeout = window.setTimeout(() => reject(Error('Face scoring timed out')), 60_000)
      worker.onerror = () => reject(Error('Face scoring worker failed'))
      worker.onmessageerror = () => reject(Error('Invalid worker response'))
      worker.onmessage = ({data}: MessageEvent<Reply>) => {
        if ('error' in data) reject(Error(data.error))
        else resolve(data.scores)
      }
      worker.postMessage({base, input, names:layout.names}, [input.buffer])
    })
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
    worker.terminate()
  }
}
