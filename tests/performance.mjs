// A bounded, unthrottled rendering probe. Never substitute this for the full
// reference-device acceptance test with OBS, live camera and microphone.
import { chromium } from 'playwright-core'
import { resolve,sep } from 'node:path'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:process.env.SOFTWARE_GL?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:[]})
try {
  const p=await browser.newPage()
  await p.route('**/*',r=>{
    const path = new URL(r.request().url()).pathname
    const file=resolve('dist',path.slice(1)||'index.html')
    if (!file.startsWith(resolve('dist')+sep)) return r.abort()
    return r.fulfill({path:file})
  })
  await p.addInitScript(()=>{
    const frames=window.frameTimes=[]
    const original=WebGL2RenderingContext.prototype.drawElements
    let seen=false
    WebGL2RenderingContext.prototype.drawElements=function(...args){
      if(!seen){
        seen=true
        frames.push(performance.now())
        queueMicrotask(()=>{seen=false})
      }
      return original.apply(this,args)
    }
  })
  await p.goto('https://memelium.test/')
  await p.setInputFiles('#vrm',process.argv[2])
  await p.waitForSelector('#empty',{state:'hidden',timeout:60000})
  const result=await p.evaluate(async()=>{
    const canvas=document.querySelector('#avatar')
    const gl=canvas.getContext('webgl2')
    const debug=gl.getExtension('WEBGL_debug_renderer_info')
    const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unknown'
    await new Promise(r=>setTimeout(r,3000))
    window.frameTimes.length=0
    const start=performance.now()
    await new Promise(r=>setTimeout(r,15000))
    const elapsed=performance.now()-start
    const times=window.frameTimes
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    return {gpu,width:canvas.width,height:canvas.height,elapsed,frames:times.length,
      fps:times.length*1000/elapsed,p95:intervals[Math.ceil(intervals.length*.95)-1]}
  })
  console.log(result)
  assert(result.frames>=2 && result.width===1280 && result.height===720)
  if(result.fps<28||result.p95>50) {
    console.error('Rendering threshold missed in this test environment')
    process.exitCode=1
  }
} finally {await browser.close()}
