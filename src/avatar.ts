import {
  Box3,
  DirectionalLight,
  Euler,
  HemisphereLight,
  LoadingManager,
  Mesh,
  OrthographicCamera,
  Quaternion,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils, type VRM } from '@pixiv/three-vrm';
import type { Pose } from './signals';
import { createFaceDriver } from './expressions';
import { createEyeDriver } from './eye-driver';
import { createHair } from './hair';

const frameInterval = 1000 / 30;

// Reject URI references before GLTFLoader can start a network request. The
// embedded buffer views in a binary VRM become temporary blob URLs at runtime.
function checkContainer(data: ArrayBuffer): void {
  const view = new DataView(data);
  if (
    data.byteLength < 20 ||
    view.getUint32(0, true) !== 0x46546c67 ||
    view.getUint32(4, true) !== 2 ||
    view.getUint32(8, true) !== data.byteLength ||
    view.getUint32(16, true) !== 0x4e4f534a
  ) {
    throw new Error('VRMのファイル形式を確認してください。');
  }
  const json = new Uint8Array(data, 20, view.getUint32(12, true));
  const document = JSON.parse(new TextDecoder().decode(json), (key, value: unknown) => {
    if (key === 'uri' && (typeof value !== 'string' || !value.startsWith('data:'))) {
      throw new Error('外部ファイルを参照するVRMは読み込めません。');
    }
    return value;
  });
  if (!document?.extensions?.VRM && !document?.extensions?.VRMC_vrm) {
    throw new Error('VRMの情報が見つかりません。');
  }
}

function createLoader(): GLTFLoader {
  const manager = new LoadingManager();
  manager.setURLModifier(url => {
    if (url.startsWith('blob:') || url.startsWith('data:')) return url;
    throw new Error('VRMからの外部読み込みを中止しました。');
  });
  return new GLTFLoader(manager).register(parser => new VRMLoaderPlugin(parser));
}

function preparePortrait(vrm: VRM) {
  VRMUtils.rotateVRM0(vrm);
  const rig = vrm.humanoid;
  for (const side of ['left', 'right'] as const) {
    const arm = rig.getNormalizedBoneNode(`${side}UpperArm`);
    const elbow = rig.getNormalizedBoneNode(`${side}LowerArm`);
    if (!arm || !elbow) throw new Error('VRMの腕のボーンが見つかりません。');
    // The local X direction of the arm differs between VRM 0 and 1.
    arm.rotation.z = -Math.sign(elbow.position.x) * 1.35;
  }
  vrm.update(0);
  vrm.scene.updateMatrixWorld(true);
  vrm.springBoneManager?.reset();
  const head = rig.getRawBoneNode('head')?.getWorldPosition(new Vector3());
  const left = rig.getRawBoneNode('leftUpperArm')?.getWorldPosition(new Vector3());
  const right = rig.getRawBoneNode('rightUpperArm')?.getWorldPosition(new Vector3());
  if (!head || !left || !right) throw new Error('VRMの頭または肩の位置が取得できません。');
  const shoulders = left.clone().lerp(right, 0.5);
  const crown = new Box3().setFromObject(vrm.scene, true).max.y;
  const span = Math.max(crown - shoulders.y, left.distanceTo(right), 0.01);
  const leftEye = rig.getRawBoneNode('leftEye')?.getWorldPosition(new Vector3());
  const rightEye = rig.getRawBoneNode('rightEye')?.getWorldPosition(new Vector3());
  const eyeDistance = leftEye && rightEye ? leftEye.distanceTo(rightEye) : 0;
  return {
    center: new Vector3(head.x, crown - span * 0.51, head.z),
    height: span * 1.16,
    headWidth: eyeDistance > 0 ? eyeDistance * 3 : span * 0.46,
    origin: vrm.scene.position.clone(),
  };
}

function release(root: Object3D): void {
  root.removeFromParent();
  // Texture.dispose releases GPU storage. GLTFLoader's decoded bitmaps also
  // own CPU memory and can be shared by several materials of this avatar.
  const images = new Set<ImageBitmap>();
  root.traverse(node => {
    if (!(node instanceof Mesh) || typeof ImageBitmap === 'undefined') return;
    for (const material of [node.material].flat()) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture && value.image instanceof ImageBitmap) images.add(value.image);
      }
    }
  });
  VRMUtils.deepDispose(root);
  for (const image of images) image.close();
}

