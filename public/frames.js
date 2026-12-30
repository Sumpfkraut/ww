import { FRAMES as DARK, ITEM_ART as DARK_ART, FX as DARK_FX, CAT_FRONT as DARK_FRONT, icon as darkIcon, head as darkHead } from './finster.js';
import { jester, pigeon, poet } from './figures.js';

// Gemalt sind Finsterwald und Rabennacht. Sie unterscheiden sich nur in Kulisse und Licht.
export const painted = (design) => design !== 'maerchen';

// Gezeichnete Rahmen pro Rolle. Alle liegen in einem Feld von 480 x 270 über dem Webcam-Bild.

export const ROLE_NAMES = {
  narrator: 'Erzähler', villager: 'Dorfbewohner', werewolf: 'Werwolf',
  seer: 'Seherin', witch: 'Hexe', hunter: 'Jäger', cupid: 'Amor', doctor: 'Arzt', fool: 'Narr', gull: 'Möwe', dove: 'Taube', zombie: 'Zombie', digger: 'Buddler', escort: 'Prostituierte', pawn: 'Bauernopfer', goethe: 'Göthe', mayor: 'Bürgermeister', croc: 'Krokodil', carrier: 'Flugzeugträger', cat: 'Katze',
};

// Zeichen für eigene Rollen
export const ICON_NAMES = { star: 'Stern', crown: 'Krone', key: 'Schlüssel', daggers: 'Dolche', mug: 'Bierkrug', purse: 'Geldbeutel', dice: 'Würfel', bell: 'Glocke', hood: 'Kapuze', snake: 'Schlange', scythe: 'Sense', priest: 'Priester', ghost: 'Geist' };

