// Analyze the real browser Worker on deterministic decoded frames without a webcam.
import { chromium } from 'playwright-core'
import { execFileSync } from 'node:child_process'
import { build } from 'vite'
import { resolve,join } from 'node:path'
import { readFileSync,writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
const dir=resolve(process.argv[2])
const out='experiments/inference-v2'
await build({configFile:false,base:'./',publicDir:false,build:{outDir:out,rollupOptions:{
  input:'src/face.ts',preserveEntrySignatures:'strict',output:{entryFileNames:'face.js'}
}}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try {
  const p=await browser.newPage()
  p.on('pageerror',e=>console.error(e))
  await p.route('**/*',r=>{
    const {pathname}=new URL(r.request().url())
    if (pathname==='/') return r.fulfill({contentType:'text/html',body:'<!doctype html>'})
    return r.fulfill({path:join(pathname.startsWith('/third_party/')?'.':out,pathname)})
  })
  await p.goto('https://memelium.test/')
  const results={}
  const names=process.argv.slice(3)
  for(const name of names.length?names:['Smiling','Blinking480','Surprised480','astronaut','james480']){
    const speech=name==='james480'
    const [w,h]=speech?[270,240]:[640,360]
    const ref=name==='astronaut'
    const data=ref?readFileSync(join(dir,name+'.png')):execFileSync('ffmpeg',[
      '-loglevel','error','-i',join(dir,name+'.webm'),'-t','12','-an','-vf',speech?'crop=270:240:0:40':'scale=640:360','-pix_fmt','rgba',
      '-fps_mode','passthrough','-f','rawvideo','-'],{maxBuffer:350e6,timeout:60000})
    const size=w*h*4
    const count=ref?120:data.length/size
    await p.evaluate(async () => {window.detector=await (await import('/face.js')).createDetector()})
    const rows=[]
    for(let i=0;i<count;i++){
      const bytes=ref?data:data.subarray(i*size,(i+1)*size)
      rows.push(await p.evaluate(async({encoded,i,ref,w,h,speech})=>{
        const buf=Uint8ClampedArray.from(atob(encoded),s=>s.charCodeAt(0))
        let bitmap, truth
        if(ref){
          const c=new OffscreenCanvas(640,360),ctx=c.getContext('2d')
          const a=2*Math.PI*i/120
          truth={x:75*Math.sin(a), y:45*Math.sin(2*a), roll:.31*Math.sin(3*a)}
          ctx.translate(320+truth.x,180-truth.y)
          ctx.rotate(-truth.roll)
          ctx.scale(1.5,1.5)
          const image=await createImageBitmap(new Blob([buf],{type:'image/png'}))
          ctx.drawImage(image,-225,-113)
          image.close()
          bitmap=c.transferToImageBitmap()
        } else bitmap=await createImageBitmap(new ImageData(buf,w,h))
        const t=performance.now()
        const face=await window.detector.detect(bitmap,i*1000/(speech?29:30))
        return {i,face,truth,ms:performance.now()-t}
      },{encoded:bytes.toString('base64'),i,ref,w,h,speech}))
    }
    await p.evaluate(()=>window.detector.close())
    results[name]=rows
    writeFileSync(join(dir,name+'.json'),JSON.stringify(rows))
    console.log(name,rows.length,rows.filter(r=>r.face).length,Math.round(performance.now()))
  }
} finally {await browser.close()}
