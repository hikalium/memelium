import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { chromium } from 'playwright-core'

const [portrait, model] = process.argv.slice(2)
assert(portrait && model, 'Usage: node tests/browser-tracking.mjs face.png avatar.vrm')
const image = (await readFile(portrait)).toString('base64')
const root = resolve('dist') + sep
const prefix = '/tools/nested/memelium/'
const types = {
  '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css',
  '.html':'text/html', '.wasm':'application/wasm',
}
// Chromium's worklet fetches can bypass Playwright route fulfillment.
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  const path = resolve(root, url.pathname.slice(prefix.length) || 'index.html')
  if (!url.pathname.startsWith(prefix) || !path.startsWith(root)) {
    return res.writeHead(404).end()
  }
  try {
    const body = await readFile(path)
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})

// Use synthetic inputs with the production face detector and audio processor.
function installDevices(png) {
  // Leave CPU time for face inference on software WebGL. This is a functional
  // test, never a measurement of the page's frame rate or tracking latency.
  window.requestAnimationFrame = callback => setTimeout(() => callback(performance.now()), 750)
  window.cancelAnimationFrame = id => clearTimeout(id)
  const state = window.probe = {
    tracks: [], calls: [], denied: [], activeWorkers: 0, voice: false, contexts: [],
  }
  const portrait = new Image()
  portrait.src = 'data:image/png;base64,' + png
  const media = navigator.mediaDevices
  media.enumerateDevices = async () => ['front', 'rear', 'OBS Virtual Camera', 'mic'].map(id => ({
    kind: id === 'mic' ? 'audioinput' : 'videoinput', deviceId: id, label: id,
  }))
  media.getUserMedia = async ({ audio, video }) => {
    if (!!audio === !!video) throw Error('Expected separate input requests')
    const id = (audio || video).deviceId?.exact || (audio ? 'mic' : 'front')
    state.calls.push(id)
    if (state.denied.includes(id)) throw new DOMException('Denied by fixture', 'NotAllowedError')
    let stream
    if (audio) {
      const ctx = new AudioContext()
      const output = ctx.createMediaStreamDestination()
      for (const frequency of [750, 1350]) {
        const oscillator = ctx.createOscillator()
        oscillator.frequency.value = frequency
        oscillator.connect(output)
        oscillator.start()
      }
      await ctx.resume()
      stream = output.stream
      const timer = setInterval(() => {
        if (!stream.active) {
          clearInterval(timer)
          void ctx.close()
        }
      }, 100)
    } else {
      await portrait.decode()
      const canvas = document.createElement('canvas')
      canvas.width = portrait.width
      canvas.height = portrait.height
      const ctx = canvas.getContext('2d')
      stream = canvas.captureStream(15)
      const timer = setInterval(() => {
        if (stream.active) ctx.drawImage(portrait, 0, 0)
        else clearInterval(timer)
      }, 65)
    }
    const track = stream.getTracks()[0]
    const original = track.getSettings.bind(track)
    track.getSettings = () => ({ ...original(), deviceId: id })
    state.tracks.push({ id, track })
    return stream
  }
  window.Worker = class extends Worker {
    constructor(...args) {
      super(...args)
      state.activeWorkers++
    }
    terminate() {
      state.activeWorkers--
      super.terminate()
    }
  }
  window.AudioWorkletNode = class extends AudioWorkletNode {
    constructor(...args) {
      super(...args)
      state.contexts.push(this.context)
      this.port.addEventListener('message', ({ data }) => {
        if (data.audio?.open > 0 && data.audio.vowels?.length === 5) state.voice = true
      })
    }
  }
}

