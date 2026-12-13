import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const [dir,output]=process.argv.slice(2)
const frames=join(dir,'frames')
const dest=join(dir,'video')
mkdirSync(dest,{recursive:true})
const ffmpeg=args=>execFileSync('ffmpeg',['-y','-v','error',...args],{timeout:120000})
const speech=join(dir,'james480.webm')
ffmpeg(['-i',speech,'-t','12','-vf','crop=270:240:0:40,fps=15','-start_number','0',join(dest,'source-%d.png')])
const url=file=>'data:image/png;base64,'+readFileSync(file,'base64')
const chapters=[
  ['james480','発話とアバターの同期','カメラとマイクを併用','Wikitongues  /  James speaking West Riding Yorkshire English  /  CC0'],
  ['kana','日本語の母音と開口','マイクのみ','Wikimedia Commons  /  Hakatanoshio117117  /  Public domain'],
  ['Smiling','笑顔の追跡','カメラのみ','Smiling  /  Clément Bucco-Lechat  /  CC BY-SA 3.0  /  数値のみ使用'],
  ['Surprised480','驚きの追跡','カメラのみ','Surprised  /  Clément Bucco-Lechat  /  CC BY-SA 3.0  /  数値のみ使用'],
  ['Blinking480','まばたきの追跡','カメラのみ','Blinking  /  Clément Bucco-Lechat  /  CC BY-SA 3.0  /  数値のみ使用'],
  ['astronaut','頭の移動と傾き','既知の変換量で比較','NASA  /  scikit-image astronaut  /  Public domain  /  数値のみ使用'],
]
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
let frame=0
try {
  const page=await b.newPage()
  await page.setContent('<canvas width="1152" height="648"></canvas>')
  for (const [index,chapter] of chapters.entries()) {
    const [name]=chapter
    if(process.argv[4] && process.argv[4]!==name)continue
    const rows=JSON.parse(readFileSync(join(frames,name+'.json')))
    await page.evaluate(rows=>window.rows=rows,rows)
    for(let i=0;i<rows.length/2;i++) {
      const avatar=url(join(frames,name+'-'+i+'.png'))
      const source=index===0?url(join(dest,'source-'+i+'.png')):null
      const encoded=await page.evaluate(async({i,frame,index,chapter,avatar,source})=>{
        const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
        const rows=window.rows, {pose,truth}=rows[i*2]
        const mint='#79ebc5', white='#f6f8f9', sub='#b3bfcb', gold='#ffc68a'
        const rect=(x,y,w,h,c,r=0)=>{
          g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
        }
        const text=(t,x,y,px,c=white,bold=false)=>{
          g.font=(bold?'bold ':'')+px+'px Arial,"Noto Sans CJK JP",sans-serif'
          g.fillStyle=c;g.fillText(t,x,y)
        }
        const picture=async(url,x,y,w,h)=>{
          const image=new Image()
          image.src=url
          await image.decode()
          g.drawImage(image,x,y,w,h)
        }
        rect(0,0,1152,648,'#101419')
        text('memelium',42,50,27,mint,true)
        text('VRM  /  追跡評価',216,49,17,sub)
        text('0'+(index+1)+'   /   06',1015,49,18,sub)
        text(chapter[1],40,110,34,white,true)
        text(chapter[2],766,109,20,mint)
        rect(40,142,688,387,'#b7c5e0',16)
        await picture(avatar,40,142,688,387)
        rect(752,142,360,387,'#1e252d',16)
        const bar=(label,y,value,c=mint)=>{
          text(label,776,y,18)
          text(Math.round(value*100)+'%',1028,y,18,c,true)
          rect(776,y+12,310,9,'#39434c',4)
          if(value>0)rect(776,y+12,value*310,9,c,4)
        }
        if(source) {
          await picture(source,797,155,270,240)
          bar('入力音量',430,Math.min(1,rows[i*2].rms*10),gold)
          bar('アバターの開口',486,pose.open)
        } else if(index===1){
          text('発音',776,181,17,sub)
          text('あいうえおぱぴぷぺぽ'[Math.floor(i/9)],845,190,36,white,true)
          for(let j=0;j<5;j++)bar('あいうえお'[j],232+j*48,pose.vowels[j]*pose.open)
          bar('開口',484,pose.open,gold)
        } else if(index===5){
          text('入力した移動量',776,184,17,gold)
          text('アバターの移動量',776,212,17,mint)
          rect(784,328,296,1,'#627182');rect(932,237,1,184,'#627182')
          const mark=(x,y,a,c)=>{
            g.save();g.translate(932+x*95,329-y*77);g.rotate(-a)
            g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.stroke()
            rect(-26,-2,52,4,c);g.restore()
          }
          const scale=k=>Math.max(...rows.map(r=>Math.abs(r.pose[k])))
          mark(truth.x/75,truth.y/45,truth.roll,gold)
          mark(pose.x/scale('x'),pose.y/scale('y'),pose.roll,mint)
          text('傾き   '+Math.round(truth.roll*180/Math.PI)+'°    /    '+Math.round(pose.roll*180/Math.PI)+'°',776,464,22)
          text('位置は軸ごとに最大値で正規化',776,501,16,sub)
        } else {
          const field=['','','smile','surprise','blinkLeft'][index]
          const label=['','','笑顔','驚き','左目の閉じ具合'][index]
          text('表情の強さ',776,187,19,sub)
          text(label,776,241,26,white,true)
          bar('検出値',293,rows[i*2].face[field],gold)
          bar('平滑化後',353,pose[field])
          rect(776,404,310,90,'#141a20',8)
          g.lineWidth=3;g.strokeStyle=mint;g.beginPath()
          rows.forEach((r,n)=>{if(n<=i*2)g.lineTo(779+n*305/rows.length,488-r.pose[field]*79)})
          g.stroke()
        }
        text(chapter[3],40,569,16,sub)
        text('収録用再生  /  15 fps',915,569,16,sub)
        rect(40,602,1072,5,'#384551',2)
        rect(40,602,1072*(frame+1)/465,5,mint,2)
        return canvas.toDataURL('image/jpeg',.96).split(',')[1]
      },{i,frame,index,chapter,avatar,source})
      writeFileSync(join(dest,frame+'.jpg'),Buffer.from(encoded,'base64'))
      frame++
      if(process.argv[4]) break
    }
    console.log(name,frame)
  }
} finally {await b.close()}
if (!process.argv[4]) ffmpeg(['-framerate','15','-i',join(dest,'%d.jpg'),'-i',speech,
  '-i','third_party/audio/kana.wav','-filter_complex',
  '[1:a]atrim=duration=12,asetpts=PTS-STARTPTS,aresample=48000[a];[2:a]atrim=duration=6,asetpts=PTS-STARTPTS,aresample=48000[b];[a][b]concat=n=2:v=0:a=1,apad[out]',
  '-map','0:v','-map','[out]','-t','31','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',
  '-c:a','aac','-b:a','128k','-movflags','+faststart',output])