export class AvatarView {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera();
  private avatar?: VRM;
  private face?: (pose: Pose) => void;
  private eyes?: ReturnType<typeof createEyeDriver>;
  private hair?: ReturnType<typeof createHair>;
  private hairEnabled = true;
  private portrait = { center: new Vector3(), height: 1, headWidth: 1, origin: new Vector3() };
  private driver?: (now: number) => Pose;
  private readonly angles = new Euler(0, 0, 0, 'YXZ');
  private readonly rotation = new Quaternion();
  private generation = 0;
  private disposed = false;
  private request = 0;
  private nextFrame = 0;
  private previousFrame = 0;
  private aspect = 1;
  private zoom = 1;
  private vertical = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setClearColor(0, 0);
    const key = new DirectionalLight(0xffffff, 1.7);
    key.position.set(1, 2, 3);
    this.scene.add(key, new HemisphereLight(0xffffff, 0xffeeee, 1.6));
    this.configure(canvas.width, canvas.height, 100, 0);
  }

  async load(file: File): Promise<void> {
    if (this.disposed) throw new Error('描画は終了しました。');
    const version = ++this.generation;
    const data = await file.arrayBuffer();
    checkContainer(data);
    const result = await createLoader().parseAsync(data, '');
    const avatar: VRM | undefined = result.userData.vrm;
    try {
      if (version !== this.generation) throw new DOMException('読み込みを中止しました。', 'AbortError');
      if (!avatar) throw new Error('対応するVRMデータが見つかりません。');
      this.portrait = preparePortrait(avatar);
      this.face = createFaceDriver(avatar.expressionManager);
      this.eyes = createEyeDriver(avatar);
      this.hair = createHair(avatar);
    } catch (error) {
      release(result.scene);
      throw error;
    }
    if (this.avatar) release(this.avatar.scene);
    this.avatar = avatar;
    this.scene.add(avatar.scene);
    this.camera.zoom = 1;
    this.alignCamera();
    cancelAnimationFrame(this.request);
    this.previousFrame = performance.now();
    this.nextFrame = this.previousFrame;
    this.draw(this.previousFrame);
  }

  configure(width: number, height: number, zoomPercent: number, verticalPercent: number): void {
    if (this.disposed) return;
    const canvas = this.renderer.domElement;
    if (canvas.width !== width || canvas.height !== height) this.renderer.setSize(width, height, false);
    this.aspect = width / height;
    this.zoom = zoomPercent / 100;
    this.vertical = verticalPercent / 100;
    this.alignCamera();
  }

  private alignCamera(): void {
    const { center, height } = this.portrait;
    const camera = this.camera;
    const half = height / (2 * this.zoom);
    camera.top = half;
    camera.bottom = -half;
    camera.left = -half * this.aspect;
    camera.right = half * this.aspect;
    camera.position.set(center.x, center.y + this.vertical * 2 * half, center.z + 3 * height);
    camera.near = 0;
    camera.far = 6 * height;
    camera.updateProjectionMatrix();
  }

  setHair(enabled: boolean): void {
    if (enabled === this.hairEnabled) return;
    this.hairEnabled = enabled;
    if (!enabled) this.hair?.update(0, false);
  }

  setDriver(driver: (now: number) => Pose): void {
    this.driver = driver;
    if (this.avatar && !this.request && !this.disposed) {
      this.previousFrame = this.nextFrame = performance.now();
      this.request = requestAnimationFrame(this.draw);
    }
  }

  renderAt(pose: Pose, deltaSeconds: number): void {
    if (!this.avatar || this.disposed) throw new Error('描画するVRMがありません。');
    cancelAnimationFrame(this.request);
    this.request = 0;
    this.renderFrame(this.avatar, deltaSeconds, pose);
  }

  private renderFrame(vrm: VRM, delta: number, pose?: Pose): void {
    if (pose) {
      const { origin, height, headWidth } = this.portrait;
      vrm.scene.position.set(pose.x, pose.y, pose.z).multiplyScalar(headWidth).add(origin);
      // Weak perspective keeps the original orthographic crop at zero depth.
      const zoom = 1 / Math.max(0.5, 1 - pose.z * headWidth / (3 * height));
      if (this.camera.zoom !== zoom) {
        this.camera.zoom = zoom;
        this.camera.updateProjectionMatrix();
      }
      // rotateVRM0 flips local X and Z. Split one rotation around its own
      // axis to keep the resulting orientation exact even on compound turns.
      const sign = vrm.meta.metaVersion === '0' ? -1 : 1;
      this.angles.set(sign * pose.pitch, pose.yaw, sign * pose.roll);
      this.rotation.setFromEuler(this.angles);
      const neck = vrm.humanoid.getNormalizedBoneNode('neck');
      const head = vrm.humanoid.getNormalizedBoneNode('head');
      neck?.quaternion.identity().slerp(this.rotation, 0.32);
      head?.quaternion.identity().slerp(this.rotation, neck ? 0.68 : 1);
      this.face?.(pose);
      this.eyes?.(pose);
    }
    vrm.update(delta);
    this.hair?.update(delta, this.hairEnabled);
    this.renderer.render(this.scene, this.camera);
  }

  private readonly draw = (now: number): void => {
    if (!this.avatar || this.disposed) return;
    if (now + 0.5 >= this.nextFrame) {
      const delta = Math.min(0.1, (now - this.previousFrame) / 1000);
      this.previousFrame = now;
      this.nextFrame += frameInterval;
      if (this.nextFrame <= now) this.nextFrame = now + frameInterval;
      this.renderFrame(this.avatar, delta, this.driver?.(now));
    }
    this.request = requestAnimationFrame(this.draw);
  };

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.generation++;
    cancelAnimationFrame(this.request);
    if (this.avatar) release(this.avatar.scene);
    this.avatar = undefined;
    this.face = undefined;
    this.eyes = undefined;
    this.hair = undefined;
    this.driver = undefined;
    this.renderer.dispose();
  }
}