try {
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok))
  const site = 'http://127.0.0.1:' + server.address().port + prefix
  const page = await browser.newPage()
  page.setDefaultTimeout(30000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('requestfailed', request => errors.push(request.url() + ' ' + request.failure().errorText))
  await page.context().route('**/*', route => {
    const url = route.request().url()
    if (!url.startsWith(site)) return route.abort()
    return route.continue()
  })
  await page.addInitScript(installDevices, image)
  await page.goto(site)
  const active = () => page.evaluate(() =>
    probe.tracks.filter(({ track }) => track.readyState === 'live').map(x => x.id).sort())
  const status = async text => {
    try {
      await page.locator('#trackingStatus').filter({ hasText: text }).waitFor()
    } catch (cause) {
      throw Error('Expected #trackingStatus to contain ' + text + ', got ' +
        await page.textContent('#trackingStatus') + '. Browser errors: ' + errors, { cause })
    }
  }
  const stopped = async () => {
    assert.deepEqual(await active(), [], 'All input tracks should be stopped')
    await page.waitForFunction(() => !probe.activeWorkers &&
      probe.contexts.every(context => context.state === 'closed'), null, { polling: 50 })
  }
  await page.selectOption('#mode', 'camera')
  await page.selectOption('#back', 'rear')
  assert.deepEqual(await page.evaluate(() => probe.calls), [], 'Choosing a background started a device')
  await page.reload()
  await page.waitForFunction(() => document.querySelector('#back').value === 'rear')
  assert.equal(await page.inputValue('#mode'), 'camera')
  assert.deepEqual(await page.evaluate(() => probe.calls), [], 'Saved settings started a device')
  assert.equal(await page.isDisabled('#track'), true)
  await page.selectOption('#res', '540p')
  await page.setInputFiles('#vrm', model)
  await page.waitForSelector('#empty', {state:'hidden'})
  assert.equal(await page.isDisabled('#track'), false)
  await page.evaluate(() => { probe.denied = ['front', 'mic'] })
  await page.click('#track')
  await status('カメラ 権限なし')
  await status('マイク 権限なし')
  assert.equal(await page.textContent('#track'), 'トラッキング開始')
  await stopped()

  await page.evaluate(() => { probe.denied = ['front'] })
  await page.click('#track')
  await status('カメラ 権限なし')
  await status('マイク 使用中')
  await page.waitForFunction(() => probe.voice, null, { polling: 50 })
  assert.deepEqual(await active(), ['mic'])
  await page.click('#track')
  await stopped()

  await page.evaluate(() => { probe.denied = ['mic'] })
  await page.click('#track')
  await status('マイク 権限なし')
  await status('顔を検出')
  assert.deepEqual(await active(), ['front'])
  await page.click('#meshPanel summary')
  await page.click('#meshRecord')
  assert(await page.isDisabled('#meshExport'))
  const recorded = () => page.waitForFunction(() =>
    Number(document.querySelector('#meshStatus').textContent.match(/(\d+)フレーム/)?.[1]) >= 2,
    null, {polling:100})
  await recorded()
  await page.click('#meshRecord')
  const downloaded = page.waitForEvent('download')
  await page.click('#meshExport')
  const file = await downloaded
  assert.equal(file.suggestedFilename(), 'memelium-face.json')
  const mesh = JSON.parse(await readFile(await file.path(),'utf8'))
  assert.deepEqual(Object.keys(mesh), ['format','frames'])
  assert.equal(mesh.format,'mediapipe-face-478-v1')
  assert(mesh.frames.length >= 2)
  let previous = -1
  for (const frame of mesh.frames) {
    assert.deepEqual(Object.keys(frame),['tMs','aspect','points'])
    assert(frame.tMs > previous && frame.tMs < 60000)
    previous = frame.tMs
    assert.equal(frame.aspect,1)
    assert.equal(frame.points.length,478)
    assert(frame.points.every(p => p.length===3 && p.every(Number.isFinite)))
    assert(frame.points[33][0] < frame.points[263][0])
    assert(frame.points[13][1] <= frame.points[14][1])
  }
  assert(await page.isDisabled('#meshRecord'))
  page.once('dialog',d => d.accept())
  await page.click('#meshClear')
  assert(await page.isDisabled('#meshExport'))
  await page.click('#meshRecord')
  await recorded()
  await page.selectOption('#head', 'off')
  assert(await page.isEnabled('#center'))
  await page.click('#center')
  await status('正面を設定しました')
  await page.selectOption('#head', 'camera')
  await page.evaluate(() => { probe.denied = []; probe.voice = false })
  await page.selectOption('#mouth', 'camera')
  await page.selectOption('#mouth', 'both')
  await page.waitForFunction(() => probe.voice, null, { polling: 50 })
  assert.deepEqual(await active(), ['front','mic'])
  await page.selectOption('#mouth', 'camera')
  assert.deepEqual(await active(), ['front'])
  await page.selectOption('#mouth', 'mic')
  await page.selectOption('#face', 'off')
  await page.selectOption('#blink', 'auto')
  await page.selectOption('#head', 'off')
  await status('マイク 使用中')
  assert.deepEqual(await active(), ['mic'])
  assert.equal(await page.evaluate(() => probe.activeWorkers), 0)
  assert(await page.isDisabled('#meshRecord'))
  assert(await page.isEnabled('#meshExport'))
  assert.equal(await page.textContent('#meshRecord'),'記録開始')
  assert(!await page.evaluate(()=>JSON.stringify(localStorage).includes('points')))

  for (const value of ['front','OBS Virtual Camera']) {
    assert(await page.locator('#back option[value="' + value + '"]').isDisabled(),
      'Background must exclude ' + value)
  }
  await page.click('#backgroundStart')
  await page.waitForSelector('#confirmCamera')
  assert.equal(await page.isVisible('#cameraBackground'), false)
  await page.keyboard.press('Escape')
  assert.deepEqual(await active(), ['mic'])
  await page.click('#backgroundStart')
  await page.click('#acceptBackground')
  await page.waitForSelector('#cameraBackground')
  assert.deepEqual(await active(), ['mic','rear'])
  assert.equal(await page.locator('[style]').count(), 0)
  await page.evaluate(() => {
    const { track } = probe.tracks.find(x => x.id === 'rear' && x.track.readyState === 'live')
    track.stop()
    track.dispatchEvent(new Event('ended'))
  })
  assert.equal(await page.inputValue('#mode'), 'solid', 'Losing the rear camera must restore a solid background')
  assert.deepEqual(await active(), ['mic'])
  await page.selectOption('#mode', 'camera')
  await page.click('#backgroundStart')
  await page.click('#acceptBackground')
  await page.waitForSelector('#cameraBackground')
  await page.click('#track')
  await stopped()
  assert.equal(await page.isVisible('#cameraBackground'), false)
  assert.deepEqual(errors, [])
  console.log('Tracking browser checks passed')
} finally {
  server.close()
  await browser.close()
}
