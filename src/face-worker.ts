// This worker must remain classic. MediaPipe loads the Emscripten bootstrap
// with importScripts(). Resolve vendor modules inside the deployment folder.
type Vision = typeof import('@mediapipe/tasks-vision')
type Input = {base: string; indices:number[]} | {image: ImageBitmap; timeMs: number; mesh?: boolean}
let indices:number[]
let detector: import('@mediapipe/tasks-vision').FaceLandmarker

self.onmessage = async ({data}: MessageEvent<Input>) => {
  try {
    if ('base' in data) {
      indices = data.indices
      const moduleUrl = data.base + '/vision_bundle.mjs'
      const {FaceLandmarker, FilesetResolver}: Vision = await import(/* @vite-ignore */ moduleUrl)
      const runtime = await FilesetResolver.forVisionTasks(data.base)
      detector = await FaceLandmarker.createFromOptions(runtime, {
        baseOptions: {modelAssetPath: data.base + '/face_landmarker.task', delegate: 'CPU'},
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
      })
      self.postMessage({ready: true})
      return
    }
    const result = detector.detectForVideo(data.image, data.timeMs)
    const matrix = result.facialTransformationMatrixes[0]?.data
    const categories = result.faceBlendshapes[0]?.categories
    if (!matrix || !categories) {
      self.postMessage(null)
      return
    }
    const scores = Object.fromEntries(categories.map(({categoryName,score}) => [categoryName,score]))
    const points = data.mesh ? result.faceLandmarks[0]?.map(({x,y,z}) => [x,y,z]) : undefined
    const landmarks = result.faceLandmarks[0]
    const sample = Object.fromEntries(indices.map(i => [i,landmarks[i]]))
    self.postMessage({matrix, scores, points, sample})
  } catch (error) {
    self.postMessage({error: String(error)})
  } finally {
    if ('image' in data) data.image.close()
  }
}
