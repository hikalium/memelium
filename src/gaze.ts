import type { Sample } from './apertures.ts'

export interface Iris { x:number; y:number }

// Measure each iris in its own canthus frame, in units of eye width.
// Order both baselines from image left to right, even on the opposite eye.
export function binocular(points:Sample, aspect:number):Iris|undefined {
  function local(a:number,b:number,c:number) {
    const start=points[a], end=points[b], iris=points[c]
    if (!start || !end || !iris) return
    const dx=end.x-start.x, dy=(end.y-start.y)/aspect
    const norm=dx*dx+dy*dy
    const u=iris.x-start.x, v=(iris.y-start.y)/aspect
    const x=(u*dx+v*dy)/norm-.5, y=(u*dy-v*dx)/norm
    if (norm>1e-9 && Math.abs(x)<.42 && Math.abs(y)<.32) return {x,y}
  }
  const r=local(33,133,468), l=local(362,263,473)
  if (!l || !r || Math.abs(l.x-r.x)>.20 || Math.abs(l.y-r.y)>.10) return
  return {x:(l.x+r.x)/2,y:(l.y+r.y)/2}
}

export function direction(current:Iris, center:Iris) {
  const dx=current.x-center.x, dy=current.y-center.y
  // In the recording horizontal excursions also lift the iris slightly.
  // Suppress only the upward component. The lower lid limits downward travel.
  const x=Math.sign(dx)*Math.max(0,Math.abs(dx)-.018)/.17
  const y=dy>0 ? Math.max(0,dy-.014-.15*Math.abs(dx))/.105
               : Math.min(0,dy+.012)/.035
  const radius=Math.max(1,Math.hypot(x,y))
  return {x:x/radius,y:y/radius}
}
