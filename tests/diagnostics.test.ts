import assert from 'node:assert/strict'
import test from 'node:test'
import { Diagnostics } from '../src/diagnostics.ts'
import { neutral } from '../src/motion.ts'

test('the log keeps recent samples and summarizes each minute',()=>{
  const log=new Diagnostics()
  // Two minutes of 15 Hz reports. Latency rises from 40 ms to 120 ms.
  let reports=0
  for (let i=0;i<3600;i++) {
    const ms=i*1000/30
    for (;;reports++) {
      const capture=reports*1000/15
      const latency=capture<60000 ? 40 : 120
      if (reports===1800 || capture+latency>ms) break
      log.detection(capture,capture+latency,reports%10 ? {...neutral(),yaw:.25} : null)
    }
    log.frame(ms,{...neutral(),yaw:i%2 ? .1 : .2},ms<60000 ? 50 : null)
  }
  const report=log.report({note:'context'})
  assert.equal(report.format,'memelium-diagnostics-v1')
  assert.equal(report.note,'context')
  assert.equal(report.minutes.length,2)
  const [first,second]=report.minutes
  assert.equal(first.latencyMedianMs,40)
  assert.equal(second.latencyP95Ms,120)
  assert.equal(first.faces,Math.round(first.detections*.9))
  assert.equal(first.untrackedFrames,0)
  assert.equal(second.untrackedFrames,second.frames)
  assert(Math.abs(second.yawTravel-second.frames*.1)<.2)
  assert(second.frameMaxMs>33 && second.frameMaxMs<34)
  assert.equal(report.detections.length,1798)
  assert.deepEqual(report.detections[1],[66.7,40,1,.25,0,0,0,0,0])
  assert.deepEqual(report.detections[0].slice(1,4),[40,0,0])
  assert.equal(report.frames.length,1800)
  assert.deepEqual(report.frames.at(-1),[119966.7,-1,.1,0,0,0,0,0])
  assert.equal(report.detectionColumns.length,report.detections[0].length)
  assert.equal(report.frameColumns.length,report.frames[0].length)

  // Exporting must not disturb the minute that is still open.
  const before=report.minutes.at(-1)!
  log.frame(119990,neutral(),10)
  const again=log.report({})
  assert.equal(again.minutes.length,2)
  assert.equal(again.minutes.at(-1)!.frames,before.frames+1)
  assert.equal(again.minutes.at(-1)!.latencyMedianMs,before.latencyMedianMs)
})

test('a frame stamped before the last report stays in the open minute',()=>{
  const log=new Diagnostics()
  log.frame(59000,neutral(),10)
  log.detection(59960,60000.4,null)
  log.frame(59998,neutral(),10)
  log.frame(60031,neutral(),10)
  assert.deepEqual(log.report({}).minutes.map(m=>[m.startMs,m.frames]),[[0,1],[60000,2]])
})

test('old samples leave the log',()=>{
  const log=new Diagnostics()
  for (let i=0;i<5000;i++) log.detection(i*100,i*100+30,null)
  for (let i=0;i<2000;i++) log.frame(i*33,neutral(),null)
  const report=log.report({})
  assert.equal(report.detections.length,4500)
  assert.equal(report.detections[0][0],50000)
  assert.equal(report.frames.length,1800)
})
