import assert from 'node:assert/strict'
import test from 'node:test'
import {visualVowels} from './visual-vowels.ts'

for(const mic of [false,true]) {
  test('three visible vowel sequences, '+(mic?'silent mic with camera priority':'camera only'),()=>{
    const frames=visualVowels(mic)
    const starts=frames.filter(({label},i)=>'aiueo'.includes(label)&&frames[i-1]?.label!==label)
    assert.equal(starts.map(f=>f.label).join(''),'aiueo'.repeat(3))
    for(const start of starts){
      const begin=frames.indexOf(start)
      let end=begin
      while(frames[end]?.label===start.label) end++
      const group=frames.slice(begin,end)
      const mean=group.reduce((sum,f)=>sum+f.pose.open,0)/group.length
      const weights=Array.from('aiueo',(_,i)=>group.reduce((sum,f)=>sum+f.pose.open*f.pose.vowels[i],0))
      const key=start.label+' at '+start.ms+' ms'
      assert(mean>.18,key+' mean opening '+mean)
      assert.equal('aiueo'[weights.indexOf(Math.max(...weights))],start.label,key)
    }
    for(const {ms,face,label} of frames) {
      if(label==='rest') assert.equal(face.open,0,'false opening at '+ms)
    }
  })
}
