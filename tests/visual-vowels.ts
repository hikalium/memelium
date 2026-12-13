import {readFileSync} from 'node:fs'
import {mapFace} from '../src/face.ts'
import {Motion} from '../src/motion.ts'
import {defaults} from '../src/settings.ts'

const rows=readFileSync(new URL('./fixtures/visual-vowels.csv',import.meta.url),'utf8').trim().split('\n').slice(1)
const matrix=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-50,1]

export function visualVowels(mic=false) {
  let motion=new Motion()
  let previous=''
  return rows.map(row=>{
    const [take,label,...values]=row.split(',')
    if (previous && take!==previous) motion=new Motion()
    previous=take
    const [ms,lip,width,depth,jawOpen,mouthClose,mouthPucker,mouthFunnel,smile,stretch]=values.map(Number)
    const gaps={lip,width,depth,left:.27,right:.27}
    const scores={jawOpen,mouthClose,mouthPucker,mouthFunnel,mouthSmileLeft:smile,
      mouthSmileRight:smile,mouthStretchLeft:stretch,mouthStretchRight:stretch}
    const face=mapFace({matrix,scores,gaps})!
    motion.setFace(face,ms)
    if (mic) motion.setVoice({open:0,confidence:0,vowels:[1,0,0,0,0]},ms)
    const pose=motion.sample(defaults,ms)
    return {take,label,ms,pose,face}
  })
}