// Verbrauchsgegenstände, je einmal einsetzbar
export const ITEMS = { heal: 'Heiltrank', poison: 'Gifttrank', shot: 'Schuss', arrow: 'Liebespfeil', jet1: 'Kampfjet', jet2: 'Kampfjet' };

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
const eye = '<path d="M-32 0Q0 -32 32 0Q0 32 -32 0z" fill="#fff" stroke="#3b2f9a" stroke-width="4" stroke-linejoin="round"/><circle r="12" fill="#6a55e8"/><circle r="5.500" fill="#1d1650"/><circle cx="4" cy="-5" r="3" fill="#fff"/>';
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
const topHat = '<path d="M-14 4L-17 -30H17L14 4z" fill="#2f2a45"/><path d="M-15 -5h30l-1 9h-28z" fill="#d83a5a"/><ellipse cy="6" rx="28" ry="6" fill="#3d3759"/>';
const medal = `<path d="M-15 -32L0 -4L15 -32" fill="none" stroke="#c4473a" stroke-width="8"/><circle cy="8" r="17" fill="#ffd45e" stroke="#9a6b00" stroke-width="3"/><g transform="translate(0 8)">${starSign}</g>`;
const crocHead = '<path d="M-34 14Q-36 -14 -8 -16Q4 -14 44 -4Q54 0 46 8L-6 10L46 15Q48 25 34 25H-14Q-32 27 -34 14z" fill="#6fb354" stroke="#2f5d2c" stroke-width="3" stroke-linejoin="round"/><path d="M4 9l4 7l4 -7zM18 9l4 7l4 -7zM32 8l4 7l4 -7z" fill="#fff"/><circle cx="-10" cy="-16" r="8" fill="#fff" stroke="#2f5d2c" stroke-width="3"/><circle cx="-8" cy="-16" r="3" fill="#26321f"/>';
const catEar = '<path d="M-18 14L-10 -30L20 2z" fill="#f7c3c8" stroke="#6b3a35" stroke-width="3" stroke-linejoin="round"/><path d="M-9 6L-6 -17L10 1z" fill="#ef8f9f"/>';
const yarn = '<circle r="19" fill="#d83a5a" stroke="#7d1a2c" stroke-width="3"/><path d="M-17 -6Q0 -16 16 -9M-18 4Q0 -6 18 2M-12 14Q2 4 16 9M-6 -18Q-12 0 -4 18M6 -18Q0 0 8 17" fill="none" stroke="#ff9fb1" stroke-width="2"/><path d="M-14 13Q-34 26 -44 12" fill="none" stroke="#d83a5a" stroke-width="3" stroke-linecap="round"/>';
const bone = '<path d="M-22 0H20M-12 -10V10M-3 -12V12M6 -10V10M20 0L34 -11V11z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22 -13Q-44 -9 -44 0T-22 13z" fill="#fff"/><circle cx="-33" cy="-3" r="3" fill="#4a2718"/>';
const paw = '<g fill="#6b3a35"><ellipse cy="5" rx="9" ry="7"/><circle cx="-10" cy="-5" r="4"/><circle cx="-3.500" cy="-10" r="4"/><circle cx="4" cy="-10" r="4"/><circle cx="10.500" cy="-5" r="4"/></g>';
const bow = (wood, grip, string) => `<path d="M-8 -50V50" stroke="${string}" stroke-width="2"/><path d="M-8 -52Q-2 -44 2 -34Q16 -14 13 0Q16 14 2 34Q-2 44 -8 52" fill="none" stroke="#4a2718" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8 -52Q-2 -44 2 -34Q16 -14 13 0Q16 14 2 34Q-2 44 -8 52" fill="none" stroke="${wood}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.500 -8V8" stroke="${grip}" stroke-width="8" stroke-linecap="round"/>`;
const potato = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" transform="rotate(${r} ${x} ${y})" fill="#d9ab6b" stroke="#6b3f28" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 1}" r="1" fill="#8a5a34"/><circle cx="${x + 3}" cy="${y + 2}" r="1" fill="#8a5a34"/>`;
const basket = `<path d="M-24 -6Q-20 -42 0 -42T24 -6" fill="none" stroke="#6b3f28" stroke-width="7"/><path d="M-24 -6Q-20 -42 0 -42T24 -6" fill="none" stroke="#c08561" stroke-width="3.500"/>${potato(-14, -9, -15)}${potato(14, -9, 15)}${potato(-5, -16, 10)}${potato(7, -17, -20)}${potato(0, -7, 0)}<path d="M-29 -5H29L22 24Q0 30 -22 24z" fill="#c08561" stroke="#6b3f28" stroke-width="3" stroke-linejoin="round"/><path d="M-26 4H26M-24 13H24M-17 -4L-13 25M-6 -4L-4 27M6 -4L4 27M17 -4L13 25" stroke="#8a5a34" stroke-width="2"/>`;
const reeds = '<path d="M-12 40Q-10 0 -16 -24M0 40V-34M12 40Q10 6 18 -16" fill="none" stroke="#4c7a37" stroke-width="4" stroke-linecap="round"/><path d="M-16 -26v-14M0 -36v-14M18 -18v-14" stroke="#8a5320" stroke-width="8" stroke-linecap="round"/>';
// Möwe, Zombie, Buddler, Prostituierte und Bauernopfer
const gullHead = '<path d="M-4 36Q-13 22 -9 8Q-16 -4 -9 -17Q0 -31 16 -26Q32 -19 30 2Q30 18 37 31Q18 40 -4 36z" fill="#fff" stroke="#3c5a72" stroke-width="3" stroke-linejoin="round"/><path d="M-2 0L-30 -10L-24 22z" fill="#d5404a"/><path d="M-6 -17Q-24 -27 -38 -17Q-39 -11 -35 -7Q-24 -13 -2 1z" fill="#ffc53d" stroke="#3c5a72" stroke-width="3" stroke-linejoin="round"/><path d="M-2 1L-27 19Q-27 27 -20 26L-4 14z" fill="#ffc53d" stroke="#3c5a72" stroke-width="3" stroke-linejoin="round"/><circle cx="8" cy="-10" r="6" fill="#ffe36b" stroke="#3c5a72" stroke-width="2.500"/><circle cx="7" cy="-10" r="2.600" fill="#26321f"/>';
const fish = '<path d="M-24 0Q-6 -17 16 -2L30 -13V13L16 2Q-6 17 -24 0z" fill="#8fc7e8" stroke="#3c5a72" stroke-width="3" stroke-linejoin="round"/><circle cx="-13" cy="-3" r="2.500" fill="#26321f"/><path d="M-4 -8Q1 0 -4 8M5 -6Q9 0 5 6" fill="none" stroke="#3c5a72" stroke-width="2"/>';
const zombieHead = '<path d="M-25 -10Q-28 -34 0 -34T25 -10L23 12Q20 33 0 33T-23 12z" fill="#9ccc5a" stroke="#355c1d" stroke-width="3" stroke-linejoin="round"/><path d="M-26 -8Q-32 -36 -4 -37Q24 -40 27 -10L18 -20L12 -12L4 -22L-5 -13L-13 -22L-18 -10z" fill="#4c4a3a" stroke="#2f2e22" stroke-width="2.500" stroke-linejoin="round"/><circle cx="-10" cy="1" r="8" fill="#fff" stroke="#355c1d" stroke-width="2.500"/><circle cx="12" cy="0" r="5.500" fill="#fff" stroke="#355c1d" stroke-width="2.500"/><circle cx="-9" cy="2" r="2.600" fill="#c42835"/><circle cx="12" cy="1" r="2" fill="#c42835"/><path d="M-13 15H14Q14 26 1 26T-13 15z" fill="#4a1f24" stroke="#355c1d" stroke-width="2.500" stroke-linejoin="round"/><path d="M-8 16v5h5v-5zM5 16v4h5v-4z" fill="#fff"/><path d="M14 -13L23 -5M15 -5L21 -13" stroke="#355c1d" stroke-width="2" stroke-linecap="round"/>';
const soil = '<path d="M-30 24Q-24 10 -10 12Q0 4 12 12Q26 10 30 24z" fill="#8a5a34" stroke="#4a2718" stroke-width="3" stroke-linejoin="round"/>';
const zombieHand = '<path d="M-10 22Q-9 6 -15 -4L-24 -14Q-22 -21 -16 -17L-9 -9L-13 -28Q-9 -34 -5 -28L-2 -12L1 -32Q6 -37 9 -31L8 -11L15 -25Q21 -28 22 -21L15 -3Q12 8 12 22z" fill="#9ccc5a" stroke="#355c1d" stroke-width="3" stroke-linejoin="round"/>' + soil;
const spade = '<path d="M0 -36V8" stroke="#4a2718" stroke-width="8"/><path d="M0 -36V8" stroke="#c08561" stroke-width="4"/><path d="M-9 -38H9" stroke="#4a2718" stroke-width="7" stroke-linecap="round"/><path d="M-11 6H11V22Q8 32 0 36Q-8 32 -11 22z" fill="#c9d6e2" stroke="#4a2718" stroke-width="3" stroke-linejoin="round"/>';
const grave = '<path d="M-26 22V-14Q-26 -34 -6 -34T14 -14V22z" fill="#b9c3cc" stroke="#46505c" stroke-width="3"/><path d="M-6 -24V-2M-14 -16H2" stroke="#6b7682" stroke-width="5" stroke-linecap="round"/><path d="M-26 0Q-20 -2 -21 8T-26 14z" fill="#7bb05a"/>' + at(22, -4, spade, 10, 0.72) + '<path d="M-36 32Q-30 16 -14 19Q-2 10 12 18Q30 15 36 32z" fill="#8a5a34" stroke="#4a2718" stroke-width="3" stroke-linejoin="round"/>';
const redLamp = '<path d="M-9 -26Q-9 -38 0 -38T9 -26" fill="none" stroke="#4a2718" stroke-width="4"/><path d="M-15 -14L-8 -27H8L15 -14z" fill="#8a4a3a" stroke="#4a2718" stroke-width="3" stroke-linejoin="round"/><path d="M-14 -14H14L11 18H-11z" fill="#ff5470" stroke="#4a2718" stroke-width="3"/><path d="M0 -8Q10 4 5 11Q0 16 -5 11Q-10 4 0 -8z" fill="#ffe36b"/><path d="M-16 18H16V25H-16z" fill="#8a4a3a" stroke="#4a2718" stroke-width="3"/>';
const handFan = [-66, -44, -22, 0, 22, 44, 66].map((r, i) => at(0, 24, '<path d="M0 0L-10 -50Q0 -60 10 -50z" fill="' + (i % 2 ? '#ff6f86' : '#d83a5a') + '" stroke="#7d1a2c" stroke-width="2.500" stroke-linejoin="round"/><path d="M-8 -44Q0 -52 8 -44" fill="none" stroke="#fff" stroke-width="2.500"/>', r)).join('') + '<circle cy="24" r="6" fill="#ffd45e" stroke="#7d1a2c" stroke-width="2.500"/>';
const roseBloom = '<path d="M-2 6Q2 22 -4 36M-1 22Q12 12 20 18Q12 30 -1 25" fill="#6fae4a" stroke="#2f5d2c" stroke-width="3"/><circle cy="-10" r="18" fill="#e2434b" stroke="#7d1a2c" stroke-width="3"/><path d="M-9 -12Q0 -24 9 -12Q8 0 0 -1T-3 -12M-17 -6Q-8 8 6 4M17 -10Q18 2 6 5" fill="none" stroke="#7d1a2c" stroke-width="2.500" stroke-linecap="round"/>';
const chessPawn = '<path d="M-9 -6H9L13 18H-13z" fill="#e0ad74" stroke="#6b3f28" stroke-width="3" stroke-linejoin="round"/><circle cy="-20" r="13" fill="#e9be8a" stroke="#6b3f28" stroke-width="3"/><path d="M-15 -8H15V-1H-15z" fill="#d79a6c" stroke="#6b3f28" stroke-width="3" stroke-linejoin="round"/><path d="M-22 31Q-22 17 -12 17H12Q22 17 22 31z" fill="#d79a6c" stroke="#6b3f28" stroke-width="3" stroke-linejoin="round"/><path d="M8 -29L2 -25L5 -20L-1 -15M-6 -1L-1 4L-5 9L1 17" fill="none" stroke="#6b3f28" stroke-width="2" stroke-linejoin="round"/><path d="M-6 -27Q-4 -30 0 -30" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><path d="M-30 33Q-24 27 -16 31Q0 27 17 31Q26 28 30 34Q12 38 -8 36Q-24 38 -30 33z" fill="#c42835"/>';
const stocks = '<path d="M-27 34V-26M27 34V-26" stroke="#4a2718" stroke-width="10"/><path d="M-27 33V-25M27 33V-25" stroke="#a4694a" stroke-width="5"/><path d="M-34 -20H34V8H-34z" fill="#c08561" stroke="#4a2718" stroke-width="3"/><path d="M-34 -6H34" stroke="#4a2718" stroke-width="2.500"/><g fill="#4a2718"><circle cy="-6" r="8"/><circle cx="-19" cy="-6" r="4.500"/><circle cx="19" cy="-6" r="4.500"/></g>';
const goat = '<path d="M-12 -14Q-30 -20 -26 -36M12 -14Q30 -20 26 -36" fill="none" stroke="#6b3f28" stroke-width="8" stroke-linecap="round"/><path d="M-14 -8L-32 -4L-14 4zM14 -8L32 -4L14 4z" fill="#e9d9c4" stroke="#6b3f28" stroke-width="3" stroke-linejoin="round"/><path d="M-15 -14Q0 -22 15 -14L10 18Q0 28 -10 18z" fill="#fff6e6" stroke="#6b3f28" stroke-width="3"/><path d="M-5 24L0 36L5 24z" fill="#e9d9c4" stroke="#6b3f28" stroke-width="2.500" stroke-linejoin="round"/><circle cx="-7" cy="-3" r="2.800" fill="#26321f"/><circle cx="7" cy="-3" r="2.800" fill="#26321f"/><path d="M-4 14L0 17L4 14" fill="none" stroke="#6b3f28" stroke-width="2.500" stroke-linecap="round"/>';
const teeth = (y, d) => `<path d="${Array.from({ length: 14 }, (_, i) => `M${108 + i * 19} ${y}l7 ${d}l7 ${-d}z`).join('')}" fill="#fff" stroke="#2f5d2c" stroke-width="1.5"/>`;

