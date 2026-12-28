// Gezeichnete Rahmen pro Rolle. Alle liegen in einem Feld von 480 x 270 über dem Webcam-Bild.

export const ROLE_NAMES = {
  narrator: 'Erzähler', villager: 'Dorfbewohner', werewolf: 'Werwolf',
  seer: 'Seher', doctor: 'Arzt', spectator: 'Zuschauer',
};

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
  spectator: () => border('#6d7c94', 9) + border('#a9b6c9', 3, -1),
  villager: () => wood()
    + [60, 95, W - 95, W - 60].map((x) => at(x, 0, stitch) + at(x, H, stitch)).join('')
    + flip(at(8, 135, wheat)) + at(24, 4, hat, -12),
  werewolf: () => fur(13, '#5d6a80') + fur(7, '#c3cede') + flip(ear)
    + at(W - 4, 190, claw, 8) + at(2, 178, drops) + at(W - 6, 70, drops, 30, 0.8),
  seer: () => border('#6a55e8', 10) + border('#6fd3ff', 4, -1)
    + flip(at(10, 14, crystal, -35, 0.9) + at(28, 6, crystal, -70, 0.6))
    + [130, 350].map((x) => at(x, 0, starSign)).join('')
    + at(8, H - 14, card('#5a54d6', starSign), -10) + at(W - 8, H - 14, card('#4a7be8', moonSign), 10),
  doctor: () => border('#1fb9c4', 11) + border('#c8fbff', 4, 0)
    + [[70, 0], [W - 70, 0]].map(([x, y]) => at(x, y, `<rect x="-34" y="-9" width="68" height="18" rx="5" fill="#fff"/>${cross}`)).join('')
    + at(2, 80, pill, 70) + at(W - 2, 110, pill, 110) + at(3, 215, pill, 40) + at(W - 40, H, pill, -15),
  narrator: () => border('#7f3140', 10) + border('#e8c07d', 3, -1)
    + [110, W - 110].map((x) => at(x, 0, diamond) + at(x, H, diamond)).join('')
    + flip(at(2, 120, banner)) + flip(at(24, H - 8, books)),
};

export function frameSvg(role) {
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${(FRAMES[role] ?? FRAMES.unknown)()}</svg>`;
}
