import type { Face, Pose } from './signals.ts'

// Timing and pose numbers for diagnosing unstable motion after long sessions.
// No image, audio or face landmark enters this log.
const detectionLimit = 4500 // about five minutes at 15 Hz
const frameLimit = 1800 // about one minute at 30 Hz
const minuteLimit = 1440
const axes = ['yaw','pitch','roll','x','y','z'] as const
const tenth = (n:number) => Math.round(n*10)/10
const fine = (n:number) => Math.round(n*1e4)/1e4

interface Minute {
  startMs:number; detections:number; faces:number
  latencyMedianMs:number; latencyP95Ms:number; latencyMaxMs:number
  frames:number; frameMaxMs:number; untrackedFrames:number; yawTravel:number
}

export class Diagnostics {
  private readonly detections:number[][] = []
  private readonly frames:number[][] = []
  private readonly minutes:Minute[] = []
  private latencies:number[] = []
  private current?:Minute
  private lastFrame?:number
  private lastYaw = 0

  private minute(ms:number):Minute {
    const startMs = Math.floor(ms/60000)*60000
    // Frame times lag report times slightly. Never reopen an earlier minute.
    if (!this.current || startMs > this.current.startMs) {
      this.close()
      this.current = {
        startMs, detections:0, faces:0, latencyMedianMs:0, latencyP95Ms:0, latencyMaxMs:0,
        frames:0, frameMaxMs:0, untrackedFrames:0, yawTravel:0,
      }
    }
    return this.current
  }

  private close() {
    const minute = this.current
    if (!minute) return
    const sorted = this.latencies.sort((a,b)=>a-b)
    const at = (q:number) => tenth(sorted[Math.min(sorted.length-1,Math.floor(sorted.length*q))] ?? 0)
    minute.latencyMedianMs = at(.5)
    minute.latencyP95Ms = at(.95)
    minute.latencyMaxMs = at(1)
    minute.yawTravel = fine(minute.yawTravel)
    this.minutes.push(minute)
    if (this.minutes.length > minuteLimit) this.minutes.shift()
    this.latencies = []
    this.current = undefined
  }

  /** One detector report. Latency runs from the capture to the report. */
  detection(captureMs:number, reportMs:number, face:Face|null) {
    const latency = reportMs-captureMs
    const minute = this.minute(reportMs)
    minute.detections++
    if (face) minute.faces++
    this.latencies.push(latency)
    this.detections.push([tenth(captureMs),tenth(latency),face?1:0,...axes.map(k=>face?fine(face[k]):0)])
    if (this.detections.length > detectionLimit) this.detections.shift()
  }

  /** One rendered pose. faceAgeMs is null while no camera value is in use. */
  frame(ms:number, pose:Pose, faceAgeMs:number|null) {
    const minute = this.minute(ms)
    const interval = this.lastFrame === undefined ? 0 : ms-this.lastFrame
    minute.frames++
    minute.frameMaxMs = Math.max(minute.frameMaxMs,tenth(interval))
    if (faceAgeMs === null) minute.untrackedFrames++
    if (this.lastFrame !== undefined) minute.yawTravel += Math.abs(pose.yaw-this.lastYaw)
    this.lastFrame = ms
    this.lastYaw = pose.yaw
    this.frames.push([tenth(ms),faceAgeMs===null?-1:tenth(faceAgeMs),...axes.map(k=>fine(pose[k]))])
    if (this.frames.length > frameLimit) this.frames.shift()
  }

  /** The open minute appears with the latency fields of its reports so far. */
  report<Context extends Record<string,unknown>>(context:Context) {
    const open = this.current && {...this.current}
    const latencies = this.latencies
    this.close()
    const minutes = [...this.minutes]
    if (open) {
      this.minutes.pop()
      this.current = open
      this.latencies = latencies
    }
    return {
      format:'memelium-diagnostics-v1',
      ...context,
      detectionColumns:['captureMs','latencyMs','face',...axes],
      frameColumns:['ms','faceAgeMs',...axes],
      minutes,
      detections:this.detections,
      frames:this.frames,
    }
  }
}
