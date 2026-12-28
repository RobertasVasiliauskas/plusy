const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

export const norm = (a) => ((a % 360) + 360) % 360;

// Signed shortest rotation from a to b, in [-180, 180).
export const turn = (a, b) => norm(b - a + 180) - 180;

export function distance(a, b) {
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

export function bearing(a, b) {
  const d = rad(b.lon - a.lon);
  const y = Math.sin(d) * Math.cos(rad(b.lat));
  const x =
    Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) -
    Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(d);
  return norm(deg(Math.atan2(y, x)));
}

export const nearest = (pos, bars) =>
  bars.reduce((best, b) => (distance(pos, b) < distance(pos, best) ? b : best));
