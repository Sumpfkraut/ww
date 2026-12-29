// Design «Finsterwald»: geschwärztes Eisen, Knochen und Glut. Farben und Hintergründe stehen in finster.css.
// Die Verläufe (url(#fe…)) liegen einmal für alle Rahmen in SCENE.

import { jester, pigeon, poet, mirror } from './figures.js';

const W = 480, H = 270;
const flip = (s) => `${s}<g transform="translate(${W} 0) scale(-1 1)">${s}</g>`;
const at = (x, y, s, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const rect = (inset, color, width, r = 3) =>
  `<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - 2 * inset}" rx="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

const BRONZE = '#8d7443', EDGE = '#050404', BONE = '#b9ad8f';

// ---------- Eisenrahmen ----------

// Eine Reihe gotischer Spitzbögen als Relief
const arches = (from, to, y, r = 0) => {
  let d = '';
  for (let x = from; x < to; x += 20) d += `M${x} 6V-1Q${x} -5 ${x + 10} -8Q${x + 20} -5 ${x + 20} -1V6M${x + 10} -8V6`;
  return `<g transform="${r ? `translate(${y} 0) rotate(90)` : `translate(0 ${y})`}"><path d="${d}" fill="none" stroke="${BRONZE}" stroke-opacity=".62" stroke-width="1.5"/></g>`;
};
const thorn = `<path d="M-9 4Q-3 -2 -2 -18Q5 -5 9 4z" fill="url(#feIron)" stroke="${EDGE}" stroke-width="1.5"/><path d="M-2 -15Q1 -5 4 2" stroke="${BRONZE}" stroke-opacity=".7" fill="none"/>`;
const corner = `<path d="M-15 -15L-32 -34Q-10 -27 2 -27Q22 -29 52 -18Q34 -14 30 -4Q46 0 58 10Q34 12 24 8Q15 14 11 24Q13 40 8 58Q-3 46 -6 30Q-15 36 -20 54Q-30 24 -29 6Q-30 -8 -34 -32z" fill="url(#feIron)" stroke="${EDGE}" stroke-width="2.5"/>
  <path d="M-24 -24Q0 -20 38 -18M-24 -24Q-20 0 -20 38M-8 -8Q14 -8 26 3M-8 -8Q-8 14 4 28" fill="none" stroke="${BRONZE}" stroke-width="1.8"/><circle cx="-8" cy="-8" r="6" fill="${EDGE}" stroke="${BRONZE}" stroke-width="2"/>`;

const iron = (glow) => rect(0, EDGE, 25) + rect(0, 'url(#feIron)', 20)
  + arches(70, 410, 0) + arches(70, 410, H) + arches(60, 200, 0, 1) + arches(60, 200, W, 1)
  + rect(-9, BRONZE, 1.6) + rect(9, BRONZE, 1.6) + rect(11.5, glow, 1.6, 2)
  + [95, 130, 350, 385].map((x) => at(x, -9, thorn, 0, 0.8) + at(x, H + 9, thorn, 180, 0.8)).join('')
  + flip(at(12, 12, corner) + `<g transform="translate(12 ${H - 12}) scale(1 -1)">${corner}</g>`);

// ---------- Figuren ----------

const skull = `<path d="M0 -24Q21 -24 21 -3Q21 7 13 11L12 22H-12L-13 11Q-21 7 -21 -3Q-21 -24 0 -24z" fill="${BONE}" stroke="${EDGE}" stroke-width="2.5"/>
  <path d="M-15 -4Q-9 -9 -3 -2Q-5 7 -11 6Q-16 4 -15 -4zM15 -4Q9 -9 3 -2Q5 7 11 6Q16 4 15 -4zM0 5L4 12H-4z" fill="${EDGE}"/><path d="M-7 15V22M-2.500 15V22M2.500 15V22M7 15V22" stroke="${EDGE}" stroke-width="1.8"/><path d="M-10 -18Q0 -23 9 -19" stroke="#ded3b4" stroke-width="2" fill="none"/>`;
const eyes = (color) => `<circle cx="-9" cy="0" r="2.8" fill="${color}"/><circle cx="9" cy="0" r="2.8" fill="${color}"/>`;
const bone = `<path d="M-27 -4a5 5 0 1 0 -5 5a5 5 0 1 0 5 5H25a5 5 0 1 0 5 -5a5 5 0 1 0 -5 -5z" fill="${BONE}" stroke="${EDGE}" stroke-width="2"/>`;
// Zähnefletschender Wolfskopf mit offenem Rachen
const wolfHead = `<path d="M-42 -50L-37 -18L-49 -10L-39 -2L-48 11L-36 15L-41 30L-27 29L-26 43L-14 42L0 55L14 42L26 43L27 29L41 30L36 15L48 11L39 -2L49 -10L37 -18L42 -50L17 -33L9 -41L0 -32L-9 -41L-17 -33z" fill="#2c2621" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/>
  ${mirror(`<path d="M-38 -39L-33 -19L-21 -29z" fill="#5c1512"/><path d="M-9 -34L-4 -14L-14 -24zM-36 -10L-27 -5L-35 -1zM-38 8L-28 9L-34 15zM-31 23L-22 22L-24 32z" fill="#5a5046"/><circle cx="-17" cy="-1" r="14" fill="#ff2a10" fill-opacity=".22"/><path d="M-34 -17L-4 -3L-7 5L-30 -6z" fill="#100d0c"/><path d="M-28 -6L-8 4Q-17 11 -28 -6z" fill="#ff3a1a"/><path d="M-19 -2L-16 5L-14 1z" fill="#ffd34a"/>`)}
  <path d="M-22 16Q0 22 22 16Q24 36 12 46Q0 51 -12 46Q-24 36 -22 16z" fill="#36040a" stroke="${EDGE}" stroke-width="2"/><path d="M-8 45Q-8 35 0 36T8 45Q0 49 -8 45z" fill="#9c1c25"/>
  <path d="M-10 -8Q0 -12 10 -8Q12 4 22 15Q12 25 0 21Q-12 25 -22 15Q-12 4 -10 -8z" fill="#51473d" stroke="${EDGE}" stroke-width="2"/><path d="M-8 -3Q0 -6 8 -3M-10 2Q0 -2 10 2" fill="none" stroke="${EDGE}" stroke-width="1.8"/><path d="M-9 7Q0 2 9 7Q7 15 0 17Q-7 15 -9 7z" fill="#0b0909"/><path d="M-5 7Q-2 5 1 6" stroke="#8b8378" stroke-width="1.8" fill="none"/>
  ${mirror('<path d="M-19 18L-14 36L-9 22zM-8 22L-5 29L-3 22zM-16 44L-13 31L-8 46zM-7 47L-4 41L-2 48z" fill="#e9dfc0" stroke="#050404" stroke-width="1"/>')}
  <path d="M-14 35Q-17 44 -14 50Q-10 46 -13 35zM11 44Q9 58 12 66Q16 58 14 44zM-3 50Q-5 60 -2 66Q1 60 0 50z" fill="#a1101a"/><path d="M20 -22L30 6M25 -20L33 0" stroke="#7d2a24" stroke-width="2" stroke-linecap="round"/>`;
const slash = '<path d="M-12 -34Q2 -4 -10 36Q-18 0 -12 -34zM4 -40Q18 -4 4 42Q-3 0 4 -40zM20 -30Q32 0 19 32Q13 0 20 -30z" fill="#8d0f12" stroke="#2a0304" stroke-width="1.5"/>';
const blood = '<path d="M-20 0Q-17 20 -14 3Q-10 38 -6 4Q-2 16 1 3Q6 28 10 2Q14 12 18 0z" fill="#7d0c10"/>';
const flame = '<path d="M0 -20Q11 -6 6 3Q0 9 -6 3Q-11 -6 0 -20z" fill="#e8801e"/><path d="M0 -10Q5 -3 3 2Q0 5 -3 2Q-5 -3 0 -10z" fill="#ffe49a"/>';
const candle = (tall) => `<path d="M-8 ${-tall}Q0 ${-tall - 4} 8 ${-tall}V0H-8z" fill="#c8b994" stroke="${EDGE}" stroke-width="2"/><path d="M-8 ${-tall}Q-6 ${-tall + 18} -4 ${-tall + 3}Q0 ${-tall + 12} 3 ${-tall + 2}" fill="#efe2bd"/>${at(0, -tall - 4, flame)}`;
const eye = (color) => `<path d="M-32 0Q0 -30 32 0Q0 30 -32 0z" fill="#0d0b10" stroke="${BRONZE}" stroke-width="3"/><circle r="12" fill="${color}"/><path d="M0 -12Q5 0 0 12Q-5 0 0 -12z" fill="${EDGE}"/><path d="M0 -20V-33M17 -16L25 -27M-17 -16L-25 -27" stroke="${BRONZE}" stroke-width="3"/>`;
const rune = (d, color) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="square"/>`;
const RUNES = ['M-6 12V-12L6 -4L-6 3', 'M-6 -12V12M6 -12V12M-6 -5L6 5', 'M0 -12V12M-7 -5L0 -12L7 -5'];
const darkHat = `<path d="M-23 8Q-15 -20 4 -34Q14 -46 30 -40Q17 -36 17 -26Q19 -8 26 8z" fill="#17101f" stroke="#5a4377" stroke-width="2"/><ellipse cx="1" cy="10" rx="44" ry="9" fill="#17101f" stroke="#5a4377" stroke-width="2"/><path d="M-21 5Q2 12 25 5L23 -3Q2 4 -18 -3z" fill="#4c7d23"/><path d="M-3 0h9v7h-9z" fill="none" stroke="${BONE}" stroke-width="2"/>`;
const vine = (color) => `<path d="M0 -52Q16 -30 0 -10Q-16 12 0 34Q8 44 2 56" fill="none" stroke="${EDGE}" stroke-width="9"/><path d="M0 -52Q16 -30 0 -10Q-16 12 0 34Q8 44 2 56" fill="none" stroke="${color}" stroke-width="5"/><path d="M8 -32L22 -38L10 -24zM-3 -6L-18 -10L-8 4zM-7 14L6 20L-3 26zM5 42L18 38L6 50z" fill="${color}" stroke="${EDGE}" stroke-width="1.5"/>`;
const antler = `<path d="M0 26Q-20 8 -17 -26M-15 4Q-32 0 -36 -18M-17 -10Q-5 -14 -4 -30" fill="none" stroke="${EDGE}" stroke-width="11" stroke-linecap="round"/><path d="M0 26Q-20 8 -17 -26M-15 4Q-32 0 -36 -18M-17 -10Q-5 -14 -4 -30" fill="none" stroke="${BONE}" stroke-width="6" stroke-linecap="round"/>`;
const bolts = `<path d="M-6 34L20 -34M10 36L-16 -30" stroke="${EDGE}" stroke-width="8"/><path d="M-6 34L20 -34M10 36L-16 -30" stroke="#6c5231" stroke-width="4"/><path d="M14 -30L26 -48L27 -26zM-22 -25L-22 -47L-9 -32z" fill="#9aa09c" stroke="${EDGE}" stroke-width="2"/><path d="M-10 32l-4 14l9 -7zM14 34l5 13l-10 -7z" fill="#3d5b2a" stroke="${EDGE}"/>`;
const tornWing = `<path d="M22 28Q-22 30 -44 -30Q-26 -14 -22 -18Q-26 -30 -23 -38Q-10 -18 -5 -20Q-6 -28 -2 -34Q8 -12 22 28zM-28 -2L-40 2L-24 8zM-12 16L-24 22L-6 22z" fill="#1d1518" stroke="#75404c" stroke-width="2"/><path d="M14 18Q-14 8 -34 -20M14 14Q-4 0 -18 -28" fill="none" stroke="#75404c" stroke-width="1.5"/>`;
const pierced = `<path d="M0 22Q-31 2 -22 -16Q-11 -28 0 -12Q11 -28 22 -16Q31 2 0 22z" fill="#7e1422" stroke="${EDGE}" stroke-width="2.5"/><path d="M-13 -13Q-18 -8 -15 -2" stroke="#c74b58" stroke-width="3" fill="none"/><path d="M-3 -13L4 -4L-3 3L3 12" stroke="${EDGE}" stroke-width="2.5" fill="none"/><path d="M-30 -3Q-10 9 0 1T30 6" fill="none" stroke="#4d4435" stroke-width="4"/><path d="M-20 2l-3 -9l8 6zM16 2l3 -9l3 10zM4 0l2 9l4 -9z" fill="#4d4435"/><path d="M-2 22q5 12 0 15q-5 -3 0 -15z" fill="#7e1422"/>`;
const plague = `<path d="M-30 -20L26 -24L22 -31L-22 -29z" fill="#0e0d0d" stroke="${BRONZE}" stroke-width="1.5"/><path d="M-15 -29L-11 -47H13L17 -30z" fill="#0e0d0d" stroke="${BRONZE}" stroke-width="1.5"/><path d="M-20 -21Q-24 6 -10 18L4 14Q28 20 50 40Q40 4 21 -7L19 -23z" fill="#5d4d37" stroke="${EDGE}" stroke-width="2.5"/><circle cx="4" cy="-7" r="8.500" fill="#2fb7b2" stroke="${BRONZE}" stroke-width="3"/><circle cx="2" cy="-10" r="2.500" fill="#d7fffb"/><path d="M14 4Q32 12 44 32M-12 -14L-7 10" stroke="${EDGE}" stroke-width="1.5" fill="none"/>`;
const saw = `<path d="M-38 -8H18V7L12 2L7 7L1 2L-4 7L-10 2L-15 7L-21 2L-26 7L-32 2L-38 5z" fill="#8f9690" stroke="${EDGE}" stroke-width="2"/><path d="M18 -11Q42 -14 40 4Q38 14 26 9Q30 0 18 0z" fill="#4b3320" stroke="${EDGE}" stroke-width="2"/><path d="M-30 -6q6 9 14 1q5 6 9 -2z" fill="#7d0c10"/>`;
const sigil = `<circle r="23" fill="#0f0b08" stroke="${BRONZE}" stroke-width="3"/><path d="M0 -20L12 16L-19 -6H19L-12 16z" fill="none" stroke="#e8801e" stroke-width="2.500" stroke-linejoin="round"/>`;
const gargoyle = `<path d="M-14 32L-18 8L-44 16L-36 -2L-46 -18L-18 -10L-19 -32L-8 -22H8L19 -32L18 -10L46 -18L36 -2L44 16L18 8L14 32z" fill="url(#feIron)" stroke="${BRONZE}" stroke-width="2"/><path d="M-10 -11L-2 -7L-9 -4zM10 -11L2 -7L9 -4z" fill="#ff9a35"/><path d="M-8 4L-4 9L0 4L4 9L8 4" fill="none" stroke="${BONE}" stroke-width="2"/>`;
const grimoire = `<path d="M-38 10L-30 -20H30L38 10z" fill="#3a1216" stroke="${EDGE}" stroke-width="2.500"/><path d="M-38 10H38V19H-38z" fill="#b5a37c" stroke="${EDGE}" stroke-width="2"/><path d="M-36 14H36" stroke="#6d5f42"/><path d="M-10 -14H10L12 4H-12z" fill="none" stroke="${BRONZE}" stroke-width="2"/><path d="M0 -12V2M-5 -7H5" stroke="${BRONZE}" stroke-width="2.500"/>`;
// Wandhalter: Eisenplatte auf dem Rahmen, geschwungener Arm, Teller mit Kerze (steht bei x = 16)
const sconce = `<path d="M0 -22L7 -10V26L0 40L-7 26V-10z" fill="url(#feIron)" stroke="${BRONZE}" stroke-width="1.8"/><circle cy="-7" r="2" fill="${BRONZE}"/><circle cy="25" r="2" fill="${BRONZE}"/>
  <path d="M0 20Q18 24 16 4M4 21Q12 12 7 7Q2 6 3 11" fill="none" stroke="${EDGE}" stroke-width="7" stroke-linecap="round"/><path d="M0 20Q18 24 16 4M4 21Q12 12 7 7Q2 6 3 11" fill="none" stroke="#7a6640" stroke-width="3" stroke-linecap="round"/>
  ${at(16, 0, candle(30))}<path d="M2 -2H30Q28 7 16 7T2 -2z" fill="#3b352c" stroke="${EDGE}" stroke-width="2"/><path d="M2 -2H30" stroke="${BRONZE}" stroke-width="2.5" stroke-linecap="round"/><path d="M9 -2Q10 6 12 0Q15 9 18 -1z" fill="#e2d4ae"/>`;
// Spinnennetz für eine Ecke, Ursprung ist die Ecke
const web = (() => {
  const rays = [[74, 2], [68, 26], [52, 48], [29, 62], [3, 68]], spot = ([x, y], k) => `${(x * k).toFixed(1)} ${(y * k).toFixed(1)}`;
  let path = rays.map((r) => `M0 0L${spot(r, 1)}`).join('');
  for (const k of [0.26, 0.44, 0.63, 0.84]) {
    path += `M${spot(rays[0], k)}`;
    for (let i = 1; i < rays.length; i++) path += `Q${spot([(rays[i - 1][0] + rays[i][0]) / 2, (rays[i - 1][1] + rays[i][1]) / 2], k * 0.84)} ${spot(rays[i], k)}`;
  }
  return `<path d="${path}" fill="none" stroke="#d9d4c6" stroke-opacity=".72" stroke-width="1.3" stroke-linecap="round"/>`;
})();
// Bücherstapel mit niedergebrannter Kerze, deren Wachs über die Buchrücken gelaufen ist
const tome = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${color}" stroke="${EDGE}" stroke-width="2.5"/><path d="M${x + 9} ${y + 1}V${y + h - 1}M${x + 14} ${y + 1}V${y + h - 1}M${x + w - 9} ${y + 1}V${y + h - 1}M${x + w - 14} ${y + 1}V${y + h - 1}" stroke="${BRONZE}" stroke-width="1.8"/><path d="M${x + 3} ${y + 3}H${x + w - 3}" stroke="#fff" stroke-opacity=".16" stroke-width="1.5"/>`;
const stack = `${tome(-46, -18, 92, 18, '#4a1519')}${tome(-38, -34, 80, 16, '#23382c')}${tome(-43, -49, 78, 15, '#2b2a45')}
  <path d="M-25 -50Q-14 -56 -13 -55V-67Q-3 -72 9 -66V-55Q18 -54 23 -50Q26 -46 23 -41Q20 -36 19 -42Q17 -47 14 -43V-25Q11 -18 8 -26V-41Q5 -46 2 -41V-9Q-1 -1 -5 -10V-39Q-8 -45 -11 -40V-31Q-14 -25 -17 -32V-42Q-20 -47 -22 -42Q-27 -40 -25 -50z" fill="#d6c8a2" stroke="${EDGE}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M-9 -64V-52M-2 -38V-12M11 -40V-27M-14 -39V-33" stroke="#f6ecd0" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="-2" cy="-67" rx="9" ry="2.6" fill="#a8986f"/><path d="M-2 -67Q-3 -72 1 -75" stroke="${EDGE}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="1" cy="-75" r="1.9" fill="#ff8a2a"/><path d="M1 -79Q-5 -86 1 -92T1 -105" stroke="#cfc8b8" stroke-opacity=".4" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const fool = jester({ edge: EDGE, trim: BRONZE, left: '#6a1730', right: '#33265a', bell: '#b08a3c', face: '#d6cbac', ink: '#120b0f', accent: '#7c1420', paper: '#c9b98f' });
const goethe = poet({ edge: EDGE, trim: BRONZE, hat: '#a99c7c', coat: '#27303a', face: '#c4ab8b', hair: '#4e3f30', cloth: '#d6cbac', paper: '#c9b98f', ink: '#14121a', leaf: '#4f5f36' });
const dove = pigeon({ edge: EDGE, body: '#6e7780', wing: '#474e57', neck: '#3e6f60', beak: '#b0713a', eye: '#ff6a2a' });
const lozenge = '<path d="M0 -9L6 0L0 9L-6 0z" fill="#6d2a86" stroke="#8d7443" stroke-width="1.2"/>';
const lantern = `<path d="M0 -36V-24M-11 -24H11L15 -14H-15zM-13 18H13L10 25H-10z" fill="url(#feIron)" stroke="${BRONZE}" stroke-width="2"/><path d="M-12 -14H12V18H-12z" fill="#30200c" stroke="${BRONZE}" stroke-width="2"/>${at(0, 8, flame)}<path d="M0 -14V18" stroke="${EDGE}" stroke-width="1.500"/>`;
const pitchfork = `<path d="M0 60V-14M-13 -40V-18Q-13 -10 0 -10Q13 -10 13 -18V-40M0 -10V-44" fill="none" stroke="${EDGE}" stroke-width="8"/><path d="M0 60V-12" stroke="#5b4327" stroke-width="5"/><path d="M-13 -42V-18Q-13 -10 0 -10Q13 -10 13 -18V-42M0 -10V-46" fill="none" stroke="#8f9690" stroke-width="3.500"/>`;

// Links zwischen y = 60 und 255 bleibt bei Hexe, Jäger und Amor Platz für ihre Gegenstände.
export const FRAMES = {
  unknown: () => iron('#3b352b'),
  villager: () => iron('#7a5a2a') + at(0, 128, lantern, 0, 0.95) + at(W, 150, pitchfork, 6, 0.85) + at(W - 26, H, bone, -6, 0.7),
  werewolf: () => iron('#b01a14') + flip(at(18, 14, wolfHead, -8)) + at(W - 2, 158, slash, 6, 0.95) + at(2, 150, slash, -8, 0.7)
    + at(120, H + 9, blood) + at(350, 9, blood, 0, 1.1) + at(40, H, bone, 8) + at(W - 40, H, bone, -8),
  seer: () => iron('#5a66e6') + at(10, H + 6, candle(54)) + at(32, H + 6, candle(34)) + at(W - 12, H + 6, candle(44))
    + at(W - 4, 104, eye('#7f8cff'), 0, 0.95) + RUNES.map((d, i) => at(0, 84 + i * 36, rune(d, '#8f9bff'))).join(''),
  witch: () => iron('#5c8f2a') + at(16, 2, darkHat, -10) + at(W, 112, vine('#3f5c26'), 0, 1.05) + at(W - 14, H - 12, skull + eyes('#9be84a'), 6)
    + at(300, H, rune(RUNES[2], '#9be84a')) + at(180, H, rune(RUNES[0], '#9be84a')),
  hunter: () => iron('#4a6a35') + flip(at(20, 10, antler, -12, 1.1)) + at(W, 140, bolts, 0, 1.05) + at(W - 14, H - 12, skull, 6, 0.95),
  cupid: () => iron('#a13350') + flip(at(10, 18, tornWing, 0, 1.1)) + at(W, 132, pierced, 0, 1.05) + at(W - 14, H - 10, vine('#5d2a35'), 40, 0.6),
  custom1: () => iron('#c56a18') + flip(at(12, 12, gargoyle, 0, 0.85)) + at(0, 140, sigil) + at(W, 140, sigil) + flip(at(70, H, rune(RUNES[1], '#e8801e'))),
  doctor: () => iron('#23918d') + flip(at(12, 20, plague, 0, 0.9)) + at(W - 40, H, saw, -4) + at(0, 160, bone, 82, 0.9) + at(20, H - 8, skull, -8, 0.75),
  fool: () => iron('#7c3398') + at(20, 10, fool.mask, -8) + at(W - 2, 135, fool.card, 7) + at(W - 32, H - 2, fool.balls)
    + [110, 145, 335, 370].map((x) => at(x, H, lozenge)).join('') + [90, 130, 170].map((y) => at(0, y, lozenge)).join(''),
  dove: () => iron('#7f99aa') + at(130, H, dove.feather, 78, 0.8) + at(330, H, dove.feather, 100, 0.7) + at(0, 190, dove.feather, -14, 0.9) + at(48, -14, dove.perched, 0, 1.1)
    + at(W - 2, 118, dove.feather, 18, 1.1) + at(W - 32, H - 2, dove.nest),
  goethe: () => iron('#b5a878') + flip(at(120, H, goethe.laurel, 0, 0.9)) + at(0, 165, goethe.laurel, -90, 0.8)
    + at(24, 12, goethe.head, -5) + at(W - 2, 125, goethe.scroll, 6) + at(W - 32, H - 6, goethe.quill, 0, 0.9),
  narrator: () => iron('#a6803a') + at(44, H - 2, grimoire) + at(W - 38, H + 9, stack)
    + flip(at(0, 128, sconce)) + `<g transform="translate(${W - 11} 11) scale(-1 1)">${web}</g>`,
};

// ---------- Titel in gebrochener Schrift ----------

// Eine schräg gehaltene Breitfeder: Jeder Strich wird zum Parallelogramm, daraus entsteht die Schriftform.
const GLYPHS = {
  W: [84, [[-2, 24], [9, 12], [15, 24], [15, 84], [29, 99], [43, 84]], [[33, 22], [43, 12], [43, 84], [57, 99], [73, 82], [73, 38], [58, 14]]],
  w: [59, [[0, 45], [7, 51], [7, 88], [17, 99], [28, 88]], [[21, 45], [28, 51], [28, 88], [38, 99], [49, 87], [49, 55], [41, 45]]],
  e: [37, [[18, 44], [7, 54], [7, 88], [17, 99], [29, 88]], [[18, 44], [28, 53], [8, 73]]],
  r: [32, [[0, 45], [7, 51], [7, 90], [14, 98]], [[7, 55], [18, 44], [26, 52]]],
  o: [39, [[18, 44], [7, 54], [7, 88], [18, 99], [29, 88], [29, 54], [18, 44]]],
  l: [23, [[0, 12], [7, 20], [7, 90], [15, 98]]],
  f: [30, [[27, 20], [18, 11], [7, 23], [7, 108]], [[-4, 47], [22, 47]]],
};
export function title(text) {
  let x = 10, d = '';
  for (const ch of text) {
    const [width, ...strokes] = GLYPHS[ch];
    for (const s of strokes) for (let i = 1; i < s.length; i++) {
      const [[ax, ay], [bx, by]] = [s[i - 1], s[i]];
      d += `<path d="M${x + ax + 6} ${ay - 5}L${x + ax - 6} ${ay + 5}L${x + bx - 6} ${by + 5}L${x + bx + 6} ${by - 5}z"/>`;
    }
    x += width;
  }
  return `<svg class="blackletter" viewBox="0 0 ${x + 8} 122" aria-hidden="true"><g fill="url(#feBlood)" stroke="url(#feBlood)" stroke-width="1.200" stroke-linejoin="round">${d}</g></svg>`;
}

// ---------- Hintergrund ----------

const fir = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -190L9 -140L22 -128L10 -128L30 -88L14 -92L42 -42L17 -50L52 6L8 -6V40H-8V-6L-50 8L-18 -50L-40 -40L-13 -92L-28 -86L-9 -128L-20 -126L-7 -142z"/>`;
const bare = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M0 40Q6 -40 -4 -90Q-10 -140 14 -200M-2 -80Q-50 -110 -58 -170M-34 -122Q-70 -128 -92 -160M0 -110Q40 -130 48 -190M30 -142Q66 -150 86 -182M4 -160Q-20 -180 -22 -214"/>`;
// Burgruine auf dem Hügel, davor ein Dorf mit schiefen Dächern
const castle = 'M0 900V640L60 610L150 590L210 560V430L200 424V402H212V412H226V402H240V412H254V402H268V424L258 430V500L300 520L330 505V360L318 352V322H332V336H350V322H364L372 210L380 322H396V336H412V322H426V352L414 360V480L452 468L470 500L520 512V440L545 380L570 440V560L650 590L760 640L900 660V900z';
const village = 'M860 900V760L900 700L940 760V740L985 676L1030 740V770L1060 720V640L1078 560L1096 640V720L1130 765L1172 700L1214 765V750L1250 700L1300 756V780L1350 720L1400 790L1600 800V900z';

export const SCENE = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs>
    <linearGradient id="feIron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a443b"/><stop offset=".3" stop-color="#1c1916"/><stop offset=".55" stop-color="#37322b"/><stop offset=".8" stop-color="#0f0d0c"/><stop offset="1" stop-color="#3f392f"/></linearGradient>
    <linearGradient id="feBlood" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="115"><stop offset="0" stop-color="#e9ddbf"/><stop offset=".5" stop-color="#a99871"/><stop offset=".72" stop-color="#7a2a1e"/><stop offset="1" stop-color="#4a0a0c"/></linearGradient>
    <radialGradient id="feFog"><stop offset="0" stop-color="#8d8a80" stop-opacity=".34"/><stop offset="1" stop-color="#8d8a80" stop-opacity="0"/></radialGradient>
  </defs>
  <g class="far"><path d="${castle}"/></g>
  <g class="windows"><path d="M366 380h9v20h-9zM340 420h8v16h-8zM232 460h8v16h-8zM541 470h8v16h-8zM912 740h9v11h-9zM980 728h10v12h-10zM1074 660h8v16h-8zM1168 742h9v11h-9zM1262 738h10v12h-10z"/></g>
  <g class="mist"><ellipse cx="420" cy="690" rx="640" ry="110" fill="url(#feFog)"/><ellipse cx="1200" cy="650" rx="600" ry="100" fill="url(#feFog)"/></g>
  <g class="bats"></g>
  <g class="mid"><path d="${village}"/>${fir(700, 830, 1)}${fir(790, 850, 0.8)}${fir(1450, 830, 1.1)}${fir(1530, 850, 1.3)}</g>
  <g class="mist slow"><ellipse cx="800" cy="830" rx="900" ry="110" fill="url(#feFog)"/></g>
  <g class="near">${fir(30, 890, 2.2)}${fir(150, 900, 1.6)}${fir(1580, 900, 2.300)}${fir(1420, 910, 1.5)}${bare(290, 880, 1.5)}${bare(1270, 890, 1.3)}<path d="M0 900V850Q200 820 420 868T860 862T1260 856T1600 846V900z"/><path d="M560 866v-34h-12v-9h12v-13h9v13h12v9h-12v34zM640 868v-22a12 14 0 0 1 24 0v22zM980 864v-26a13 15 0 0 1 26 0v26zM1050 864v-36h-12v-8h12v-12h8v12h12v8h-12v36z"/></g>
  <g class="embers">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${900 - ((i * 53) % 120)}" r="${1.4 + (i % 3)}" style="animation-delay:-${(i * 1.7) % 14}s;animation-duration:${9 + (i % 6)}s"/>`).join('')}</g>
</svg>`;
