/* WebGL point sprites for the stipple — same shaders as the original Touch piece. */

const VERT = 'attribute vec4 a;uniform vec2 v;uniform float d;varying float r,al;void main(){gl_Position=vec4(a.x/v.x*2.-1.,1.-a.y/v.y*2.,0.,1.);r=a.z*d;al=a.w;gl_PointSize=2.*r+2.;}'
const FRAG = 'precision mediump float;varying float r,al;void main(){float q=length(gl_PointCoord-.5)*(2.*r+2.);float a=clamp(r-q+.5,0.,1.)*al;gl_FragColor=vec4(vec3(.086,.074,.06)*a,a);}'

function compile(gl, type, src) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  return shader
}

export function createTouchGl(canvas, byteLength) {
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true, alpha: true })
  if (!gl || gl.isContextLost()) return null
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, byteLength, gl.DYNAMIC_DRAW)
  const loc = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)
  return { gl, uv: gl.getUniformLocation(program, 'v'), ud: gl.getUniformLocation(program, 'd') }
}

export function fitCanvas(canvas, gpu) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = canvas.clientWidth, H = canvas.clientHeight
  canvas.width = Math.max(1, W * dpr)
  canvas.height = Math.max(1, H * dpr)
  gpu.gl.viewport(0, 0, canvas.width, canvas.height)
  gpu.gl.uniform2f(gpu.uv, W, H)
  gpu.gl.uniform1f(gpu.ud, dpr)
  return { W, H, dpr }
}
