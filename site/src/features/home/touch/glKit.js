/* Minimal WebGL2 helpers: context, programs, buffers, instanced attributes. */

export function createGl(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true })
  if (!gl || gl.isContextLost()) return null
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)   // premultiplied dots
  gl.clearColor(0, 0, 0, 0)
  return gl
}

function shader(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
  return s
}

export function program(gl, vs, fs, names) {
  const p = gl.createProgram()
  gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs))
  gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs))
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
  const U = {}
  names.forEach((n) => { U[n] = gl.getUniformLocation(p, n) })
  return { p, U }
}

export function buffer(gl, data, usage) {
  const b = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, b)
  gl.bufferData(gl.ARRAY_BUFFER, data, usage)
  return b
}

/* Float attribute reading from `buf`; divisor 1 = one value per instance. */
export function attr(gl, prog, name, buf, size, stride, offset, divisor) {
  const l = gl.getAttribLocation(prog.p, name)
  if (l < 0) return
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.enableVertexAttribArray(l)
  gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, offset)
  gl.vertexAttribDivisor(l, divisor)
}

/* Unit quad every dot is stamped from. */
export const makeQuad = (gl) => buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

/* Size the drawing buffer to the canvas' CSS box. Skip the assignment when nothing changed:
   writing canvas.width/height clears the WebGL buffer and reads as a blink, which mobile browsers
   trigger constantly if a fixed overlay is resized while the URL bar shows or hides. */
export function fitCanvas(canvas, gl) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const vw = canvas.clientWidth, vh = canvas.clientHeight
  const bw = Math.max(1, Math.round(vw * dpr)), bh = Math.max(1, Math.round(vh * dpr))
  const resized = canvas.width !== bw || canvas.height !== bh
  if (resized) { canvas.width = bw; canvas.height = bh; gl.viewport(0, 0, bw, bh) }
  return { vw, vh, dpr, resized }
}
