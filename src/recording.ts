import { apertures, indices, type Sample } from './apertures.ts'
import { mapFace } from './face.ts'
import { meshMatrix } from './mesh-pose.ts'
import { Motion } from './motion.ts'
import { defaults } from './settings.ts'

export interface Frame { tMs:number; points:number[][]; aspect:number }

export function decodeRecording(text:string):Frame[] {
  const data = JSON.parse(text)
  const frames:Frame[] = data?.frames
  if (data?.format!=='mediapipe-face-478-v1' || !Array.isArray(frames) ||
      !frames.length || frames.length>1200) throw Error('Invalid recording')
  let previous=-1
  for (const frame of frames) {
    const {tMs,aspect,points}=frame
    if (!Number.isInteger(tMs) || tMs<=previous || tMs>=60000 ||
        !Number.isFinite(aspect) || aspect<.1 || aspect>10 ||
        !Array.isArray(points) || points.length!==478 ||
        !points.every(p=>Array.isArray(p) && p.length===3 &&
          p.every(x=>Number.isFinite(x) && Math.abs(x)<10)) ||
        meshMatrix(points,aspect).length!==16) throw Error('Invalid frame')
    previous=tMs
  }
  return frames
}

// Cache the causal output once so scrubbing and slow playback cannot change
// the filters' time constants. There is no microphone in a mesh recording.
export function poses(frames:Frame[], scores:Record<string,number>[]) {
  const motion=new Motion()
  return frames.map(({points,aspect,tMs},i)=>{
    const sample:Sample=Object.fromEntries(indices.map(id=>{
      const [x,y,z]=points[id]
      return [id,{x,y,z}]
    }))
    const face=mapFace({scores:scores[i],matrix:meshMatrix(points,aspect),gaps:apertures(sample,aspect)})
    if (!face) throw Error('Invalid pose')
    motion.setFace(face,tMs)
    return motion.sample(defaults,tMs)
  })
}
