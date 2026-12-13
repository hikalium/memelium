import assert from 'node:assert/strict'
import test from 'node:test'
import { decodeRecording } from '../src/recording.ts'

const points=Array.from({length:478},()=>[.5,.5,0])
points[234]=[.3,.5,0]
points[454]=[.7,.5,0]
points[10]=[.5,.2,0]
points[152]=[.5,.8,0]
const frame={points,tMs:12,aspect:4/3}
const format='mediapipe-face-478-v1'

test('only accept bounded, ordered, complete mesh frames',()=>{
  const next={...frame,tMs:80}
  assert.equal(decodeRecording(JSON.stringify({format,frames:[frame,next]})).length,2)
  for(const frames of [[],[next,frame],[frame,frame],[{...frame,tMs:60000}],
    [{...frame,aspect:0}],[{...frame,points:points.slice(1)}],
    [{...frame,points:points.map(()=>[0,0,0])}],[{...frame,points:[null,...points.slice(1)]}]]){
    assert.throws(()=>decodeRecording(JSON.stringify({format,frames})))
  }
  assert.throws(()=>decodeRecording(JSON.stringify({format:'unknown',frames:[frame]})))
})
