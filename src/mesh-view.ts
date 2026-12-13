import {
  BufferAttribute, BufferGeometry, DirectionalLight, DoubleSide, DynamicDrawUsage,
  HemisphereLight, LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial,
  OrthographicCamera, Scene, Vector3,
  WebGLRenderer,
} from 'three'

type Edge = {start: number, end: number}

function buildOverlay(surface: BufferGeometry, layers: Edge[][]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',surface.getAttribute('position'))
  const indices: number[] = []
  const seen = new Set<number>()
  // The eyes and lips claim their edges before the full tessellation.
  layers.forEach((edges,layer) => {
    const first = indices.length
    for (const {start,end} of edges) {
      const id = Math.min(start,end) * 478 + Math.max(start,end)
      if (seen.has(id)) continue
      seen.add(id)
      indices.push(start,end)
    }
    geometry.addGroup(first,indices.length - first,layer)
  })
  geometry.setIndex(indices)
  const materials = [0x00bda5,0xed304b,0x132640].map(color => new LineBasicMaterial({color}))
  const lines = new LineSegments(geometry,materials)
  // Draw against the completed, opaque face depth buffer. In particular,
  // do not overlay hidden triangles when the user turns towards a profile.
  lines.renderOrder = 1
  lines.frustumCulled = false
  lines.visible = false
  return lines
}

function buildSurface(edges: Edge[]) {
  // The MediaPipe tessellation lists three directed sides per triangle. Each
  // interior edge has a reverse. The rest form the oval, two eyes and lips.
  const indices = edges.map(edge => edge.start)
  const keys = new Set(edges.map(({start,end}) => start * 478 + end))
  const border = new Map<number,number>()
  for (const {start,end} of edges) {
    if (!keys.has(end * 478 + start)) border.set(start,end)
  }

  const geometry = new BufferGeometry()
  geometry.addGroup(0, indices.length, 0)
  // Duplicate the rims to keep the caps' normals separate from the skin.
  // Leave the outside edge open: there are no measurements behind the face.
  let count = 468
  const caps = [33,263,14].map((seed, hole) => {
    const rim: number[] = []
    let index = seed
    do {
      rim.push(index)
      const next = border.get(index)
      if (next === undefined || rim.length > 32) throw Error('Invalid face mesh boundary')
      index = next
    } while (index !== seed)
    const center = count++
    const start = indices.length
    for (let i = 0; i < rim.length; i++) {
      indices.push(center, count + (i + 1) % rim.length, count + i)
    }
    geometry.addGroup(start, indices.length - start, hole === 2 ? 2 : 1)
    count += rim.length
    return {rim,center}
  })

  const position = new BufferAttribute(new Float32Array(count * 3),3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('position', position)
  geometry.setIndex(indices)
  const average = new Vector3()
  const vertex = new Vector3()

  function update(points: number[][], aspect: number) {
    // Normalized depth is in image-width units and increases away from us.
    for (let i = 0; i < 468; i++) {
      const [x,y,z] = points[i]
      position.setXYZ(i, x - 0.5, (0.5 - y) / aspect, -z)
    }
    for (const {rim,center} of caps) {
      average.set(0,0,0)
      rim.forEach((id, i) => {
        position.copyAt(center + 1 + i, position, id)
        average.add(vertex.fromBufferAttribute(position,id))
      })
      average.multiplyScalar(1 / rim.length)
      position.setXYZ(center,average.x,average.y,average.z)
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    return geometry.boundingSphere!
  }
  return {geometry,update}
}

export async function createMeshView(canvas: HTMLCanvasElement): Promise<{
  draw: (points: number[][] | null, aspect: number) => void
  setOverlay: (enabled: boolean) => void
  dispose: () => void
}> {
  const url = new URL('./third_party/mediapipe/vision_bundle.mjs', document.baseURI).href
  const {FaceLandmarker}: typeof import('@mediapipe/tasks-vision') = await import(/* @vite-ignore */ url)
  const {geometry,update} = buildSurface(FaceLandmarker.FACE_LANDMARKS_TESSELATION)
  const renderer = new WebGLRenderer({canvas, antialias: true})
  renderer.setClearColor(0x101216)
  const scene = new Scene()
  const aspect = canvas.width / canvas.height
  const camera = new OrthographicCamera(-aspect,aspect,1,-1,0.1,8)
  camera.position.z = 4
  const materials = [0xddd9d3,0x938f88,0x46403e].map(color =>
    new MeshStandardMaterial({color,side:DoubleSide,roughness:0.94,polygonOffsetFactor:1,polygonOffsetUnits:1}))
  const mask = new Mesh(geometry, materials)
  const overlay = buildOverlay(geometry, [
    [...FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, ...FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE],
    FaceLandmarker.FACE_LANDMARKS_LIPS,
    FaceLandmarker.FACE_LANDMARKS_TESSELATION,
  ])
  mask.add(overlay)
  mask.rotation.order = 'YXZ'
  mask.visible = false
  const key = new DirectionalLight(0xfff7eb,2.3)
  key.position.set(-4,5,4)
  const rim = new DirectionalLight(0xd8ebff,1.6)
  rim.position.set(4,2,-3)
  scene.add(mask,key,rim,new HemisphereLight(0xefefff,0xc4bdba,1.05))

  let disposed = false
  let scale = 0
  let drag: {id:number, x:number, y:number} | undefined
  function paint() {
    if (disposed) return
    // Rotate about the current face center. The enclosing sphere fits at
    // every angle, including while the user drags a paused recording.
    if (mask.visible) {
      mask.position.copy(geometry.boundingSphere!.center).multiplyScalar(-scale).applyQuaternion(mask.quaternion)
    }
    renderer.render(scene,camera)
  }
  function draw(points: number[][] | null, aspect: number) {
    if (disposed) return
    mask.visible = false
    if (points?.length === 478 && Number.isFinite(aspect) && aspect > 0 &&
        points.every(p => p.length === 3 && p.every(Number.isFinite))) {
      const {radius} = update(points,aspect)
      if (radius > 0 && Number.isFinite(radius)) {
        const fit = Math.min(1,camera.right) / radius
        scale = Math.min(0.97 * fit, scale ? scale + (0.92 * fit - scale) * 0.3 : 0.92 * fit)
        mask.scale.setScalar(scale)
        mask.visible = true
      }
    }
    if (!mask.visible) scale = 0
    paint()
  }

  const events = new AbortController()
  const options = {signal:events.signal}
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || !mask.visible) return
    canvas.setPointerCapture(e.pointerId)
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY}
  },options)
  canvas.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    const rate = Math.PI / Math.max(1,canvas.clientHeight)
    mask.rotation.y += (e.clientX - drag.x) * rate
    mask.rotation.x += (e.clientY - drag.y) * rate
    drag.x = e.clientX
    drag.y = e.clientY
    paint()
  },options)
  canvas.addEventListener('lostpointercapture', () => { drag = undefined },options)
  canvas.addEventListener('dblclick', () => {
    mask.rotation.set(0,0,0)
    paint()
  },options)
  paint()
  return {
    draw,
    setOverlay(enabled) {
      if (disposed || overlay.visible === enabled) return
      overlay.visible = enabled
      for (const material of materials) material.polygonOffset = enabled
      paint()
    },
    dispose() {
      if (disposed) return
      disposed = true
      events.abort()
      if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id)
      overlay.geometry.dispose()
      overlay.material.forEach(material => material.dispose())
      geometry.dispose()
      materials.forEach(material => material.dispose())
      renderer.dispose()
    },
  }
}
