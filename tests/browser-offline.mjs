import { installDevices } from './mock-devices.mjs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, rm, readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'
import { chromium } from 'playwright-core'

const [model, portrait] = process.argv.slice(2)
assert(model, 'Pass a local VRM file as the first argument')
const prefix = '/tools/nested/memelium/'
const files = new Map()
for (const entry of await readdir('dist', {recursive:true, withFileTypes:true})) {
  if (!entry.isFile()) continue
  const path = entry.parentPath + '/' + entry.name
  files.set(path.slice('dist/'.length).replaceAll('\\','/'), await readFile(path))
}
for (const name of ['manifest.webmanifest','sw.js','index.html','third_party/mediapipe/face_landmarker.task']) {
  assert(files.has(name), 'Missing build output: ' + name)
}

const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.json':'application/json', '.webmanifest':'application/manifest+json',
  '.wasm':'application/wasm', '.png':'image/png', '.svg':'image/svg+xml', '.ico':'image/x-icon',
}
// Never serve the source tree, user files or an HTML fallback for missing assets.
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname
  const name = path === prefix ? 'index.html' : path.slice(prefix.length)
  if (!path.startsWith(prefix) || !files.has(name)) return response.writeHead(404).end()
  response.writeHead(200, {
    'Content-Type': types[extname(name)] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
  }).end(files.get(name))
})

const profile = await mkdtemp(join(tmpdir(), 'memelium-pwa-'))
const launch = () => chromium.launchPersistentContext(profile, {
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
let context = await launch()
try {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const site = 'http://127.0.0.1:' + server.address().port + prefix
  context.setDefaultTimeout(60000)
  const errors = []
  context.on('weberror', error => errors.push(error.error().message))
  const online = await context.newPage()
  await online.goto(site)
  await online.locator('#offlineStatus').filter({hasText:'オフライン使用可'}).waitFor()
  const registration = await online.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration()
    return {scope:reg?.scope, script:reg?.active?.scriptURL, state:reg?.active?.state}
  })
  assert.deepEqual(registration, {scope:site, script:site+'sw.js', state:'activated'})
  assert.equal(await online.locator('link[rel="manifest"]').evaluate(link => link.href),
    site+'manifest.webmanifest')
  const session = await context.newCDPSession(online)
  const {installabilityErrors} = await session.send('Page.getInstallabilityErrors')
  assert.deepEqual(installabilityErrors, [])
  assert.equal((await session.send('Page.getAppId')).appId, site)
  await context.close()

  // Chromium workers can have a separate network stack. Stop the origin too.
  server.close()
  server.closeAllConnections()
  context = await launch()
  context.setDefaultTimeout(60000)
  context.on('weberror', error => errors.push(error.error().message))
  await context.setOffline(true)
  const offline = await context.newPage()
  if (portrait) await offline.addInitScript(installDevices, (await readFile(portrait)).toString('base64'))
  for (const path of ['', 'index.html']) {
    const response = await offline.goto(site+path)
    assert(response?.ok() && response.fromServiceWorker(), 'Offline navigation failed: ' + site+path)
    await offline.locator('#offlineStatus').filter({hasText:'オフライン使用可'}).waitFor()
    assert.equal(await offline.evaluate(() => navigator.onLine), false)
    assert(await offline.isVisible('#empty'), 'Expected an empty preview on offline startup')
  }

  // A navigation fallback can return a successful HTML response for a missing
  // worker or model. Compare bytes of every file, including lazy dependencies.
  for (const [name, bytes] of files) {
    if (name === 'sw.js') continue
    const digest = await offline.evaluate(async path => {
      const result = await fetch(path, {signal:AbortSignal.timeout(15000)})
      if (!result.ok) throw Error(path + ' returned HTTP ' + result.status)
      const hash = await crypto.subtle.digest('SHA-256', await result.arrayBuffer())
      return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('')
    }, name)
    assert.equal(digest, createHash('sha256').update(bytes).digest('hex'), 'Offline file: ' + name)
  }
  const manifest = JSON.parse(files.get('manifest.webmanifest').toString())
  assert(manifest.name || manifest.short_name, 'Manifest must name the application')
  assert.equal(new URL(manifest.scope ?? './', site).href, site)
  assert([site, site+'index.html'].includes(new URL(manifest.start_url, site).href),
    'Manifest start_url must launch the offline app')
  assert(manifest.icons?.length, 'Manifest must declare icons')
  for (const icon of manifest.icons) {
    const url = new URL(icon.src, site).href
    assert(url.startsWith(site) && files.has(url.slice(site.length)), 'Missing local icon: ' + url)
  }
  await offline.selectOption('#res','540p')
  await offline.setInputFiles('#vrm', model)
  await offline.waitForSelector('#empty', {state:'hidden'})
  assert.equal(await offline.textContent('#fileName'), basename(model))
  assert(await offline.isVisible('#avatar'), 'Expected a visible offline avatar canvas')
  assert.equal(await offline.locator('[style]').count(), 0)
  if (portrait) {
    await offline.click('#track')
    await offline.locator('#trackingStatus').filter({hasText:'顔を検出'}).waitFor()
    await offline.waitForFunction(() => probe.voice, null, {polling:100})
    await offline.click('#meshPanel summary')
    await offline.click('#meshRecord')
    await offline.waitForFunction(() =>
      parseInt(document.querySelector('#meshStatus').textContent.match(/(\d+)フレーム/)?.[1]) >= 3,
      null, {polling:100})
    await offline.click('#meshRecord')
    const download = offline.waitForEvent('download')
    await offline.click('#meshExport')
    await offline.click('#track')
    await offline.setInputFiles('#recording', await (await download).path())
    await offline.waitForSelector('#playerControls')
    await offline.click('#next')
    assert.match(await offline.textContent('#frameNumber'), /^2 \//)
    console.log('Offline camera, microphone, capture and replay passed')
  }
  assert.deepEqual(errors, [])
  console.log('Offline startup, manifest, VRM and', files.size-1, 'cached files passed')
} finally {
  if (server.listening) server.close()
  server.closeAllConnections()
  await context.close()
  await rm(profile,{recursive:true,force:true})
}
