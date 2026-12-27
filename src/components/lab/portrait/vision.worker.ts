import { FilesetResolver, FaceLandmarker, ImageSegmenter } from '@mediapipe/tasks-vision'
import type { Sample } from './field'

async function prepare() {
  const files = await FilesetResolver.forVisionTasks('/vision')
  const eyes = await FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/vision/face_landmarker.task' },
    numFaces: 5,
    minFaceDetectionConfidence: 0.38,
  })
  const segmentation = await ImageSegmenter.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/vision/selfie_segmenter.tflite' },
    outputConfidenceMasks: true,
  })
  return { eyes, segmentation }
}
let engine: ReturnType<typeof prepare> | undefined
self.onmessage = async ({ data: image }: MessageEvent<ImageBitmap>) => {
  try {
    const { eyes, segmentation } = await (engine ??= prepare())
    const sample: Sample = {}
    let area = 0
    for (const points of eyes.detect(image).faceLandmarks) {
      const xs = points.map((p) => p.x),
        ys = points.map((p) => p.y)
      const left = Math.min(...xs),
        right = Math.max(...xs),
        top = Math.min(...ys),
        bottom = Math.max(...ys)
      const width = right - left,
        height = bottom - top
      if (width * height <= area) continue
      area = width * height
      const pupil = points[473] ?? points[263]
      sample.face = {
        x: (left + right) / 2,
        y: (top + bottom) / 2,
        width,
        height,
        iris: pupil.x,
        top: pupil.y,
      }
    }
    segmentation.segment(image, (result) => {
      const mask = result.confidenceMasks?.[0]
      if (mask)
        sample.mask = {
          width: mask.width,
          height: mask.height,
          pixels: Uint8Array.from(mask.getAsFloat32Array(), (v) => v * 255),
        }
    })
    self.postMessage(sample)
  } catch {
    self.postMessage(null)
  } finally {
    image.close()
  }
}
