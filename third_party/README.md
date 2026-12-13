# Third-party notices {#55f7fb14-0092-4f04-a65d-8168b091f754}

The MIT grant in the root LICENSE covers original memelium code. Keep the
following notices with the distribution. The runtime and model below retain
their own licenses. A VRM, recording, or test asset has its own terms.

## MediaPipe

MediaPipe Tasks Vision 0.10.22-rc.20250304 is provided by the MediaPipe
Authors under the [Apache License, Version 2.0](Apache-2.0.txt).
The [published npm package](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.22-rc.20250304)
supplies the unmodified JavaScript module, loaders and WebAssembly binaries
in the mediapipe directory. The client loads these locally for face tracking.

The [Google Face Landmarker documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker)
links to the [model card and license](https://huggingface.co/litert-community/MediaPipe-FaceLandmarker/blob/cfb66f449dc5cb9f8dada3d52174d4cdae1c9ef1/README.md).
The unmodified [FP16 bundle v1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task)
is distributed under the [Apache License, Version 2.0](Apache-2.0.txt).
The card identifies the same file by SHA-256
`64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`.
Use the model to animate the consenting operator's avatar. It is not intended
for identification or surveillance.

## Rendering

Three.js 0.180.0 and its GLTFLoader are provided by the
[three.js authors](https://github.com/mrdoob/three.js/tree/r180)
under the [MIT License](three-LICENSE.txt).

The [pixiv three-vrm suite](https://github.com/pixiv/three-vrm/tree/v3.4.5)
version 3.4.5, including core, material, constraint and spring bone modules,
is provided by pixiv Inc. under the [MIT License](three-vrm-LICENSE.txt).

## Replay of local face coordinates

LiteRT.js core and wasm-utils 2.6.0, Copyright 2025 Google LLC, are provided
under the [Apache License, Version 2.0](Apache-2.0.txt).
The [LiteRT.js source](https://github.com/google-ai-edge/LiteRT/tree/main/litert/js)
is distributed via [core](https://www.npmjs.com/package/@litertjs/core/v/2.6.0)
and [wasm-utils](https://www.npmjs.com/package/@litertjs/wasm-utils/v/2.6.0).
Under litert, memelium changes the core entry point to import the local utils.js
module by relative path. The compatible single-threaded loader, WASM, and
wasm-utils module are unchanged. Replay reads the blendshape model from the
unchanged MediaPipe task above.

face-layout.json contains the landmark indices and output category names from
[face_blendshapes_graph.cc](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/cc/vision/face_landmarker/face_blendshapes_graph.cc),
Copyright 2023 The MediaPipe Authors, under the
[Apache License, Version 2.0](Apache-2.0.txt). Converted to JSON by memelium.
