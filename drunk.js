// The closer the bar, the drunker the arrow. Distances in metres, time in seconds.
export const SOBER_M = 2000;
export const WASTED_M = 200;
const HICCUP_EVERY = 4.3;
const LOST_EVERY = 11;
const LOST_FOR = 1.8;

// 0 = sober, 1 = wasted.
export const drunkenness = (m) => Math.min(1, Math.max(0, (SOBER_M - m) / (SOBER_M - WASTED_M)));

// How far the arrow strays from the true direction (degrees) and its size.
export function stagger(level, t) {
  // Sines with unrelated periods: irregular, but averaging out to the true direction.
  const sway = 0.6 * Math.sin(t * 1.7) + 0.4 * Math.sin(t * 2.9 + 1);
  let angle = sway * 12 * level;
  let scale = 1;
  if (level === 1) {
    angle *= 2;
    const h = t % HICCUP_EVERY;
    if (h < 0.35) {
      const jolt = Math.sin((h / 0.35) * Math.PI);
      angle += 14 * jolt;
      scale += 0.13 * jolt;
    }
    const lost = (t % LOST_EVERY) - (LOST_EVERY - LOST_FOR);
    if (lost > 0) {
      const side = Math.floor(t / LOST_EVERY) % 2 ? -1 : 1;
      angle += side * 120 * Math.sin((lost / LOST_FOR) * Math.PI) ** 2;
    }
  }
  return { angle, scale };
}
