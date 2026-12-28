import { BARS } from './bars.js';
import { bearing, distance, nearest, norm } from './geo.js';
import { createSmoother, headingFromAngles } from './motion.js';

// Phones report magnetic north; in Lithuania it is roughly 8.5° east of true north.
const DECLINATION = 8.5;
const ARRIVED_M = 30; // closer than this, GPS noise makes the direction meaningless

const button = document.querySelector('button');
const arrow = document.querySelector('#arrow');
const msg = document.querySelector('#msg');
let pos = null;
let heading = null;
let target = null;
let lastFrame = 0;
const smooth = createSmoother();
let started = false;

function render() {
  if (!pos) return;
  const bar = nearest(pos, BARS);
  if (target === null) requestAnimationFrame(frame);
  target = norm(bearing(pos, bar) - (heading ?? 0));
  document.body.classList.toggle('arrived', distance(pos, bar) < ARRIVED_M);
  document.body.classList.toggle('no-compass', heading === null);
  document.body.classList.add('live');
}

function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - (lastFrame || now)) / 1000));
  lastFrame = now;
  arrow.style.transform = `rotate(${smooth(target, dt)}deg)`;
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

button.addEventListener('click', start);
const credits = document.querySelector('#credits');
document.querySelector('#credits-open')?.addEventListener('click', () => credits.showModal());
credits?.addEventListener('click', () => credits.close());
navigator.serviceWorker?.register('./sw.js').catch(() => {});
