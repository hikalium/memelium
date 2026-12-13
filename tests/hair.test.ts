import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D} from 'three'
import {VRMSpringBoneJoint,VRMSpringBoneManager,type VRM} from '@pixiv/three-vrm'
import {createHair} from '../src/hair.ts'

test('VRM 0 hair with a single joint can move and reset',()=>{
  const head=new Object3D()
  const strand=new Object3D()
  strand.name='Hair_01'
  strand.position.y=-.15
  head.add(strand)
  const springs=new VRMSpringBoneManager()
  springs.addJoint(new VRMSpringBoneJoint(strand,null,{},[]))
  head.updateMatrixWorld(true)
  springs.setInitState()
  const hair=createHair({springBoneManager:springs,humanoid:{getRawBoneNode:()=>head}} as unknown as VRM)
  assert(hair)
  const rest=strand.quaternion.clone()
  hair.update(1/30,true)
  head.position.x=.01
  head.updateMatrixWorld(true)
  hair.update(1/30,true)
  assert(strand.quaternion.angleTo(rest)>.01)
  hair.update(1/30,false)
  assert(strand.quaternion.angleTo(rest)<1e-5)
})
