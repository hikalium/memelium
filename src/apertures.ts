import { binocular, type Iris } from './gaze.ts'

// Distances in units of image width. Depth keeps the denominator from
// collapsing in profile, and rotation in the image plane preserves the ratios.
export interface Apertures { iris?:Iris; lip:number; width?:number; depth?:number; left:number; right:number }

export type Sample = Readonly<Record<number,{x:number;y:number;z:number}>>
export const indices = [13,14,61,291,386,374,362,263,159,145,33,133,468,473]

export function apertures(points:Sample, aspect:number):Apertures {
  function distance(i:number,j:number) {
    const a=points[i], b=points[j]
    return Math.hypot(a.x-b.x,(a.y-b.y)/aspect,a.z-b.z)
  }
  const mouth=distance(61,291)
  const span=distance(33,263)
  return {
    iris:binocular(points,aspect),
    lip:distance(13,14)/mouth,
    width:mouth/span,
    depth:(points[61].z+points[291].z-points[33].z-points[263].z)/(2*span),
    left:distance(386,374)/distance(362,263),
    right:distance(159,145)/distance(33,133),
  }
}
