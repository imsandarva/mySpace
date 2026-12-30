import { attr, buffer, program } from './glKit'
import { HAND_FRAG, HAND_UNIFORMS, HAND_VERT } from './shaders'

/* GPU side of the hands: one instanced buffer of 5 floats per dot — x, y, radius, alpha, blur. */
export function createHandsGl(gl, quad, buf) {
  const prog = program(gl, HAND_VERT, HAND_FRAG, HAND_UNIFORMS)
  const gpu = buffer(gl, buf, gl.DYNAMIC_DRAW)
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  attr(gl, prog, 'aCorner', quad, 2, 0, 0, 0)
  attr(gl, prog, 'aDot', gpu, 4, 20, 0, 1)
  attr(gl, prog, 'aSoft', gpu, 1, 20, 16, 1)
  gl.bindVertexArray(null)
  return { prog, vao, gpu, buf }
}

export function drawHands(gl, h, w, count) {
  gl.useProgram(h.prog.p); gl.bindVertexArray(h.vao)
  gl.uniform2f(h.prog.U.uView, w.vw, w.vh); gl.uniform1f(h.prog.U.uDpr, w.dpr)
  gl.bindBuffer(gl.ARRAY_BUFFER, h.gpu); gl.bufferSubData(gl.ARRAY_BUFFER, 0, h.buf.subarray(0, count * 5))
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
}
