import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaults, parseSettings, storageKey } from '../src/settings.ts'

test('portable settings round trip with boundary values', () => {
  const data = {...defaults, size:130, pos:-25, mode:'image', res:'1080p', ratio:0}
  assert.deepEqual(parseSettings(JSON.stringify(data)), data)
})
test('reject malformed, incomplete, unsupported and oversized imports', () => {
  for (const patch of [{size:131},{pos:1.5},{res:'4k'},{color:['#ffffff']},{mode:'other'},
    {sens:-1},{version:2},{head:undefined},{extra:true},{ratio:'1'}]) {
    assert.throws(() => parseSettings(JSON.stringify({...defaults,...patch})))
  }
  assert.throws(() => parseSettings(' '.repeat(65536)+JSON.stringify(defaults)))
  assert.throws(() => parseSettings('{'))
})
test('storage is scoped by deployment folder', () => {
  assert.equal(storageKey('/tools/'),storageKey('/tools/index.html'))
  assert.notEqual(storageKey('/'),storageKey('/tools/'))
})
test('hair defaults to on for existing v1 settings, and off survives export',()=>{
  const legacy={...defaults,hair:undefined}
  assert.equal(parseSettings(JSON.stringify(legacy)).hair,true)
  assert.equal(parseSettings(JSON.stringify({...defaults,hair:false})).hair,false)
  assert.throws(()=>parseSettings(JSON.stringify({...defaults,hair:'off'})))
})
