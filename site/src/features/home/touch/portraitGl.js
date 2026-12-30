import { attr, buffer, program } from './glKit'
import { PORTRAIT_FRAG, PORTRAIT_UNIFORMS, PORTRAIT_VERT } from './shaders'
import { sm } from './mathx'
import { STRIDE } from './portraitData'

/* GPU side of the portrait: one static buffer (home, colour, timing…) and one live buffer of cursor offsets. */
export function createPortraitGl(gl, quad, data, still) {
  const prog = program(gl, PORTRAIT_VERT, PORTRAIT_FRAG, PORTRAIT_UNIFORMS)
  const off = new Float32Array(data.N * 2), vel = new Float32Array(data.N * 2)
  const statBuf = buffer(gl, data.stat, gl.STATIC_DRAW), offBuf = buffer(gl, off, gl.DYNAMIC_DRAW)
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const SB = STRIDE * 4
  attr(gl, prog, 'aCorner', quad, 2, 0, 0, 0)
  attr(gl, prog, 'aHome', statBuf, 2, SB, 0, 1)
  attr(gl, prog, 'aParent', statBuf, 2, SB, 8, 1)
  attr(gl, prog, 'aRad', statBuf, 2, SB, 16, 1)
  attr(gl, prog, 'aCol', statBuf, 3, SB, 24, 1)
  attr(gl, prog, 'aSeed', statBuf, 3, SB, 36, 1)
  attr(gl, prog, 'aTime', statBuf, 3, SB, 48, 1)
  attr(gl, prog, 'aOff', offBuf, 2, 0, 0, 1)
  gl.bindVertexArray(null)
  gl.useProgram(prog.p)
  gl.uniform3f(prog.U.uInk, 0x16 / 255, 0x13 / 255, 0x0f / 255)
  gl.uniform1f(prog.U.uReduced, still ? 1 : 0)
  return { prog, vao, offBuf, off, vel, ...data }
}

/* Clear the cursor displacement (on resize / replay). */
export function resetOffsets(gl, p) {
  p.off.fill(0); p.vel.fill(0)
  gl.bindBuffer(gl.ARRAY_BUFFER, p.offBuf)
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.off)
}

export const uploadOffsets = (gl, p) => { gl.bindBuffer(gl.ARRAY_BUFFER, p.offBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.off) }

export function drawPortrait(gl, p, w, S) {
  const U = p.prog.U, d = sm(Math.log(1.8), Math.log(9), w.cam.lz), still = w.still
  gl.useProgram(p.prog.p); gl.bindVertexArray(p.vao)
  gl.uniform2f(U.uView, w.vw, w.vh); gl.uniform2f(U.uOrigin, w.ox, w.oy)
  gl.uniform2f(U.uCentre, still ? S.ax : S.cx, still ? S.ay : S.cy); gl.uniform2f(U.uAnchor, S.ax, S.ay)
  gl.uniform1f(U.uScale, w.scale); gl.uniform1f(U.uDpr, w.dpr)
  gl.uniform1f(U.uT, S.tau - w.story.COLOR_AT); gl.uniform1f(U.uU, S.u)
  gl.uniform1f(U.uDisc, S.disc); gl.uniform1f(U.uGrain, S.grain); gl.uniform1f(U.uGrow, S.grow)
  gl.uniform1f(U.uFade, still ? sm(0.6, 1.8, S.tau) : 1)
  gl.uniform1f(U.uZoom, Math.exp(w.cam.lz)); gl.uniform2f(U.uPan, w.cam.x, w.cam.y); gl.uniform1f(U.uDetail, d)
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, p.N)
}
