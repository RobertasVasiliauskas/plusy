import { BARS } from './bars.js';
import { bearing, distance, nearest, norm } from './geo.js';
import { drunkenness, stagger } from './drunk.js';
import { createSmoother, headingFromAngles } from './motion.js';
import { createCombo, findSkin, nextSkin } from './skins.js';

// Phones report magnetic north; in Lithuania it is roughly 8.5° east of true north.
const DECLINATION = 8.5;
const FALL_M = 30; // closer than this, GPS noise makes the direction meaningless
const GET_UP_M = 45; // further than FALL_M, so GPS noise does not make it fall repeatedly

const button = document.querySelector('button');
const arrow = document.querySelector('#arrow');
const msg = document.querySelector('#msg');
let pos = null;
let heading = null;
let target = null;
let lastFrame = 0;
let clock = 0;
let level = null;
let fallen = false;
let metres = Infinity;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const smooth = createSmoother();
let started = false;

// Storage can be blocked; the skin then lasts until the page is closed.
const SKIN_KEY = 'skin';
const store = {
  get() { try { return localStorage.getItem(SKIN_KEY); } catch { return null; } },
  set(id) { try { localStorage.setItem(SKIN_KEY, id); } catch {} },
};
let skin = findSkin(store.get());
const combo = createCombo();

function wear(next) {
  skin = next;
  arrow.firstElementChild.innerHTML = skin.art;
}

function onTap(e) {
  if (!document.body.classList.contains('live')) return;
  if (!combo(e.timeStamp)) return;
  wear(nextSkin(skin.id));
  store.set(skin.id);
  const { name } = skin;
  msg.textContent = name;
  setTimeout(() => { if (msg.textContent === name) msg.textContent = ''; }, 1500);
}

function render() {
  if (!pos) return;
  const bar = nearest(pos, BARS);
  if (target === null) requestAnimationFrame(frame);
  target = norm(bearing(pos, bar) - (heading ?? 0));
  metres = distance(pos, bar);
  fallen = metres < (fallen ? GET_UP_M : FALL_M);
  document.body.classList.toggle('arrived', fallen);
  document.body.classList.toggle('no-compass', heading === null);
  document.body.classList.add('live');
}

function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - (lastFrame || now)) / 1000));
  lastFrame = now;
  clock += dt;
  const goal = calm.matches ? 0 : drunkenness(metres);
  level ??= goal;
  level = Math.abs(goal - level) < 0.01 ? goal : level + (goal - level) * (1 - Math.exp(-dt));
  // Passed out: lies nose down, breathing.
  const { angle, scale } = fallen
    ? { angle: 0, scale: calm.matches ? 1 : 1 + 0.02 * Math.sin(clock * 1.6) }
    : stagger(level, clock);
  arrow.style.transform = `rotate(${smooth(fallen ? 115 : target, dt) + angle}deg) scale(${scale})`;
  requestAnimationFrame(frame);
}

function onOrientation(e) {
  let magnetic;
  if (typeof e.webkitCompassHeading === 'number') {
    if (e.webkitCompassAccuracy < 0) return;
    magnetic = e.webkitCompassHeading; // iOS
  } else if (e.absolute && e.alpha !== null) {
    magnetic = headingFromAngles(e.alpha, e.beta, e.gamma); // Android
  } else return;
  const screenAngle = screen.orientation?.angle ?? window.orientation ?? 0;
  heading = norm(magnetic + DECLINATION + screenAngle);
  render();
}

function start() {
  if (started) return;
  started = true;
  msg.textContent = '';
  document.body.classList.add('searching');

  // iOS only shows the compass prompt when asked directly inside the tap.
  const listen = () => {
    addEventListener('deviceorientationabsolute', onOrientation);
    addEventListener('deviceorientation', onOrientation);
  };
  const ask = window.DeviceOrientationEvent?.requestPermission;
  if (ask) {
    ask.call(DeviceOrientationEvent)
      .then((r) => r === 'granted' && listen())
      .catch(() => {});
  } else listen();

  if (!navigator.geolocation) return fail('Naršyklė nemoka vietos.');
  const watch = navigator.geolocation.watchPosition(
    ({ coords }) => {
      pos = { lat: coords.latitude, lon: coords.longitude };
      msg.textContent = '';
      document.body.classList.remove('searching');
      render();
    },
    (err) => {
      if (pos) return; // keep the last known direction
      navigator.geolocation.clearWatch(watch);
      fail(err.code === 1 ? 'Reikia leisti vietą.' : 'Nerandu tavęs. Bandyk dar.');
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
  );
}

function fail(text) {
  started = false;
  document.body.classList.remove('searching');
  msg.textContent = text;
}

wear(skin);
button.addEventListener('click', onTap);
button.addEventListener('click', start);
const credits = document.querySelector('#credits');
document.querySelector('#credits-open')?.addEventListener('click', () => credits.showModal());
credits?.addEventListener('click', () => credits.close());
navigator.serviceWorker?.register('./sw.js').catch(() => {});
