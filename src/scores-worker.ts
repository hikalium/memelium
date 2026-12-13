// LiteRT uses importScripts in a classic worker. Its WASM loader otherwise
// resolves the binary against the worker entry point in the assets folder.
type LiteModule = typeof import('@litertjs/core')
interface Batch { base: string; input: Float32Array; names:string[] }

async function score({base,input,names}: Batch) {
  const directory = base + 'litert/'
  const moduleUrl = directory + 'index.js'
  const lite: LiteModule = await import(/* @vite-ignore */ moduleUrl)
  Object.assign(self,{Module:{locateFile:(file:string)=>directory+file}})
  const [task] = await Promise.all([
    fetch(base + 'mediapipe/face_landmarker.task').then(response => {
      if (!response.ok) throw Error('Face model unavailable')
      return response.arrayBuffer()
    }),
    lite.loadLiteRt(directory + 'litert_wasm_compat_internal.js'),
  ])
  // The pinned task is a ZIP with an uncompressed face_blendshapes.tflite
  // entry. Verify its name and FlatBuffer tag before compiling the slice.
  const start = 2_802_960
  const length = 955_312
  const read = (from:number,to:number) => new TextDecoder().decode(task.slice(from,to))
  const entry = 'face_blendshapes.tflite'
  if (task.byteLength<start+length || read(start-entry.length,start)!==entry ||
      read(start+4,start+8)!=='TFL3') throw Error('Unexpected face model format')
  const model = await lite.loadAndCompile(new Uint8Array(task,start,length),{accelerator:'wasm'})
  const scores:Record<string,number>[] = []
  try {
    for (let i=0; i<input.length; i+=292) {
      const tensor = new lite.Tensor(input.subarray(i,i+292),[1,146,2])
      try {
        const outputs = await model.run(tensor)
        try {
          const values = await outputs[0].data()
          if (values.length!==names.length || !(values instanceof Float32Array) ||
              !values.every(Number.isFinite)) throw Error('Invalid face model output')
          scores.push(Object.fromEntries(names.map((name,index)=>[name,values[index]])))
        } finally {
          for (const output of outputs) output.delete()
        }
      } finally {
        tensor.delete()
      }
    }
    return scores
  } finally {
    model.delete()
  }
}

self.onmessage = async ({data}: MessageEvent<Batch>) => {
  try {
    self.postMessage({scores:await score(data)})
  } catch (error) {
    self.postMessage({error:String(error)})
  }
}
