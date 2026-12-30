import { clamp, mix, sm } from './mathx'
import { DIVE_SECONDS, HAND_TX, HAND_TY } from './settings'
import { AX, AY } from './portraitData'

/* Where the camera and the single dot are at this moment of the story (all in canvas px). */
export function stage(w) {
  const { story, still } = w
  const tau = w.journey === null ? -1 : w.T - w.journey
  const u = tau < 0 ? 0 : still ? 1 : clamp((tau - story.DIVE_AT) / DIVE_SECONDS, 0, 1)
  const tx = w.hx0 + HAND_TX * w.hs, ty = w.hy0 + HAND_TY * w.hs   // the point of touch
  const ax = w.ox + AX * w.scale, ay = w.oy + AY * w.scale          // between his eyes
  const glide = sm(0, 0.55, u)
  const pulse = (b) => Math.exp(-Math.pow((tau - b) / 0.11, 2))
  const spark = tau < story.SPARK_AT ? 0 : 5.5 * sm(story.SPARK_AT, story.SPARK_AT + 0.45, tau) * (1 + 0.7 * pulse(story.BEAT1) + 0.95 * pulse(story.BEAT2))
  const open = sm(0.03, 0.62, u)
  const disc = u > 0 ? Math.exp(mix(Math.log(5.5), Math.log(w.big), open)) : spark
  return { tau, u, ax, ay, cx: mix(tx, ax, glide), cy: mix(ty, ay, glide), tx, ty, disc, grain: mix(0.95, 0.62, sm(0.55, 1, open)), grow: mix(0.55, 1, sm(0.44, 1, u)) }
}

/* The fingers reach on a spring; the moment they meet, the journey begins (once per play). */
export function advanceReach(w, dt) {
  const want = w.journey !== null || (w.hold && w.T > 5) || (w.auto && w.T > 7.4 && w.T < 10.2) ? 1 : 0
  w.rv += ((want - w.reach) * 13 - w.rv * 6.8) * dt
  w.reach += w.rv * dt
  if (w.armed && w.reach > 0.965 && w.journey === null && w.portrait) {   // waits for the portrait to be on the GPU
    const { BEAT1, BEAT2 } = w.story
    w.armed = false; w.journey = w.T; w.auto = false; w.waves = [{ t: w.T, amp: 13 }]
    if (!w.still) w.waves.push({ t: w.T + BEAT1, amp: 5 }, { t: w.T + BEAT2, amp: 7 })
  }
}

/* What the hint line should say right now, or null for "leave it as is". */
export function hintState(w, S) {
  if (w.journey === null) return { on: w.T > 8.4, mode: 'hands' }
  if (S.tau > w.story.END_AT) return { on: w.cam.target < 0.02, mode: w.coarse ? 'look-touch' : 'look' }
  return { on: false, mode: 'hands' }
}
