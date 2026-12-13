import { readFileSync } from 'node:fs'
import { poses } from '../src/recording.ts'

const rows=readFileSync(new URL('./fixtures/gaze.csv',import.meta.url),'utf8').trim().split('\n').slice(1)

// Exercise the playback path using a fixed synthetic face and only the
// recorded eye offsets. Coordinates are in units of a tenth of the image.
export function gazeClip() {
  const scores:Record<string,number>[]=[]
  const frames=rows.map(row=>{
    const [tMs,rx,ry,lx,ly,left,right,eyeBlinkLeft,eyeBlinkRight]=row.split(',').map(Number)
    const point=(x:number,y=0)=>[x/10,.5-y/10,0]
    const points=Array.from({length:478},()=>point(5))
    points[234]=point(2)
    points[454]=point(8)
    points[10]=point(5,4)
    points[152]=point(5,-4)
    points[61]=point(4,-2)
    points[291]=point(6,-2)
    points[33]=point(3)
    points[133]=point(4)
    points[159]=point(3.5,right/2)
    points[145]=point(3.5,-right/2)
    points[468]=point(3.5+rx,ry)
    points[362]=point(6)
    points[263]=point(7)
    points[386]=point(6.5,left/2)
    points[374]=point(6.5,-left/2)
    points[473]=point(6.5+lx,ly)
    scores.push({eyeBlinkLeft,eyeBlinkRight})
    return {tMs,points,aspect:1}
  })
  return poses(frames,scores)
}
