import { LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedByteType, WebGLRenderTarget } from 'three'

/* Depth-of-field for archive peers: render the book into a smaller target, then upscale with linear filtering.
   The shared canvas is not under each slot, so CSS filter cannot blur these draws — this pass is the canvas side. */

const BLIT_VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
const BLIT_FRAG = 'uniform sampler2D tMap; varying vec2 vUv; void main() { gl_FragColor = texture2D(tMap, vUv); #include <colorspace_fragment> }'

let blitScene, blitCam, blitMesh, rt

/** Normalized blur → render scale (1 = sharp, lower = softer). */
export const peerBlurScale = (amount) => Math.max(0.16, 1 - amount * 0.84)

function ensureBlit() {
  if (blitScene) return
  blitCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  blitScene = new Scene()
  blitMesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { tMap: { value: null } },
    vertexShader: BLIT_VERT,
    fragmentShader: BLIT_FRAG,
    transparent: true, depthTest: false, depthWrite: false,
  }))
  blitScene.add(blitMesh)
}

function ensureRT(renderer, w, h) {
  const dpr = renderer.getPixelRatio()
  const pw = Math.max(4, Math.floor(w * dpr))
  const ph = Math.max(4, Math.floor(h * dpr))
  if (rt && rt.width === pw && rt.height === ph) return rt
  rt?.dispose()
  rt = new WebGLRenderTarget(pw, ph, {
    format: RGBAFormat, type: UnsignedByteType,
    minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false,
    depthBuffer: true, stencilBuffer: false,
  })
  return rt
}

function renderScenes(renderer, view) {
  for (const scene of view.scenes) { renderer.clearDepth(); renderer.render(scene, view.camera) }
}

/** Paint one view through a defocus pass into the main framebuffer (viewport + scissor already sized). */
export function paintPeerBlur(renderer, view, paint, canvasH, amount) {
  if (amount < 0.02) return false
  ensureBlit()
  const { box } = paint
  const scale = peerBlurScale(amount)
  const sw = Math.max(2, box.width * scale)
  const sh = Math.max(2, box.height * scale)
  const target = ensureRT(renderer, sw, sh)
  const aspect = box.width / box.height

  renderer.setRenderTarget(target)
  renderer.setClearColor(0x000000, 0)
  renderer.clear(true, true, true)
  renderer.setScissorTest(true)
  renderer.setViewport(0, 0, target.width, target.height)
  renderer.setScissor(0, 0, target.width, target.height)
  view.frame(aspect)
  renderScenes(renderer, view)

  renderer.setRenderTarget(null)
  renderer.setScissor(paint.left, canvasH - paint.bottom, paint.width, paint.height)
  renderer.setViewport(box.left, canvasH - box.bottom, box.width, box.height)
  blitMesh.material.uniforms.tMap.value = target.texture
  renderer.clearDepth()
  renderer.render(blitScene, blitCam)
  return true
}

export function disposePeerBlur() { rt?.dispose(); rt = null }