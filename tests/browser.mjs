import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { basename, resolve, sep } from 'node:path'

const model = process.argv[2]
assert(model, 'Pass a local VRM file as the first argument')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(30000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const root = resolve('dist') + sep
  let prefix
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    const path = resolve(root, url.pathname.slice(prefix.length) || 'index.html')
    if (url.origin !== 'https://memelium.test' || !url.pathname.startsWith(prefix) ||
        !path.startsWith(root)) {
      errors.push('Unexpected request to ' + url.origin)
      return route.abort()
    }
    return route.fulfill({path})
  })
  for (prefix of ['/', '/tools/', '/tools/memelium/test/']) {
    await page.goto('https://memelium.test' + prefix)
    assert.equal(await page.inputValue('#size'), '100')
    await page.locator('#size').press('ArrowRight')
    await page.goto('https://memelium.test' + prefix + 'index.html')
    assert.equal(await page.inputValue('#size'), '101')
  }
  await page.click('#restore')
  assert(await page.isChecked('#hair'))
  await page.uncheck('#hair')
  await page.reload()
  assert(!await page.isChecked('#hair'))
  const modelStatus = expected => page.locator('#modelStatus').filter({hasText: expected}).waitFor()
  await modelStatus('次回から自動')
  assert.equal(await page.isDisabled('#saveModel'), true)
  await page.setInputFiles('#vrm', model)
  await page.waitForSelector('#empty', {state:'hidden'})
  assert.equal(await page.textContent('#fileName'), basename(model))
  assert.equal(await page.isDisabled('#deleteModel'), true, 'Selecting a local file must not persist it')
  await page.click('#saveModel')
  await modelStatus('保存済み：' + basename(model))
  assert.equal(await page.isEnabled('#deleteModel'), true)
  assert.equal(await page.locator('[style]').count(), 0)
  // A concurrent save must invalidate even a same-name deletion prompt.
  await page.evaluate(async () => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('memelium:models')
      req.onsuccess = () => resolve(req.result)
    })
    const tx = db.transaction('avatars','readwrite')
    const store = tx.objectStore('avatars')
    const key = new URL('.', location.href).pathname
    const req = store.get(key)
    req.onsuccess = () => store.put({file:req.result.file ?? req.result, revision:crypto.randomUUID()},key)
    await new Promise((resolve,reject) => { tx.oncomplete = resolve; tx.onabort = reject })
    db.close()
  })
  page.once('dialog', dialog => dialog.accept())
  await page.click('#deleteModel')
  await page.waitForFunction(() => !document.querySelector('#saveModel').disabled)
  assert.match(await page.textContent('#modelStatus'), /別のタブ/)
  await page.selectOption('#res', '540p')
  assert.equal(await page.getAttribute('#avatar', 'width'), '960')
  await page.selectOption('#mode','alpha')
  await page.click('#clean')
  await page.waitForSelector('aside',{state:'hidden'})
  await page.keyboard.press('Escape')
  await page.waitForSelector('aside')
  const download = page.waitForEvent('download')
  await page.click('#exp')
  const file = await (await download).path()
  assert.equal((await readFile(file,'utf8')).includes(basename(model)), false, 'VRM name in settings JSON')
  await page.selectOption('#res','720p')
  await page.setInputFiles('#json', {name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
  await page.waitForFunction(() => document.querySelector('#note').textContent.includes('変更していません'))
  assert.equal(await page.inputValue('#res'),'720p')
  await page.check('#hair')
  await page.setInputFiles('#json', file)
  await page.waitForFunction(() => document.querySelector('#res').value === '540p')

  assert(!await page.isChecked('#hair'), 'JSON import must restore hair preference')
  // A separate deployment at the same origin must not restore this avatar.
  const savedPrefix = prefix
  prefix = '/tools/'
  await page.goto('https://memelium.test' + prefix)
  await modelStatus('次回から自動')
  assert.equal(await page.isVisible('#empty'), true)
  assert.equal(await page.isDisabled('#deleteModel'), true)

  // Save at index.html and restore at the directory URL.
  prefix = savedPrefix
  await page.goto('https://memelium.test' + prefix)
  await page.waitForSelector('#empty', {state:'hidden'})
  assert.equal(await page.textContent('#fileName'), basename(model))
  assert.equal(await page.isEnabled('#deleteModel'), true)
  assert.equal(await page.textContent('#track'), 'トラッキング開始')
  page.once('dialog', dialog => dialog.accept())
  await page.click('#deleteModel')
  await modelStatus('削除しました')
  assert.equal(await page.isVisible('#empty'), false, 'Deleting the stored model should keep the active view')
  await page.reload()
  await modelStatus('次回から自動')
  assert.equal(await page.isVisible('#empty'), true)
  assert.equal(await page.inputValue('#res'), '540p', 'Deleting a model must not delete settings')

  await page.addInitScript(() => {
    indexedDB.open = () => { throw new DOMException('Blocked by fixture', 'SecurityError') }
  })
  await page.reload()
  await modelStatus('手動で選択')
  assert.equal(await page.isEnabled('#vrm'), true, 'Blocked storage must still allow manual selection')
  assert.equal(await page.isDisabled('#deleteModel'), true)
  assert.deepEqual(errors, [])
  console.log('Browser checks passed')
} finally {
  await browser.close()
}
