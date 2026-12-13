// Render deterministic avatar frames from the same controller used by the site.
import { build } from 'vite'
import { chromium } from 'playwright-core'
import { join } from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { replay } from './replay.mjs'

const [dir,model]=process.argv.slice(2)
const out='experiments/render'
const frames=join(dir,'frames')
mkdirSync(frames,{recursive:true})
await build({configFile:false,base:'./',publicDir:false,build:{outDir:out,rollupOptions:{
  input:'src/avatar.ts',preserveEntrySignatures:'strict',output:{entryFileNames:'avatar.js'}
}}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try {
  const p=await browser.newPage()
  await p.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<input type=file><canvas width=512 height=288></canvas>'})
    return route.fulfill({path:join(out,path)})
  })
  await p.goto('https://memelium.test/')
  await p.setInputFiles('input',model)
  await p.evaluate(async()=>{
    const {AvatarView}=await import('/avatar.js')
    const canvas=document.querySelector('canvas')
    window.view=new AvatarView(canvas)
    await view.load(document.querySelector('input').files[0])
    view.configure(512,288,94,0)
  })
  for (const [name,seconds] of [['kana',6],['james480',12],['Smiling',3],['Surprised480',3],['Blinking480',3],['astronaut',4]]) {
    if (process.argv.length>4 && !process.argv.slice(4).includes(name)) continue
    const rows=replay(dir,name,seconds)
    writeFileSync(join(frames,name+'.json'),JSON.stringify(rows))
    await p.evaluate(name=>window.view.configure(512,288,name==='astronaut'?76:name==='james480'?86:94,0),name)
    for(const [i,row] of rows.entries()) {
      if(i%2)continue
      const png=await p.evaluate(pose=>{
        window.view.renderAt(pose,1/15)
        return document.querySelector('canvas').toDataURL().split(',')[1]
      },row.pose)
      writeFileSync(join(frames,name+'-'+i/2+'.png'),Buffer.from(png,'base64'))
    }
    console.log(name,seconds*15,'frames')
  }
} finally {await browser.close()}
