import { norm, turn } from './geo.js';

const rad = (d) => (d * Math.PI) / 180;

// Magnetic heading from Android's orientation angles. Lying flat, it follows the
// top edge of the phone; held upright, that edge points at the sky, so the
// direction the back of the phone faces gradually takes over.
export function headingFromAngles(alpha, beta, gamma) {
  const [a, b, g] = [rad(alpha), rad(beta ?? 0), rad(gamma ?? 0)];
  const w = Math.max(0, Math.sin(b)) ** 2;
  const east = -Math.cos(b) * Math.sin(a) - w * (Math.cos(a) * Math.sin(g) + Math.sin(a) * Math.sin(b) * Math.cos(g));
  const north = Math.cos(b) * Math.cos(a) - w * (Math.sin(a) * Math.sin(g) - Math.cos(a) * Math.sin(b) * Math.cos(g));
  return norm((Math.atan2(east, north) * 180) / Math.PI);
}

// Two stages: a short average removes sensor noise, then the arrow follows it
// slowly for small differences (tremor) and quickly for large ones (real turns).
export function createSmoother() {
  let mid = null;
  let out = 0;
  return (target, dt) => {
    if (mid === null) return (mid = out = target);
    mid += turn(mid, target) * (1 - Math.exp(-dt / 0.15));
    const diff = turn(out, mid);
    const tau = 1 - 0.9 * Math.min(1, Math.abs(diff) / 25);
    out += diff * (1 - Math.exp(-dt / tau));
    return out;
  };
}
