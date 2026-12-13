import type { Voice } from './signals'

// Approximate Japanese vowel resonances in Hz, in VRM order (aa, ih, ou, ee, oh).
// Widths are tolerances on F1 and F2. These are not speaker-specific measurements.
const resonances = [
  {f1:765, f2:1350, width1:145, width2:280},
  {f1:295, f2:2280, width1:95, width2:240},
  {f1:320, f2:1510, width1:105, width2:300},
  {f1:550, f2:1940, width1:120, width2:245},
  {f1:465, f2:915, width1:120, width2:210},
]
const frameSize = 320 // 40 ms at 8 kHz
const windowShape = Float64Array.from({length:frameSize},
  (_,i) => 0.54 - 0.46 * Math.cos(2*Math.PI*i/(frameSize-1)))
const clamp = (x:number) => Math.max(0,Math.min(1,x))
const quiet = (): Voice => ({open:0, vowels:[0.2,0.2,0.2,0.2,0.2], confidence:0})

// Estimate the vocal tract envelope with an order-10 autoregressive model.
// Solve the autocorrelation system with the Levinson-Durbin recurrence.
function formants(frame: Float64Array) {
  const ac = new Float64Array(11)
  for (let lag=0; lag<ac.length; lag++) {
    for (let j=lag; j<frame.length; j++) ac[lag] += frame[j]*frame[j-lag]
  }
  const coefficients = new Float64Array(ac.length)
  coefficients[0] = 1
  let error = ac[0]*1.0001 + 1e-15
  for (let n=1; n<ac.length; n++) {
    let residual = ac[n]
    for (let j=1; j<n; j++) residual += coefficients[j]*ac[n-j]
    const reflection = -residual/error
    for (let j=1; j*2<=n; j++) {
      const old = coefficients[j]
      coefficients[j] += reflection * coefficients[n-j]
      if (j*2!==n) coefficients[n-j] += reflection * old
    }
    coefficients[n] = reflection
    error *= 1-reflection*reflection
  }
  // Minima of the prediction filter magnitude correspond to formants.
  const bins = new Float64Array(64)
  for (let k=0; k<bins.length; k++) {
    const radians = 2*Math.PI*k*50/8000
    let re=1, im=0
    for (let j=1; j<coefficients.length; j++) {
      re += coefficients[j]*Math.cos(radians*j)
      im += coefficients[j]*Math.sin(radians*j)
    }
    bins[k] = re*re + im*im
  }
  const peaks: number[] = []
  for (let k=4; k<bins.length-2; k++) {
    if (bins[k]>=bins[k-1] || bins[k]>bins[k+1]) continue
    // A shallow ripple in the valley before F2 is not a separate formant.
    if (bins[k-2]>bins[k]*1.06 && bins[k+2]>bins[k]*1.06) peaks.push(k*50)
  }
  return peaks
}

// Normalized autocorrelation at plausible voice periods, for rejecting noise.
function periodicity(signal: Float64Array) {
  let best=0
  for (let lag=20; lag<=105; lag+=2) {
    let cross=0, power=0
    for (let i=lag; i<signal.length; i+=2) {
      const a=signal[i], b=signal[i-lag]
      cross+=a*b
      power+=a*a+b*b
    }
    best=Math.max(best,2*cross/(power+1e-12))
  }
  return best
}

// Analyze the last 40 ms, mono floating-point PCM. Window ends at capture time.
export function analyze(samples:Float32Array, rate:number):Voice {
  const count = Math.round(rate*0.04)
  if (!Number.isFinite(rate) || rate<8000 || samples.length<count) return quiet()
  const signal = new Float64Array(frameSize)
  let power=0, mean=0
  const start=samples.length-count
  let j=start
  for (let i=0; i<frameSize; i++) {
    const end=start+Math.round((i+1)*count/frameSize)
    const span=end-j
    let sum=0
    while (j<end) sum+=samples[j++]
    signal[i]=sum/span
    mean+=signal[i]/frameSize
  }
  for (let i=0; i<frameSize; i++) {
    signal[i]-=mean
    power+=signal[i]**2
  }
  const level=Math.sqrt(power/frameSize)
  if (!Number.isFinite(level) || level<0.004) return quiet()
  const voiced=clamp((periodicity(signal)-0.23)/0.45)
  if (!voiced) return quiet()
  const open=clamp(Math.log(level/0.004)/Math.log(30))*Math.sqrt(voiced)
  for (let i=frameSize-1; i>=0; i--) {
    signal[i]=(signal[i]-(i ? signal[i-1]*0.96 : 0))*windowShape[i]
  }
  const [f1,f2]=formants(signal)
  if (!f1 || !f2 || f1>1200) return {...quiet(),open:open*0.4}
  const likelihood=resonances.map(v => {
    let cost=Infinity
    // Marginalize approximately over different vocal tract lengths.
    for (const scale of [0.92,1,1.10,1.22]) {
      const a=(f1/scale-v.f1)/v.width1
      const b=(f2/scale-v.f2)/v.width2
      cost=Math.min(cost,a*a+b*b+((scale-1)/0.19)**2)
    }
    return Math.exp(-cost)
  })
  const sum=likelihood.reduce((a,b)=>a+b,0)
  const vowels=likelihood.map(x=>x/sum)
  const confidence=voiced*clamp(level/0.015)*Math.sqrt(Math.max(...likelihood))
  return {open,vowels,confidence}
}

declare const sampleRate: number
declare const currentTime: number
declare abstract class AudioWorkletProcessor {
  readonly port:MessagePort
}
declare function registerProcessor(name:string, cls: typeof AudioWorkletProcessor):void

// Imported directly by Node tests, and built as a standalone AudioWorklet by Vite.
if (typeof registerProcessor === 'function') {
  class VoiceProcessor extends AudioWorkletProcessor {
    private readonly frame=new Float32Array(Math.round(sampleRate*0.04))
    private readonly hop=Math.round(sampleRate*0.01)
    private offset=0
    process(inputs:Float32Array[][]):boolean {
      const channel=inputs[0]?.[0]
      if (!channel) return true
      for (const value of channel) {
        this.frame[this.offset++]=value
        if (this.offset===this.frame.length) {
          this.port.postMessage({time:currentTime,audio:analyze(this.frame,sampleRate)})
          this.frame.copyWithin(0,this.hop)
          this.offset-=this.hop
        }
      }
      return true
    }
  }
  registerProcessor('memelium-voice',VoiceProcessor)
}