const ink = (color, d, width = 3) => `<path d="${d}" fill="${color}" stroke="#4a2718" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dagger = ink('#e6edf5', 'M-4.500 10V-24L0 -33L4.500 -24V10z') + ink('#ffd45e', 'M-11 9H11V14H-11z') + ink('#a4694a', 'M-3 14H3V23H-3z') + '<circle cy="26" r="4" fill="#ffd45e" stroke="#4a2718" stroke-width="3"/>';
const die = (color, dots) => `<rect x="-13" y="-13" width="26" height="26" rx="5" fill="${color}" stroke="#4a2718" stroke-width="3"/>${dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600" fill="#4a2718"/>`).join('')}`;
// Flugzeugträger: Schiff, Kampfjet (Nase nach rechts oben), Anker und Fliegerbombe
const ship = ink('#7d93a8', 'M-34 4H34L25 21H-24z') + ink('#a9bccd', 'M-36 -2H36V5H-36z') + ink('#c9d6e2', 'M6 -2V-15H22V-2zM11 -15V-22H18V-15z') + '<path d="M14.500 -22V-29M8 -8H20" stroke="#4a2718" stroke-width="3"/><path d="M-28 -4L-13 -4L-20 -12zM-12 -4H1L-5 -11z" fill="#d83a5a"/><path d="M-34 24Q-25 17 -17 24T0 24T17 24T34 24" fill="none" stroke="#4fb4f5" stroke-width="4" stroke-linecap="round"/>';
const jet = at(0, 0, ink('#ffb92e', 'M-5 22L0 34L5 22z', 2) + ink('#a9bccd', 'M0 -31Q6 -20 6 -8L28 10V16L6 12V17L14 23V26H-14V23L-6 17V12L-28 16V10L-6 -8Q-6 -20 0 -31z') + '<path d="M0 -21Q4 -15 3 -7H-3Q-4 -15 0 -21z" fill="#4fb4f5" stroke="#4a2718" stroke-width="2"/><path d="M0 0V18" stroke="#5d6a80" stroke-width="3"/>', 45);
const anchor = '<circle cy="-31" r="6" fill="none" stroke="#4a2718" stroke-width="7"/><circle cy="-31" r="6" fill="none" stroke="#c9d6e2" stroke-width="3"/>' + ink('#a9bccd', 'M-3.5 -24H3.5V22Q18 19 22 6L15 9L27 -5L34 12L28 9Q22 32 0 35Q-22 32 -28 9L-34 12L-27 -5L-15 9L-22 6Q-18 19 -3.5 22z') + ink('#7d93a8', 'M-15 -19H15V-12H-15z');
const bomb = ink('#7d93a8', 'M-10 -30H10L7 -16H-7z') + ink('#5d6a80', 'M0 30Q-13 18 -13 0Q-13 -14 -6 -18H6Q13 -14 13 0Q13 18 0 30z') + '<path d="M-13 1H13V8H-12.500z" fill="#d83a5a"/><path d="M-7 -8Q-8 0 -7 -2" stroke="#c9d6e2" stroke-width="3" stroke-linecap="round"/>';
const ICONS = {
  star,
  crown: ink('#ffd45e', 'M-24 18L-28 -14L-13 -1L0 -24L13 -1L28 -14L24 18z') + ink('#e0a52c', 'M-24 11H24V20H-24z') + '<circle cy="2" r="4" fill="#d83a5a"/><circle cx="-14" cy="5" r="3" fill="#4fb4f5"/><circle cx="14" cy="5" r="3" fill="#4fb4f5"/>',
  key: at(0, 0, '<circle cy="-15" r="10" fill="none" stroke="#4a2718" stroke-width="11"/><circle cy="-15" r="10" fill="none" stroke="#ffd45e" stroke-width="5.500"/>' + ink('#ffd45e', 'M-3.500 -4H3.500V27H-3.500zM3.500 13H13V19H3.500zM3.500 21H11V27H3.500z', 2.5), 40, 1.05),
  daggers: at(0, 0, dagger, 40) + at(0, 0, dagger, -40),
  mug: '<path d="M15 -7H22Q28 -7 28 2T18 14H14" fill="none" stroke="#4a2718" stroke-width="9"/><path d="M15 -7H22Q28 -7 28 2T18 14H14" fill="none" stroke="#c08561" stroke-width="4"/>' + ink('#e0a52c', 'M-20 -12H16V20Q-2 26 -20 20z') + '<path d="M-9 -8V19M4 -8V19" stroke="#b57a18" stroke-width="3"/>' + ink('#fff', 'M-22 -10Q-30 -20 -18 -22Q-12 -32 -2 -25Q10 -32 13 -21Q24 -18 18 -9Q12 -4 8 -9Q4 -2 -3 -8Q-6 6 -12 -1Q-13 -8 -22 -10z'),
  purse: ink('#c08561', 'M-9 -12Q-28 4 -24 18Q-20 27 0 27T24 18Q28 4 9 -12z') + ink('#d79a6c', 'M-10 -13L-17 -26Q-8 -21 0 -27Q8 -21 17 -26L10 -13z') + ink('#ffd45e', 'M-12 -14H12V-9H-12z', 2.5) + '<circle cy="9" r="9" fill="#ffd45e" stroke="#9a6b00" stroke-width="2.500"/><path d="M0 4V14" stroke="#9a6b00" stroke-width="3" stroke-linecap="round"/>',
  dice: at(-10, 8, die('#fff', [[-6, -6], [6, 6], [0, 0], [6, -6], [-6, 6]]), -14) + at(13, -11, die('#ffe3a6', [[-5, -5], [5, 5]]), 18, 0.95),
  bell: '<circle cy="-24" r="5" fill="none" stroke="#4a2718" stroke-width="4"/><circle cy="22" r="6" fill="#c08561" stroke="#4a2718" stroke-width="3"/>' + ink('#ffd45e', 'M-26 18Q-17 10 -16 -4Q-15 -20 0 -20T16 -4Q17 10 26 18z') + '<path d="M-19 10H19" stroke="#b57a18" stroke-width="3"/><path d="M-8 -9Q-6 -14 -2 -14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  hood: ink('#5a4a8a', 'M0 -29Q23 -20 22 3Q31 16 27 26H-27Q-31 16 -22 3Q-23 -20 0 -29z') + ink('#221a3a', 'M0 -17Q14 -10 13 5Q11 17 0 19Q-11 17 -13 5Q-14 -10 0 -17z', 2.5) + '<path d="M-8 0L-2 3M8 0L2 3" stroke="#ffd45e" stroke-width="3.500" stroke-linecap="round"/>',
  snake: '<path d="M-22 22H14Q26 22 24 12T10 4H-4Q-15 3 -14 -7T0 -18" fill="none" stroke="#2f5d2c" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22 22H14Q26 22 24 12T10 4H-4Q-15 3 -14 -7T0 -18" fill="none" stroke="#7bd13f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16 22H12M8 4H-2" stroke="#cfe88a" stroke-width="3" stroke-dasharray="4 6"/><path d="M15 -18H26L30 -22M26 -18L30 -14" fill="none" stroke="#d83a5a" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="4" cy="-19" rx="13" ry="9" fill="#7bd13f" stroke="#2f5d2c" stroke-width="3"/><circle cx="7" cy="-22" r="2.800" fill="#26321f"/>',
  scythe: '<path d="M14 -24L-6 28" stroke="#4a2718" stroke-width="9" stroke-linecap="round"/><path d="M14 -24L-6 28" stroke="#c08561" stroke-width="4" stroke-linecap="round"/>' + ink('#e6edf5', 'M17 -19Q-10 -21 -28 4Q-22 -30 17 -30z'),
  priest: ink('#3a3350', 'M-9 28Q-10 8 6 5H12Q28 8 29 28z') + ink('#3a3350', 'M-6 20L-22 6L-15 -1L4 9z') + ink('#fff', 'M4 4H15V10H4z', 2) + '<circle cx="9" cy="-7" r="11" fill="#f7d9bd" stroke="#4a2718" stroke-width="3"/>' + ink('#c9ced8', 'M-3 -8Q-3 -20 9 -20T21 -8Q15 -14 9 -14T-3 -8z', 2.5) + '<g fill="#2d3b4a"><circle cx="5" cy="-6" r="1.800"/><circle cx="13" cy="-6" r="1.800"/></g><path d="M6 0H12" stroke="#4a2718" stroke-width="2" stroke-linecap="round"/>' + ink('#ffd45e', 'M-22 -32H-16V-24H-9V-18H-16V0H-22V-18H-29V-24H-22z') + '<circle cx="-18.500" cy="3" r="5" fill="#f7d9bd" stroke="#4a2718" stroke-width="2.500"/>',
  ghost: ink('#fff', 'M-20 26V-6Q-20 -28 0 -28T20 -6V26L13 19L7 27L0 19L-7 27L-13 19z') + '<g fill="#3b2f5a"><ellipse cx="-7" cy="-8" rx="3.800" ry="5.500"/><ellipse cx="7" cy="-8" rx="3.800" ry="5.500"/><ellipse cy="6" rx="4.500" ry="6"/></g><g fill="#ffb3cd"><circle cx="-13" cy="1" r="3"/><circle cx="13" cy="1" r="3"/></g>',
};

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
    + flip(at(8, 135, wheat)) + at(24, 4, hat, -12) + at(W - 23, H - 10, basket, 0, 0.8),
  werewolf: () => fur(13, '#5d6a80') + fur(7, '#c3cede') + flip(ear)
    + at(W - 4, 190, claw, 8) + at(2, 178, drops) + at(W - 6, 70, drops, 30, 0.8),
  seer: () => border('#6a55e8', 10) + border('#6fd3ff', 4, -1)
    + flip(at(10, 14, crystal, -35, 0.9) + at(28, 6, crystal, -70, 0.6))
    + [130, 350].map((x) => at(x, 0, starSign)).join('') + at(20, 10, eye, -8, 0.95)
    + at(8, H - 14, card('#5a54d6', starSign), -10) + at(W - 8, H - 14, card('#4a7be8', moonSign), 10),
  witch: () => border('#3a2163', 13) + border('#7d4cc4', 8) + border('#8edb4a', 2, -5)
    + [150, 330].map((x) => at(x, H, starSign, 0, 0.9)).join('')
    + at(16, 4, witchHat, -14, 1.05) + at(W - 4, 120, starSign, 0, 1.3) + at(W - 4, 170, starSign, 0, 0.8) + at(W - 14, H - 12, card('#4c2c80', moonSign), 10, 0.9),
  hunter: () => border('#26451f', 14) + border('#4c7a37', 9) + border('#c9a25e', 2, -4)
    + flip(at(16, 12, antler, -12) + at(120, 0, leaf, 90, 0.8))
    + at(W - 4, 118, leaf, -12) + at(W + 2, 148, leaf, 28, 0.8) + at(W - 10, H - 14, leaf, -40),
  cupid: (ready) => border('#d9467c', 12) + border('#ffb3cd', 6) + border('#fff', 2, -4)
    + flip(at(4, 22, wing)) + [110, W - 110].map((x) => at(x, 0, heart('#e2467c'), 0, 0.8)).join('')
    + at(W, 145, ready ? bow('#ff7aa5', '#e2467c', '#fff') : bow('#b5753f', '#7a3d12', '#fff')) + [70, W - 70].map((x) => at(x, H, heart('#ff7aa5'), 0, 0.7)).join(''),
  custom1: (ready, icon) => border('#7a3d12', 14) + border('#e08a2c', 9) + border('#ffe3a6', 2, -4)
    + flip(at(4, 135, diamond, 0, 1.5) + at(6, H - 6, diamond, 0, 1.5)) + at(W - 6, 6, diamond, 0, 1.5) + at(12, 10, ICONS[icon], 0, 1.15) + at(110, 0, diamond) + at(W - 110, 0, diamond)
    + at(110, H, diamond) + at(W - 110, H, diamond),
  doctor: () => border('#1fb9c4', 11) + border('#c8fbff', 4, 0)
    + [[70, 0], [W - 70, 0]].map(([x, y]) => at(x, y, `<rect x="-34" y="-9" width="68" height="18" rx="5" fill="#fff"/>${cross}`)).join('')
    + at(2, 80, pill, 70) + at(W - 2, 110, pill, 110) + at(3, 215, pill, 40) + at(W - 40, H, pill, -15),
  fool: () => border('#5b2a86', 14) + border('#f0b93a', 9) + border('#fff3cf', 2, -4)
    + [80, 120, 160, 320, 360, 400].map((x, i) => at(x, H, lozenge(i % 2 ? '#d83a5a' : '#2f8f6b')) + (x > 110 ? at(x, 0, lozenge(i % 2 ? '#2f8f6b' : '#d83a5a')) : '')).join('')
    + flip(at(0, 110, lozenge('#d83a5a')) + at(0, 150, lozenge('#2f8f6b')) + at(0, 190, lozenge('#d83a5a'))) + at(20, 4, fool.mask, -8, 0.95) + at(W - 2, 135, fool.card, 7, 0.95) + at(W - 32, H - 4, fool.balls, 0, 0.95),
  dove: () => border('#4d7fa6', 13) + border('#a9d8f2', 8) + border('#fff', 2, -4) + [110, 370].map((x) => at(x, H, dove.feather, 80, 0.7)).join('')
    + at(2, 190, dove.feather, -14, 0.8) + at(48, -14, dove.perched, 0, 1.05) + at(W - 2, 120, dove.feather, 18) + at(W - 32, H - 4, dove.nest),
  gull: () => border('#4d7fa6', 13) + border('#dfeef8', 8) + border('#ffc53d', 2, -4) + [110, 370].map((x) => at(x, H, dove.feather, 80, 0.7)).join('')
    + at(24, 10, gullHead, 0, 1.1) + at(0, 185, dove.feather, -14, 0.8) + at(W - 2, 120, fish, 80) + at(W - 34, H - 8, fish, -12, 0.85),
  zombie: () => border('#355c1d', 14) + border('#7bb043', 9) + border('#d6f08a', 2, -4) + [110, 370].map((x) => at(x, H - 8, soil, 0, 0.6)).join('')
    + at(22, 14, zombieHead, -6, 1.1) + at(0, 180, zombieHand, 0, 0.7) + at(W - 26, H - 22, zombieHand, 0, 1.15) + at(W - 2, 115, drops.replaceAll('#c42835', '#7bd13f'), 0, 1.1),
  digger: () => border('#4a2718', 14) + border('#a4694a', 9) + border('#e9c48f', 2, -4) + [120, 240].map((x) => at(x, H - 8, soil, 0, 0.55)).join('')
    + at(26, 12, grave, -3, 1.05) + at(W - 2, 125, spade, 14, 1.05) + at(W - 34, H - 14, soil, 0, 1.05),
  escort: () => border('#7d1a2c', 14) + border('#ff8ba0', 9) + border('#fff', 2, -4) + [110, 370].map((x) => at(x, H, lozenge('#d83a5a'))).join('')
    + at(26, 14, handFan, -10) + at(W - 2, 122, redLamp, 0, 1.15) + at(W - 28, H - 18, roseBloom, 8, 1.05),
  pawn: () => border('#6b3f28', 14) + border('#d79a6c', 9) + border('#c4473a', 2, -4) + [110, 370].map((x) => at(x, H, stitch)).join('')
    + at(18, 12, chessPawn, -6, 1.15) + at(W - 2, 122, goat) + at(W - 38, H - 20, stocks, 0, 0.95),
  goethe: (ready = true) => border('#3f5f3f', 13) + border('#efe3c4', 8) + border('#c9973a', 2, -4) + flip(at(120, H, goethe.laurel, 0, 0.9)) + at(0, 165, goethe.laurel, -90, 0.8)
    + at(24, 10, goethe.head, -5, 0.95) + at(W - 2, 125, goethe.scroll, 6, 0.95) + at(W - 32, H - 8, (ready ? goethe.plume : '') + goethe.jar, 0, 0.85),
  mayor: () => border('#7d1a2c', 14) + border('#f0b93a', 9) + border('#fff3cf', 2, -4) + [110, 370].map((x) => at(x, H, starSign, 0, 0.9)).join('')
    + at(24, 10, topHat, -10, 1.1) + at(W - 2, 130, medal) + at(2, 175, lozenge('#d83a5a'), 0, 1.4) + at(W - 14, H - 10, starSign, 0, 1.3),
  croc: () => border('#2f5d2c', 14) + border('#6fb354', 9) + border('#cfe88a', 2, -4) + teeth(4, 11) + teeth(H - 4, -11)
    + at(32, 6, crocHead, -4, 1.1) + at(W - 4, 140, reeds) + at(2, 185, reeds, 0, 0.75),
  carrier: () => border('#2c4257', 14) + border('#7d93a8', 9) + border('#dcecf7', 2, -4) + [110, 370].map((x) => at(x, H, lozenge('#4fb4f5'))).join('')
    + at(24, 12, ship, 0, 1.2) + at(W - 2, 125, anchor, 6, 1.05) + at(W - 48, H - 12, bomb, -70, 0.85) + at(W - 20, H - 16, bomb, -20, 0.85),
  cat: () => border('#6b3a35', 14) + border('#eba5ae', 9) + border('#ffe6e6', 2, -4) + flip(at(26, 0, catEar, -14))
    + [110, 370].map((x) => at(x, H, paw, x > 200 ? 14 : -14, 0.8)).join('') + at(0, 150, paw, 80, 0.9),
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
  jet1: (full) => svg('-37 -37 74 74', jet, full),
  jet2: (full) => svg('-37 -37 74 74', jet, full),
};
const emptyFlask = `<path d="${GLASS}" fill="#e9f3ff" fill-opacity=".35" stroke="#8c8794" stroke-width="2.5"/><path d="M-9 -26h18" stroke="#8c8794" stroke-width="4"/><path d="M-9 12l6 -13" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/>`;

