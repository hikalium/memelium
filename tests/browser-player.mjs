import assert from 'node:assert/strict'
import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'

const [recording,vrm]=process.argv.slice(2)
assert(recording && vrm,'Pass a 478-point JSON recording and a VRM file')
const {frames}=JSON.parse(await readFile(recording,'utf8'))
assert(frames.length>=3)
const prefix='/tools/nested/player/'
const server=await preview({base:prefix,preview:{host:'127.0.0.1',port:4178}})
const site=server.resolvedUrls.local[0]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:1360,height:850}})
  const errors=[]
  const requests=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await page.route('**/*',r=>{
    const url=r.request().url()
    requests.push(url)
    if (!url.startsWith(site) || r.request().method()!=='GET') {
      errors.push('Unexpected request '+url)
      return r.abort()
    }
    return r.continue()
  })
  await page.addInitScript(()=>{
    navigator.mediaDevices.getUserMedia=()=>{throw Error('Unexpected live input')}
    const original=requestAnimationFrame
    // Limit GPU work on SwiftShader. Do not use for performance measurements.
    window.requestAnimationFrame=cb=>setTimeout(()=>original(cb),180)
    window.cancelAnimationFrame=id=>clearTimeout(id)
  })
  await page.goto(site)
  assert(!requests.some(url=>url.includes('litert/')))
  await page.setInputFiles('#recording',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await page.getByText('再生できません。',{exact:false}).waitFor()
  await page.click('#exitPlayer')
  await page.setInputFiles('#recording',recording)
  await page.waitForSelector('#playerControls',{timeout:75000})
  assert.equal(await page.textContent('#frameNumber'),'1 / '+frames.length)
  await page.click('#next')
  assert.equal(await page.textContent('#frameNumber'),'2 / '+frames.length)
  await page.click('#prev')
  await page.selectOption('#speed','.5')
  await page.click('#play')
  await page.waitForFunction(()=>document.querySelector('#seek').valueAsNumber>300,null,{polling:100})
  await page.click('#play')
  assert.equal(await page.textContent('#play'),'再生')
  const seek=ms=>page.locator('#seek').evaluate((input,ms)=>{
    input.value=ms
    input.dispatchEvent(new Event('input'))
  },ms)
  const gap=frames.find((f,i)=>i>0 && f.tMs-frames[i-1].tMs>200)
  if (gap) {
    await seek(gap.tMs-10)
    assert.equal(await page.textContent('#frameNumber'),'検出なし')
    await page.click('#prev')
    assert.equal(await page.textContent('#frameNumber'),frames.indexOf(gap)+' / '+frames.length)
  }
  await seek(frames[0].tMs)
  await page.selectOption('#visual','solid')
  await page.waitForSelector('#surface')
  await page.selectOption('#visual','overlay')
  await page.setInputFiles('#vrm',vrm)
  await page.waitForSelector('#empty',{state:'hidden',timeout:60000})
  const testIndex=Math.min(17,frames.length-1)
  await seek(frames[testIndex].tMs)
  assert.equal(await page.textContent('#frameNumber'),(testIndex+1)+' / '+frames.length)
  console.log('Frame',testIndex,await page.textContent('#values'))
  await page.selectOption('#visual','wire')
  await page.uncheck('#hair')
  assert(!await page.isChecked('#hair'))
  await page.check('#hair')
  await page.waitForSelector('#wire')
  await page.click('#exitPlayer')
  assert(await page.isVisible('#track'))
  assert.equal(await page.textContent('#track'),'トラッキング開始')
  assert.deepEqual(errors,[])
  console.log('Playback checks passed',frames.length)
} finally {
  await browser.close()
  await server.close()
}
