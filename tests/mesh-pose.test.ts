import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mapFace } from '../src/face.ts'
import { meshMatrix } from '../src/mesh-pose.ts'

function mesh(aspect:number, x:number[], y:number[], width=.2) {
  const points:number[][] = Array.from({length:478},()=>[.5,.5,0])
  const point = (v:number[], d:number) => [
    .55 + width*d*v[0], .45 - width*d*v[1]*aspect, -width*d*v[2],
  ]
  points[234] = point(x,-.5)
  points[454] = point(x,.5)
  points[10] = point(y,.6)
  points[152] = point(y,-.6)
  return points
}

const pose = (points:number[][], aspect:number) =>
  mapFace({matrix:meshMatrix(points,aspect),scores:{}})

test('wireframe rotations follow camera axes across aspect ratios', () => {
  for (const aspect of [4/3,16/9,9/16]) {
    for (const angle of [-.5,.3]) {
      const c=Math.cos(angle), s=Math.sin(angle)
      const yaw = pose(mesh(aspect,[c,0,-s],[0,1,0]),aspect)!
      const pitch = pose(mesh(aspect,[1,0,0],[0,c,s]),aspect)!
      const roll = pose(mesh(aspect,[c,s,0],[-s,c,0]),aspect)!
      assert.ok(Math.abs(yaw.yaw-angle)<1e-6)
      assert.ok(Math.abs(pitch.pitch-angle)<1e-6)
      assert.ok(Math.abs(roll.roll-angle)<1e-6)
    }
  }
})

test('translation is measured in head widths, and a larger face is closer', () => {
  const aspect=4/3
  const far = pose(mesh(aspect,[1,0,0],[0,1,0]),aspect)!
  const near = pose(mesh(aspect,[1,0,0],[0,1,0],.4),aspect)!
  assert.ok(Math.abs(far.x-.25)<1e-6)
  assert.ok(Math.abs(far.y-.25/aspect)<1e-6)
  assert.ok(near.z > far.z)
})

test('malformed or collapsed axes have no pose', () => {
  assert.equal(pose([],1),null)
  assert.equal(pose(mesh(1,[0,0,0],[0,1,0]),1),null)
  assert.equal(pose(mesh(1,[1,0,0],[1,0,0]),1),null)
  assert.equal(pose(mesh(1,[1,0,0],[0,1,0]),NaN),null)
})