// Zeichen auf den Knöpfen
const sign = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const SIGNS = {
  claw: sign('M6 3Q9 11 5 21M12 2Q15 12 11 22M18 3Q21 11 17 21'),
  eye: sign('M2 12Q12 2 22 12Q12 22 2 12zM12 9a3 3 0 1 0 .01 0z'),
  shield: sign('M12 2L20 5V11Q20 18 12 22Q4 18 4 11V5zM12 7V16M8 11H16'),
  heart: sign('M12 21Q2 13 3 8Q5 2 12 8Q19 2 21 8Q22 13 12 21z'),
  gavel: sign('M9 4L17 12M6 7L14 15M9 4L6 7M17 12L14 15M12 11L3 20M14 21H22'),
  skull: sign('M12 2Q20 2 20 10Q20 14 16 16V21H8V16Q4 14 4 10Q4 2 12 2zM9 10V11M15 10V11M12 18V21'),
  paw: '<svg viewBox="0 0 24 24" aria-hidden="true"><g style="fill:currentColor;stroke:none"><path d="M12 11.500C15 11.500 18.500 16 18.500 18.700C18.500 22.500 14.500 20.500 12 20.500S5.500 22.500 5.500 18.700C5.500 16 9 11.500 12 11.500z"/><ellipse cx="3.800" cy="11.500" rx="2.200" ry="3"/><ellipse cx="8.800" cy="6" rx="2.300" ry="3.400"/><ellipse cx="15.200" cy="6" rx="2.300" ry="3.400"/><ellipse cx="20.200" cy="11.500" rx="2.200" ry="3"/></g></svg>',
  tick: sign('M12 3a9 9 0 1 0 .01 0zM8 12L11 15L16 9'),
  aim: sign('M12 5a7 7 0 1 0 .01 0zM12 1V8M12 16V23M1 12H8M16 12H23'),
  out: sign('M13 4H5V20H13M10 12H21M17 8L21 12L17 16'),
  back: sign('M4 10H15Q20 10 20 15T15 20H9M8 6L4 10L8 14'),
  germ: sign('M12 6a6 6 0 1 0 .01 0zM12 6V2M12 18V22M6 12H2M18 12H22M7.800 7.800L5 5M16.200 7.800L19 5M7.800 16.200L5 19M16.200 16.200L19 19M10 11V11.100M14 13V13.100'),
  spade: sign('M15 3L21 9M18 6L10 14M7 11L13 17Q11 22 3 21Q2 13 7 11z'),
  bed: sign('M3 5V20M3 16H21V20M21 16V13Q21 10 18 10H10V16M6.500 10.500a1.500 1.500 0 1 0 .01 0z'),
  bird: sign('M2 13L7 11Q8 6 13 7Q15 3 19 5L22 7L19 9Q19 16 11 17L4 19L7 15zM8 12Q12 9 15 12M11 17V21M15 16V20'),
  quill: sign('M21 3Q10 4 7 14L3 21M21 3Q21 13 13 15H7M10 12L16 8'),
  sun: sign('M12 8a4 4 0 1 0 .01 0zM12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.500 6.500M17.500 17.500L19 19M19 5L17.500 6.500M6.500 17.500L5 19'),
  moon: sign('M15 3A9.500 9.500 0 1 0 21 16A8 8 0 0 1 15 3z'),
};
// Gebiss, Schild und Todeszeichen. Der dunkle Teil des Gebisses liegt aussen, die Zähne zeigen zur Mitte.
const fang = (x, w, h) => `<path d="M${x - w} 40H${x + w}Q${x + w * 0.5} ${40 + h * 0.6} ${x} ${40 + h}Q${x - w * 0.5} ${40 + h * 0.6} ${x - w} 40z"/>`;
const jaw = svg('0 0 480 122', `<path d="M0 0H480V44Q440 58 400 46T320 46T240 46T160 46T80 46T0 46z" fill="#8f1f33"/><g fill="#fffdf2" stroke="#4a1420" stroke-width="3" stroke-linejoin="round">${[[25, 18, 34], [68, 18, 40], [110, 18, 48], [155, 20, 80], [198, 15, 46], [240, 18, 36], [282, 15, 46], [325, 20, 80], [370, 18, 48], [412, 18, 40], [455, 18, 34]].map((f) => fang(...f)).join('')}</g>`);
const LIGHT_FX = {
  up: jaw, down: jaw,
  ward: svg('-26 -30 52 62', '<path d="M0 -27L23 -19V2Q23 20 0 29Q-23 20 -23 2V-19z" fill="#1fa58f" stroke="#fff" stroke-width="4"/><path d="M0 -27L23 -19V2Q23 20 0 29Q-23 20 -23 2V-19z" fill="none" stroke="#0d5f56" stroke-width="1.500"/><path d="M-4.500 -14h9v9h9v9h-9v9h-9v-9h-9v-9h9z" fill="#fff"/>'),
  love: svg('-20 -18 40 36', heart('#ff4f93')),
  quill: svg('0 -74 37 78', goethe.plume),
  pills: ['#ef6a6a', '#1fb9c4', '#ffd45e'].map((c) => svg('-15 -15 30 30', at(0, 0, pill.replace('#ef6a6a', c), -45))),
  bomb: svg('-16 -33 32 66', bomb),
  boom: svg('-60 -60 120 120', [[58, '#e8472b', 0], [44, '#ff9a2e', 14], [27, '#ffe27a', 4]].map(([r, c, turn]) => `<path transform="rotate(${turn})" d="M${Array.from({ length: 24 }, (_, i) => { const q = i % 2 ? r * 0.66 : r * (i % 4 ? 0.88 : 1), a = (i * Math.PI) / 12; return `${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; }).join('L')}z" fill="${c}" stroke="#4a1420" stroke-width="2.500" stroke-linejoin="round"/>`).join('') + '<circle r="9" fill="#fff"/>'),
  skull: svg('-30 -32 60 64', '<path d="M0 -28Q25 -28 25 -4Q25 8 15 13V26H-15V13Q-25 8 -25 -4Q-25 -28 0 -28z" fill="#fff" stroke="#2f2a49" stroke-width="3"/><g fill="#2f2a49"><circle cx="-10" cy="-3" r="6.500"/><circle cx="10" cy="-3" r="6.500"/><path d="M0 4l4 8h-8z"/></g><path d="M-6 17V26M0 17V26M6 17V26" stroke="#2f2a49" stroke-width="2.500"/>'),
  poison: svg('-34 -30 68 60', '<g fill="#7bd13f" stroke="#2c6b17" stroke-width="2.500"><circle cx="-14" cy="6" r="15"/><circle cx="13" cy="9" r="13"/><circle cx="2" cy="-10" r="14"/><circle cx="24" cy="-14" r="6"/><circle cx="-24" cy="-16" r="5"/></g><g fill="#fff" fill-opacity=".8"><circle cx="-19" cy="0" r="3.500"/><circle cx="-3" cy="-15" r="3.500"/><circle cx="9" cy="4" r="3"/></g>'),
};
// Was vor der Katze liegt, sie selbst läuft auf der unteren Rahmenleiste.
export const catFront = (design) => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${painted(design) ? DARK_FRONT : at(W, 130, bone, 75, 0.9) + at(W - 30, H - 8, yarn)}</svg>`;
export const fxArt = (design) => (painted(design) ? DARK_FX : LIGHT_FX);
export const itemSvg = (item, full, design) => (painted(design) ? DARK_ART : ITEM_ART)[item](full);

// Icon einer Rolle für Rollenkarte und Rollenübersicht. Eigene Rollen bringen ihr gewähltes Zeichen mit.
// Amors Flügel aus einzelnen Federn, die vom Ansatz aus gefächert sind
const feather = (r, l, fill) => `<path d="M0 4Q${-l * 0.24} ${-l * 0.6} 0 ${-l}Q${l * 0.24} ${-l * 0.6} 0 4z" transform="rotate(${r})" fill="${fill}" stroke="#c93b70" stroke-width="2.500" stroke-linejoin="round"/>`;
const HEADS = {
  villager: at(0, 6, hat, -8, 1.25),
  werewolf: '<path d="M-31 -32L-12 -19H12L31 -32L29 0L17 16L0 34L-17 16L-29 0z" fill="#5d6a80" stroke="#2f3647" stroke-width="3" stroke-linejoin="round"/><path d="M-26 -23L-14 -14L-23 -5zM26 -23L14 -14L23 -5z" fill="#e58a94"/><path d="M0 -8L13 10L0 30L-13 10z" fill="#c3cede"/><path d="M-20 -4L-6 4L-16 5zM20 -4L6 4L16 5z" fill="#ffd45e"/><path d="M-5 21H5L0 28z" fill="#2f3647"/>',
  seer: eye, witch: at(0, 14, witchHat, -8, 0.95), hunter: at(0, 0, target, 0, 1.8),
  cupid: at(23, 24, [[-88, 40], [-70, 52], [-52, 62], [-34, 62], [-16, 54]].map(([r, l]) => feather(r, l, '#ffb3cd')).join('') + [[-80, 25], [-60, 32], [-40, 34], [-20, 30]].map(([r, l]) => feather(r, l, '#ff8db4')).join('')),
  doctor: at(0, 0, `<circle r="20" fill="#fff" stroke="#1fb9c4" stroke-width="4"/>${cross}`, 0, 1.4),
  gull: at(3, -2, gullHead, 0, 0.92), zombie: zombieHead, digger: at(0, 1, grave, 0, 0.95), escort: at(0, 6, handFan, 0, 0.72), pawn: at(0, 1, chessPawn, 0, 1.05),
  fool: at(0, 4, fool.mask, 0, 0.62), dove: at(3, 3, dove.perched, 0, 0.88), goethe: at(0, 0, goethe.head, 0, 0.72), mayor: at(0, 13, topHat, -8, 1.2), croc: at(-5, 0, crocHead, 0, 0.68),
  carrier: at(0, 2, ship, 0, 0.95),
  cat: at(-17, -16, catEar, -8, 0.7) + at(17, -16, '<g transform="scale(-1 1)">' + catEar + '</g>', 8, 0.7) + '<ellipse cy="5" rx="27" ry="24" fill="#f7c3c8" stroke="#6b3a35" stroke-width="3"/><g fill="#4fb4f5" stroke="#6b3a35" stroke-width="2"><ellipse cx="-11" cy="1" rx="6" ry="7"/><ellipse cx="11" cy="1" rx="6" ry="7"/></g><path d="M-11 -3V5M11 -3V5" stroke="#26321f" stroke-width="3" stroke-linecap="round"/><path d="M-4 11H4L0 15z" fill="#d8596b"/><path d="M0 15Q-4 21 -8 18M0 15Q4 21 8 18" fill="none" stroke="#6b3a35" stroke-width="2" stroke-linecap="round"/>',
};
export const roleArt = (role, design, icon) => (icon ? iconArt(icon, design) : !HEADS[role] ? '' : painted(design) ? darkHead(role) : svg('-37 -37 74 74', HEADS[role]));
export const iconArt = (name, design) => (painted(design) ? darkIcon(name) : svg('-37 -37 74 74', ICONS[name] ?? star));

// ready: Amor hat seinen Pfeil noch, icon: Zeichen einer eigenen Rolle
export function frameSvg(role, design, ready = true, icon = 'star') {
  if (!ICONS[icon]) icon = 'star';
  if (role === 'custom2') role = 'custom1';
  if (painted(design)) return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${(DARK[role] ?? DARK.unknown)(ready, icon)}</svg>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${(FRAMES[role] ?? FRAMES.unknown)(ready, icon)}</svg>`;
}
