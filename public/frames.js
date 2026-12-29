import { FRAMES as DARK } from './finster.js';
import { jester, pigeon, poet } from './figures.js';

// Gezeichnete Rahmen pro Rolle. Alle liegen in einem Feld von 480 x 270 über dem Webcam-Bild.

export const ROLE_NAMES = {
  narrator: 'Erzähler', villager: 'Dorfbewohner', werewolf: 'Werwolf',
  seer: 'Seherin', witch: 'Hexe', hunter: 'Jäger', cupid: 'Amor', doctor: 'Arzt', fool: 'Narr', dove: 'Taube', goethe: 'Göthe',
};

// Verbrauchsgegenstände, je einmal einsetzbar
export const ITEMS = { heal: 'Heiltrank', poison: 'Gifttrank', shot: 'Schuss', arrow: 'Liebespfeil' };

const W = 480, H = 270;
const flip = (s) => `${s}<g transform="translate(${W} 0) scale(-1 1)">${s}</g>`;
const at = (x, y, s, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const border = (color, width, inset = 0, radius = 6, extra = '') =>
  `<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - 2 * inset}" rx="${radius}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;

function wood() {
  let notches = '';
  for (const [x, y, r] of [[90, 0, 0], [390, 0, 0], [70, H, 0], [410, H, 0], [0, 70, 90], [0, 200, 90], [W, 90, 90], [W, 190, 90]]) {
    notches += at(x, y, '<path d="M-16 -2h22M-6 3h18" stroke="#6b3f28" stroke-width="2" stroke-linecap="round"/>', r);
  }
  return border('#5e3523', 15) + border('#a4694a', 11) + border('#c08561', 3, -2) + notches;
}

const stitch = '<path d="M-5 -5l10 10M5 -5l-10 10" stroke="#f0cf6a" stroke-width="3" stroke-linecap="round"/>';
const wheat = `<path d="M0 34V-26" stroke="#c9972b" stroke-width="2.5"/>${[-24, -12, 0, 12].map((y) =>
  `<path d="M0 ${y + 8}q-11 -2 -10 -13q10 2 10 13q0 -11 10 -13q1 11 -10 13z" fill="#f4c94f"/>`).join('')}`;
const hat = '<ellipse cx="0" cy="8" rx="28" ry="8" fill="#e3b04f"/><path d="M-15 7q1 -24 15 -24t15 24z" fill="#f4cd74"/><path d="M-15 5q15 6 30 0v-5q-15 6 -30 0z" fill="#c4473a"/>';
const cross = '<path d="M-3 -9h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#e2434b"/>';
const pill = '<rect x="-13" y="-6" width="26" height="12" rx="6" fill="#fff"/><path d="M0 -6h7a6 6 0 0 1 0 12h-7z" fill="#ef6a6a"/>';
const crystal = '<path d="M0 -26l10 12v26l-10 9l-10 -9v-26z" fill="#4fb4f5"/><path d="M0 -26v47l-10 -9v-26z" fill="#8bd6ff"/>';
const card = (color, sign) => `<rect x="-15" y="-21" width="30" height="42" rx="4" fill="${color}" stroke="#fff" stroke-width="2.5"/>${sign}`;
const moonSign = '<path d="M3 -9a9 9 0 1 0 6 13a8 8 0 0 1 -6 -13z" fill="#fff"/>';
const starSign = '<path d="M0 -10l2.5 7.5l7.5 2.5l-7.5 2.5l-2.5 7.5l-2.5 -7.5l-7.5 -2.5l7.5 -2.5z" fill="#fff"/>';
const books = '<rect x="-30" y="4" width="58" height="11" rx="2" fill="#7c2f3b"/><rect x="-25" y="-7" width="52" height="11" rx="2" fill="#3f5a78"/><rect x="-28" y="-18" width="48" height="11" rx="2" fill="#b98546"/><path d="M-20 9.500h40M-16 -1.500h36M-19 -12.500h32" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>';
const banner = '<path d="M-10 -26h20v44l-10 -9l-10 9z" fill="#8d3746" stroke="#e8c07d" stroke-width="2"/><path d="M0 -17v18M-5 -11h10" stroke="#f6dfae" stroke-width="3" stroke-linecap="round"/>';
const diamond = '<path d="M0 -8l7 8l-7 8l-7 -8z" fill="#f2cf8b" stroke="#8d3746" stroke-width="2"/>';
const claw = '<path d="M-9 -20q5 20 -2 42q-6 -20 2 -42zM3 -24q5 22 -2 46q-6 -22 2 -46zM14 -18q5 18 -2 38q-6 -18 2 -38z" fill="#d22f3c"/>';
const ear = '<path d="M-16 -34L44 -1L10 9L-2 40z" fill="#5d6a80"/><path d="M-9 -23L24 -2L6 4L1 23z" fill="#e58a94"/>';
const drops = '<circle r="6" fill="#c42835"/><circle cx="7" cy="13" r="3.500" fill="#c42835"/><circle cx="-6" cy="16" r="2.500" fill="#c42835"/>';

const flask = (color) => `<path d="M-6 -24h12v13l11 21a7 7 0 0 1 -6 10h-22a7 7 0 0 1 -6 -10l11 -21z" fill="#e9f3ff" fill-opacity=".9"/><path d="M-10 0h20l6 11a6 6 0 0 1 -5 8h-22a6 6 0 0 1 -5 -8z" fill="${color}"/><circle cx="-3" cy="8" r="2.500" fill="#fff" fill-opacity=".7"/><rect x="-8" y="-29" width="16" height="7" rx="2" fill="#9a6a3c"/>`;
const witchHat = '<path d="M-19 8Q-8 -22 12 -40Q8 -18 21 8z" fill="#3a2163"/><ellipse cx="1" cy="9" rx="36" ry="8" fill="#4c2c80"/><path d="M-18 7q19 8 38 0l-3 -9q-16 6 -31 0z" fill="#8edb4a"/>';
const leaf = '<path d="M0 -17q15 10 0 34q-15 -24 0 -34z" fill="#6fae4a"/><path d="M0 -12v27" stroke="#2f5d2c" stroke-width="2"/>';
const antler = '<path d="M0 26Q-20 8 -17 -26M-15 4Q-32 0 -36 -18M-17 -10Q-5 -14 -4 -30" fill="none" stroke="#d9b98a" stroke-width="7" stroke-linecap="round"/>';
const target = '<circle r="15" fill="#fffaf0" stroke="#c42835" stroke-width="5"/><circle r="5" fill="#c42835"/>';
const heart = (color) => `<path d="M0 14Q-20 0 -14 -10Q-7 -18 0 -8Q7 -18 14 -10Q20 0 0 14z" fill="${color}" stroke="#fff" stroke-width="2"/>`;
const wing = '<path d="M20 26Q-30 26 -34 -22Q-22 -8 -12 -10Q-16 -20 -12 -28Q-2 -10 8 -10Q18 0 20 26z" fill="#fff" stroke="#f3b6cb" stroke-width="2"/>';
const lozenge = (color) => `<path d="M0 -11L8 0L0 11L-8 0z" fill="${color}" stroke="#fff3cf" stroke-width="1.5"/>`;
const fool = jester({ edge: '#4a1a3a', trim: '#7a4a12', left: '#d83a5a', right: '#2f8f6b', bell: '#ffd45e', face: '#fff6e6', ink: '#3a1a33', accent: '#7d4cc4', paper: '#fffaf0' });
const goethe = poet({ edge: '#3f2f1f', trim: '#c9973a', hat: '#efe3c4', coat: '#3f6a8a', face: '#f7d9bd', hair: '#8a6a48', cloth: '#ffffff', paper: '#fff6dd', ink: '#33405e', leaf: '#5fa35a' });
const dove = pigeon({ edge: '#3c5a72', body: '#fdfdff', wing: '#d9e8f3', neck: '#bfe0f2', beak: '#f29b3f', eye: '#2d3b4a' });
const star = '<path d="M0 -24L6 -8L23 -7L10 4L14 21L0 12L-14 21L-10 4L-23 -7L-6 -8z" fill="#ffd45e" stroke="#7a3d12" stroke-width="3" stroke-linejoin="round"/>';
const arrow = '<path d="M-44 0H40" stroke="#d99a3c" stroke-width="4"/><path d="M36 -9L54 0L36 9z" fill="#e2467c"/><path d="M-50 -8l12 8l-12 8M-41 -8l12 8l-12 8" fill="none" stroke="#fff" stroke-width="4"/>';

// Zotteliges Fell: gezackte Aussenkante, gerade Innenkante. Fester Startwert, damit alle gleich aussehen.
function fur(out, color) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pts = [];
  const side = (x0, y0, x1, y1, nx, ny) => {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.round(len / 13);
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 0.35 + rnd() * 0.4) / n, d = out * (0.45 + rnd() * 0.75);
      pts.push(`${(x0 + (x1 - x0) * a).toFixed(1)} ${(y0 + (y1 - y0) * a).toFixed(1)}`);
      pts.push(`${(x0 + (x1 - x0) * b + nx * d).toFixed(1)} ${(y0 + (y1 - y0) * b + ny * d).toFixed(1)}`);
    }
  };
  side(0, 0, W, 0, 0, -1); side(W, 0, W, H, 1, 0); side(W, H, 0, H, 0, 1); side(0, H, 0, 0, -1, 0);
  return `<path fill="${color}" fill-rule="evenodd" d="M${pts.join('L')}ZM8 8V${H - 8}H${W - 8}V8Z"/>`;
}

const FRAMES = {
  unknown: () => wood(),
  villager: () => wood()
    + [60, 95, W - 95, W - 60].map((x) => at(x, 0, stitch) + at(x, H, stitch)).join('')
    + flip(at(8, 135, wheat)) + at(24, 4, hat, -12),
  werewolf: () => fur(13, '#5d6a80') + fur(7, '#c3cede') + flip(ear)
    + at(W - 4, 190, claw, 8) + at(2, 178, drops) + at(W - 6, 70, drops, 30, 0.8),
  seer: () => border('#6a55e8', 10) + border('#6fd3ff', 4, -1)
    + flip(at(10, 14, crystal, -35, 0.9) + at(28, 6, crystal, -70, 0.6))
    + [130, 350].map((x) => at(x, 0, starSign)).join('')
    + at(8, H - 14, card('#5a54d6', starSign), -10) + at(W - 8, H - 14, card('#4a7be8', moonSign), 10),
  witch: () => border('#3a2163', 13) + border('#7d4cc4', 8) + border('#8edb4a', 2, -5)
    + [150, 330].map((x) => at(x, H, starSign, 0, 0.9)).join('')
    + at(16, 4, witchHat, -14, 1.05) + at(W - 4, 120, starSign, 0, 1.3) + at(W - 4, 170, starSign, 0, 0.8) + at(W - 14, H - 12, card('#4c2c80', moonSign), 10, 0.9),
  hunter: () => border('#26451f', 14) + border('#4c7a37', 9) + border('#c9a25e', 2, -4)
    + flip(at(16, 12, antler, -12) + at(120, 0, leaf, 90, 0.8))
    + at(W - 4, 118, leaf, -12) + at(W + 2, 148, leaf, 28, 0.8) + at(W - 10, H - 14, leaf, -40),
  cupid: () => border('#d9467c', 12) + border('#ffb3cd', 6) + border('#fff', 2, -4)
    + flip(at(4, 22, wing)) + [110, W - 110].map((x) => at(x, 0, heart('#e2467c'), 0, 0.8)).join('')
    + at(W - 4, 130, heart('#ff7aa5'), -12, 0.8) + at(W - 4, 180, heart('#e2467c'), 15) + [70, W - 70].map((x) => at(x, H, heart('#ff7aa5'), 0, 0.7)).join(''),
  custom1: () => border('#7a3d12', 14) + border('#e08a2c', 9) + border('#ffe3a6', 2, -4)
    + flip(at(8, 10, star) + at(4, 135, diamond, 0, 1.5) + at(10, H - 8, star, 20, 0.7)) + at(110, 0, diamond) + at(W - 110, 0, diamond)
    + at(110, H, diamond) + at(W - 110, H, diamond),
  doctor: () => border('#1fb9c4', 11) + border('#c8fbff', 4, 0)
    + [[70, 0], [W - 70, 0]].map(([x, y]) => at(x, y, `<rect x="-34" y="-9" width="68" height="18" rx="5" fill="#fff"/>${cross}`)).join('')
    + at(2, 80, pill, 70) + at(W - 2, 110, pill, 110) + at(3, 215, pill, 40) + at(W - 40, H, pill, -15),
  fool: () => border('#5b2a86', 14) + border('#f0b93a', 9) + border('#fff3cf', 2, -4)
    + [80, 120, 160, 320, 360, 400].map((x, i) => at(x, H, lozenge(i % 2 ? '#d83a5a' : '#2f8f6b')) + (x > 110 ? at(x, 0, lozenge(i % 2 ? '#2f8f6b' : '#d83a5a')) : '')).join('')
    + flip(at(0, 110, lozenge('#d83a5a')) + at(0, 150, lozenge('#2f8f6b')) + at(0, 190, lozenge('#d83a5a'))) + at(20, 4, fool.mask, -8, 0.95) + at(W - 2, 135, fool.card, 7, 0.95) + at(W - 32, H - 4, fool.balls, 0, 0.95),
  dove: () => border('#4d7fa6', 13) + border('#a9d8f2', 8) + border('#fff', 2, -4) + [110, 370].map((x) => at(x, H, dove.feather, 80, 0.7)).join('')
    + at(2, 190, dove.feather, -14, 0.8) + at(48, -14, dove.perched, 0, 1.05) + at(W - 2, 120, dove.feather, 18) + at(W - 32, H - 4, dove.nest),
  goethe: () => border('#3f5f3f', 13) + border('#efe3c4', 8) + border('#c9973a', 2, -4) + flip(at(120, H, goethe.laurel, 0, 0.9)) + at(0, 165, goethe.laurel, -90, 0.8)
    + at(24, 10, goethe.head, -5, 0.95) + at(W - 2, 125, goethe.scroll, 6, 0.95) + at(W - 32, H - 8, goethe.quill, 0, 0.85),
  narrator: () => border('#7f3140', 10) + border('#e8c07d', 3, -1)
    + [110, W - 110].map((x) => at(x, 0, diamond) + at(x, H, diamond)).join('')
    + flip(at(2, 120, banner)) + flip(at(24, H - 8, books)),
};

const svg = (box, s, full = true) => `<svg viewBox="${box}"${full ? '' : ' class="drained"'} aria-hidden="true">${s}</svg>`;
const GLASS = 'M-6 -24h12v13l11 21a7 7 0 0 1 -6 10h-22a7 7 0 0 1 -6 -10l11 -21z';
const ITEM_ART = {
  heal: (full) => svg('-19 -31 38 53', full ? flask('#e2434b') : emptyFlask),
  poison: (full) => svg('-19 -31 38 53', full ? flask('#58c13c') : emptyFlask),
  shot: (full) => svg('-19 -19 38 38', full ? target : '<circle r="15" fill="#fff" fill-opacity=".25" stroke="#8c8794" stroke-width="3" stroke-dasharray="6 5"/>'),
  arrow: (full) => svg('-11 -56 22 110', at(0, 0, full ? arrow : '<path d="M-44 0H40M36 -9L54 0L36 9zM-50 -8l12 8l-12 8M-41 -8l12 8l-12 8" fill="none" stroke="#fff" stroke-width="5"/><path d="M-44 0H40M36 -9L54 0L36 9zM-50 -8l12 8l-12 8M-41 -8l12 8l-12 8" fill="none" stroke="#8c8794" stroke-width="2.5" stroke-dasharray="6 4"/>', -90)),
};
const emptyFlask = `<path d="${GLASS}" fill="#e9f3ff" fill-opacity=".35" stroke="#8c8794" stroke-width="2.5"/><path d="M-9 -26h18" stroke="#8c8794" stroke-width="4"/><path d="M-9 12l6 -13" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/>`;

// Leuchtende Fläschchen mit Eisenfassung
const vial = (light, dark) => `<path d="M-5 -20h10v8q12 6 12 18q0 14 -17 14t-17 -14q0 -12 12 -18z" fill="${dark ?? '#dfeaf0'}" fill-opacity="${dark ? 1 : 0.13}" stroke="#8d7443" stroke-width="2"/>${dark ? `<path d="M-14 4q14 -7 28 0q0 13 -14 13t-14 -13z" fill="${light}"/><path d="M-9 -4q-4 5 -2 12" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="4" cy="9" r="2" fill="#fff" fill-opacity=".6"/>` : '<path d="M-10 -4q-5 6 -1 13" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M12 1q2 9 -6 14" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-3 -18v7" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/><ellipse cy="15" rx="9" ry="1.8" fill="#fff" fill-opacity=".16"/>'}<path d="M-8 -27h16l-2 8h-12zM-4 -27l4 -5l4 5z" fill="#2d2822" stroke="#8d7443" stroke-width="1.5"/>`;
const DARK_ART = {
  heal: (full) => svg('-19 -33 38 55', full ? vial('#f0281c', '#570a0a') : vial(), full),
  poison: (full) => svg('-19 -33 38 55', full ? vial('#79dc34', '#1c4a10') : vial(), full),
  shot: (full) => svg('-19 -19 38 38', full
    ? '<circle r="15" fill="#1a0c0a" stroke="#a3201a" stroke-width="4"/><circle r="7" fill="none" stroke="#a3201a" stroke-width="2.5"/><path d="M0 -18V-9M0 18V9M-18 0H-9M18 0H9" stroke="#d8c89c" stroke-width="2.5"/><circle r="2.5" fill="#ff4a2c"/>'
    : '<circle r="15" fill="#0c0b0b" stroke="#4d4537" stroke-width="3" stroke-dasharray="6 5"/>'),
  arrow: (full) => svg('-11 -56 22 110', at(0, 0, full
    ? '<path d="M-44 0H40" stroke="#6c5231" stroke-width="4.5"/><path d="M34 -10L55 0L34 10L39 0z" fill="#c22440" stroke="#2a0509" stroke-width="1.5"/><path d="M-52 -9l13 9l-13 9M-42 -9l13 9l-13 9" fill="none" stroke="#8f3a4c" stroke-width="4"/>'
    : '<path d="M-44 0H40M36 -9L54 0L36 9zM-50 -8l12 8l-12 8" fill="none" stroke="#5d5341" stroke-width="2.5" stroke-dasharray="6 4"/>', -90)),
};
// Zeichen auf den Knöpfen
const sign = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const SIGNS = {
  claw: sign('M6 3Q9 11 5 21M12 2Q15 12 11 22M18 3Q21 11 17 21'),
  eye: sign('M2 12Q12 2 22 12Q12 22 2 12zM12 9a3 3 0 1 0 .01 0z'),
  shield: sign('M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5zM12 7V16M8 11H16'),
  heart: sign('M12 21Q2 13 3 8Q5 2 12 8Q19 2 21 8Q22 13 12 21z'),
  gavel: sign('M9 4L17 12M6 7L14 15M9 4L6 7M17 12L14 15M12 11L3 20M14 21H22'),
  skull: sign('M12 2Q20 2 20 10Q20 14 16 16V21H8V16Q4 14 4 10Q4 2 12 2zM9 10V11M15 10V11M12 18V21'),
  back: sign('M4 10H15Q20 10 20 15T15 20H9M8 6L4 10L8 14'),
  bird: sign('M2 13L7 11Q8 6 13 7Q15 3 19 5L22 7L19 9Q19 16 11 17L4 19L7 15zM8 12Q12 9 15 12M11 17V21M15 16V20'),
  quill: sign('M21 3Q10 4 7 14L3 21M21 3Q21 13 13 15H7M10 12L16 8'),
  sun: sign('M12 8a4 4 0 1 0 .01 0zM12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.500 6.500M17.500 17.500L19 19M19 5L17.500 6.500M6.500 17.500L5 19'),
  moon: sign('M15 3A9.500 9.500 0 1 0 21 16A8 8 0 0 1 15 3z'),
};
export const itemSvg = (item, full, design) => (design === 'finster' ? DARK_ART : ITEM_ART)[item](full);

export function frameSvg(role, design) {
  if (role === 'custom2') role = 'custom1';
  if (design === 'finster') return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${(DARK[role] ?? DARK.unknown)()}</svg>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${(FRAMES[role] ?? FRAMES.unknown)()}</svg>`;
}
