import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import http from 'node:http'
import { join } from 'node:path'
const dir=process.argv[2]
if (!dir) throw Error('Specify an evaluation directory outside the distribution')
await mkdir(dir,{recursive:true})
http.setGlobalProxyFromEnv?.()
const commons='https://upload.wikimedia.org/wikipedia/commons/'
const clips=[
 ['Smiling.webm',commons+'b/b9/20140529_-_Smiling.webm','c7d89664aa3a68aac641160633c0e99e9f53e28eb463cbfa3c939f2b1f765cf7'],
 ['Blinking480.webm',commons+'transcoded/9/9c/20140529_-_Blinking.webm/20140529_-_Blinking.webm.480p.vp9.webm','d5b68aed5f1e5994c799520b375d91c8db1c164d9fc0a2b92aecaab75a19edd5'],
 ['Surprised480.webm',commons+'transcoded/5/57/20140529_-_Surprised.webm/20140529_-_Surprised.webm.480p.vp9.webm','531fe5cee5a3c98ec475d60071a810ad1788053be14ce16368dd7313e5b32497'],
 ['james480.webm',commons+'transcoded/1/13/James_speaking_West_Riding_Yorkshire_English.webm/James_speaking_West_Riding_Yorkshire_English.webm.480p.vp9.webm','b8625efd62830521f6bf746d0761b8b022a624563ab5f23e5018e0f7aca21099'],
 ['astronaut.png','https://raw.githubusercontent.com/scikit-image/scikit-image/v0.22.0/skimage/data/astronaut.png','88431cd9653ccd539741b555fb0a46b61558b301d4110412b5bc28b5e3ea6cb5'],
]
for (const [name,url,digest] of clips){
  const response=await fetch(url,{signal:AbortSignal.timeout(90000)})
  if(!response.ok) throw Error(name+' HTTP '+response.status)
  const bytes=new Uint8Array(await response.arrayBuffer())
  if(createHash('sha256').update(bytes).digest('hex')!==digest) throw Error(name+' checksum mismatch')
  await writeFile(join(dir,name),bytes)
  console.log('Verified '+name)
}
