// Easter egg: three quick taps swap the arrow for the next skin.
// Every skin points up in a 100x100 box. Photo sources and licences: README.md.
export const TAPS = 3;
export const TAP_GAP_MS = 450;

const photo = (file) => `<image href="skins/${file}" width="100" height="100"/>`;

export const SKINS = [
  { id: 'arrow', name: 'Rodyklė', art: '<path d="M50 3 90 47H66V97H34V47H10Z" fill="currentColor"/>' },
  { id: 'beer', name: 'Alus', art: photo('beer.webp') },
  { id: 'finger', name: 'Fakas', art: photo('finger.webp') },
];

export const findSkin = (id) => SKINS.find((s) => s.id === id) ?? SKINS[0];
export const nextSkin = (id) => SKINS[(SKINS.indexOf(findSkin(id)) + 1) % SKINS.length];

// Returns a function that takes a tap time in ms and says whether it completed the combo.
export function createCombo() {
  let count = 0;
  let last = -Infinity;
  return (now) => {
    count = now - last <= TAP_GAP_MS ? count + 1 : 1;
    last = now;
    if (count < TAPS) return false;
    count = 0;
    return true;
  };
}
