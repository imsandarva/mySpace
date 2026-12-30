/* GLSL for the two dot layers. Verbatim from the original Touch piece. */

const HIGHP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n'

/* Portrait: ink dots that open from one sunflower seed, then take on colour. */
export const PORTRAIT_VERT = `
precision highp float;
attribute vec2 aCorner, aHome, aParent, aRad, aOff;
attribute vec3 aCol, aSeed;          // seed: place in the sunflower, and rank from the eyes
attribute vec3 aTime;                // colour delay, random, is-paint-dot
uniform vec2 uView, uOrigin, uCentre, uAnchor, uPan;
uniform float uScale, uDpr, uT, uU, uDisc, uGrain, uGrow, uFade, uReduced, uZoom, uDetail;
uniform vec3 uInk;
varying vec4 vCol;
varying float vRad;
varying vec2 vPix;
void main(){
  float rnd = aTime.y, fill = aTime.z;
  float c = clamp((uT - aTime.x) / 1.25, 0.0, 1.0);
  if (uReduced > 0.5) c = clamp(uT / 1.6, 0.0, 1.0);
  float cs = c*c*(3.0 - 2.0*c);
  float bloom = 1.0 - pow(1.0 - c, 3.0);
  vec2 img = mix(aHome, mix(aParent, aHome, bloom), fill);

  // the flower opens: eyes and face first, shoulders last
  float k = clamp((uU - 0.44 - 0.25*aSeed.z - 0.06*rnd) / 0.25, 0.0, 1.0);
  k = k*k*k*(k*(k*6.0 - 15.0) + 10.0);
  vec2 target = uCentre + (uOrigin + img*uScale - uAnchor) * uGrow;
  float fray = smoothstep(6.0, 70.0, uDisc);
  float breathe = sin(uT * 2.3 + rnd * 40.0 + aSeed.z * 14.0);
  vec2 disc = uCentre + aSeed.xy * uDisc * (1.0 + fray * (0.55 * pow(fract(rnd * 31.7), 6.0) + 0.018 * breathe))
            + (vec2(fract(rnd * 57.1), fract(rnd * 91.3)) - 0.5) * uDisc * 0.05 * fray;
  // travel in arcs around the point between the eyes, never straight through it
  vec2 a0 = disc - uCentre, b0 = target - uCentre;
  float ra = length(a0), rb = length(b0);
  float ta = atan(a0.y, a0.x + 0.00001), tb = atan(b0.y, b0.x + 0.00001);
  float turn = mod(tb - ta + 3.14159265, 6.2831853) - 3.14159265;
  float th = ta + turn*k + (0.45 + 0.35*rnd) * 4.0*k*(1.0 - k);
  float rr = mix(ra, rb, k);
  vec2 pos = uCentre + vec2(cos(th), sin(th)) * rr;
  if (k >= 1.0) pos = target;
  pos += aOff * step(0.999, uU);

  float flash = sin(3.14159265 * cs);
  float rImg = mix(aRad.x, aRad.y, cs) * (1.0 + 0.45*flash*(1.0 - fill));
  vec3 col = mix(uInk, aCol, cs);
  col = mix(col, min(aCol*1.35 + 0.16, 1.0), flash*0.55);
  rImg *= 1.0 - 0.13 * uDetail;
  col *= 1.0 + (fract(rnd * 57.31) - 0.5) * 0.11 * uDetail;

  float r = mix(uGrain * (0.7 + 0.9 * pow(fract(rnd * 13.3), 3.0)), rImg * uScale * uGrow, k);          // css px
  float alpha = mix(1.0, smoothstep(0.0, 0.18, c), fill) * uFade;

  float dev = r * uZoom * uDpr;
  float cover = 1.0;
  if (dev < 0.6) { cover = dev*dev / 0.36; dev = 0.6; }
  vRad = dev;
  vCol = vec4(col, alpha * cover);
  float half_ = dev * (uDetail > 0.0 ? 1.55 : 1.0) + 1.5;
  vPix = aCorner * half_;
  vec2 scr = pos * uZoom + uPan + vPix / uDpr;
  gl_Position = alpha > 0.002 ? vec4(scr.x / uView.x * 2.0 - 1.0, 1.0 - scr.y / uView.y * 2.0, 0.0, 1.0)
                              : vec4(2.0, 2.0, 0.0, 1.0);
}`

export const PORTRAIT_FRAG = HIGHP + `
uniform float uDetail;
varying vec4 vCol;
varying float vRad;
varying vec2 vPix;
void main(){
  float a = clamp(vRad - length(vPix) + 0.5, 0.0, 1.0) * vCol.a;
  vec3 col = vCol.rgb;
  float shadow = 0.0;
  if (uDetail > 0.0) {
    vec2 q = vPix / vRad;
    col *= 1.0 + uDetail * (0.11 * dot(q, vec2(-0.6, -0.8)) - 0.05 * dot(q, q));
    float sd = length(vPix - vec2(0.09, 0.17) * vRad);
    shadow = uDetail * 0.24 * vCol.a * (1.0 - smoothstep(vRad * 0.75, vRad * 1.35, sd));
  }
  float under = shadow * (1.0 - a);
  if (a + under <= 0.002) discard;
  gl_FragColor = vec4(col * a + vec3(0.06, 0.04, 0.03) * under, a + under);
}`

export const PORTRAIT_UNIFORMS = ['uView', 'uOrigin', 'uCentre', 'uAnchor', 'uPan', 'uScale', 'uDpr', 'uT', 'uU', 'uDisc', 'uGrain', 'uGrow', 'uFade', 'uReduced', 'uZoom', 'uDetail', 'uInk']

/* Hands: soft instanced dots with a lens blur for the fall through the fingertips. */
export const HAND_VERT = `
precision highp float;
attribute vec2 aCorner;
attribute vec4 aDot;                  // x, y, radius, alpha
attribute float aSoft;                // depth-of-field blur
uniform vec2 uView;
uniform float uDpr;
varying vec3 vInfo;
varying vec2 vPix;
void main(){
  vInfo = vec3(aDot.z*uDpr, aSoft*uDpr, aDot.w);
  vPix = aCorner * (vInfo.x + vInfo.y + 1.5);
  vec2 p = aDot.xy + vPix / uDpr;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - p.y / uView.y * 2.0, 0.0, 1.0);
}`

export const HAND_FRAG = HIGHP + `
varying vec3 vInfo;
varying vec2 vPix;
void main(){
  float a = clamp((vInfo.x + vInfo.y + 0.5 - length(vPix)) / (1.0 + 2.0*vInfo.y), 0.0, 1.0) * vInfo.z;
  if (a <= 0.002) discard;
  gl_FragColor = vec4(vec3(0.086, 0.074, 0.06) * a, a);
}`

export const HAND_UNIFORMS = ['uView', 'uDpr']
