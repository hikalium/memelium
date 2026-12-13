type Edge = { start: number, end: number }

// MediaPipe enumerates triangle sides. Draw a shared side only once.
function uniqueEdges(edges: Edge[]) {
  const seen = new Set<number>()
  return edges.filter(({start, end}) => {
    const key = Math.min(start, end) * 478 + Math.max(start, end)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export async function createWireframe(canvas: HTMLCanvasElement):
  Promise<(points: number[][] | null, aspect: number) => void> {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Wireframe needs a 2D canvas')
  const url = new URL('./third_party/mediapipe/vision_bundle.mjs', document.baseURI).href
  const {FaceLandmarker: face}: typeof import('@mediapipe/tasks-vision') =
    await import(/* @vite-ignore */ url)
  const layers = [
    {edges: uniqueEdges(face.FACE_LANDMARKS_TESSELATION), color: 'rgba(121,183,214,0.43)', width: 0.85},
    {edges: face.FACE_LANDMARKS_FACE_OVAL, color: '#9ddaff', width: 1.8},
    {edges: [...face.FACE_LANDMARKS_LEFT_EYEBROW, ...face.FACE_LANDMARKS_RIGHT_EYEBROW],
      color: '#ffd184', width: 2},
    {edges: [...face.FACE_LANDMARKS_LEFT_EYE, ...face.FACE_LANDMARKS_RIGHT_EYE],
      color: '#80f6d5', width: 2.3},
    {edges: [...face.FACE_LANDMARKS_LEFT_IRIS, ...face.FACE_LANDMARKS_RIGHT_IRIS],
      color: '#defff9', width: 1.6},
    {edges: face.FACE_LANDMARKS_LIPS, color: '#ff94ad', width: 2.3},
  ]

  let scale = 0, cx = 0, cy = 0
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return (points, aspect) => {
    const {width, height} = canvas
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, width, height)
    if (!points || points.length !== 478 || !Number.isFinite(aspect) || aspect <= 0) {
      scale = 0
      return
    }
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
    for (const point of points) {
      const x = point[0] * aspect, y = point[1]
      if (!Number.isFinite(x) || !Number.isFinite(y)) return
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
    if (right <= left || bottom <= top) return
    // Smooth only the framing, not the user's blink or lip motion. Keep a
    // hard margin even if the face jumps or approaches the camera quickly.
    const fit = Math.min(width / (right - left), height / (bottom - top))
    const gain = scale ? 0.28 : 1
    scale = Math.max(fit * 0.72, Math.min(fit * 0.94, scale + (fit * 0.86 - scale) * gain))
    const halfWidth = width * 0.47 / scale, halfHeight = height * 0.47 / scale
    cx += ((left + right) / 2 - cx) * gain
    cy += ((top + bottom) / 2 - cy) * gain
    cx = Math.max(right - halfWidth, Math.min(left + halfWidth, cx))
    cy = Math.max(bottom - halfHeight, Math.min(top + halfHeight, cy))

    ctx.save()
    ctx.setTransform(scale, 0, 0, scale, width / 2 - cx * scale, height / 2 - cy * scale)
    ctx.lineCap = 'round'
    for (const layer of layers) {
      ctx.strokeStyle = layer.color
      ctx.lineWidth = layer.width / scale
      ctx.beginPath()
      for (const {start, end} of layer.edges) {
        ctx.moveTo(points[start][0] * aspect, points[start][1])
        ctx.lineTo(points[end][0] * aspect, points[end][1])
      }
      ctx.stroke()
    }
    ctx.restore()
  }
}
