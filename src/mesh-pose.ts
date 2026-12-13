// A recorded mesh contains normalized image points, not the camera intrinsics
// or Face Landmarker's fitted pose. Recover a local frame under weak perspective.
// As in mapFace, axes point right, up and towards the viewer, in centimetres.
export function meshMatrix(points:number[][], aspect:number):number[] {
  if (!Number.isFinite(aspect) || aspect <= 0) return []
  const left = points[234], right = points[454]
  const top = points[10], bottom = points[152]
  for (const p of [left,right,top,bottom]) {
    if (!p || p.length !== 3 || !p.every(Number.isFinite)) return []
  }

  // Image y grows downwards. MediaPipe z increases away from the camera
  // and is scaled to the image width, just like normalized x.
  const delta = (a:number[],b:number[]) => [a[0]-b[0],(b[1]-a[1])/aspect,b[2]-a[2]]
  const cross = (a:number[],b:number[]) => [
    a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0],
  ]
  const span = delta(right,left)
  const width = Math.hypot(...span)
  if (width < 1e-6) return []
  const x = span.map(v => v/width)
  const normal = cross(x,delta(top,bottom))
  const length = Math.hypot(...normal)
  if (length < 1e-6) return []
  const z = normal.map(v => v/length)
  const y = cross(z,x)

  // Assume a 14.4 cm face width and a 63 degree vertical field of view.
  // The first frame's neutral pose cancels offsets specific to the camera.
  const scale = 14.4/width
  const focal = .5 / Math.tan(63*Math.PI/360) / aspect
  const tx = ((left[0]+right[0])/2-.5)*scale
  const ty = (.5-(left[1]+right[1])/2)*scale/aspect
  return [...x,0, ...y,0, ...z,0, tx,ty,-focal*scale,1]
}
