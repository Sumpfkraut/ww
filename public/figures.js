// Figuren, die beide Designs brauchen, jeweils in eigenen Farben: Narr, Taube und Göthe.

const at = (x, y, s, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
export const mirror = (s) => `${s}<g transform="scale(-1 1)">${s}</g>`;

// ---------- Narr ----------

// Maske mit Narrenkappe, Spielkarte mit einem Narren und Jonglierbälle
export function jester({ edge, trim, left, right, bell, face, ink, accent, paper }) {
  const knob = (x, y) => `<circle cx="${x}" cy="${y}" r="5.500" fill="${bell}" stroke="${edge}" stroke-width="1.5"/><path d="M${x - 2} ${y + 2}h4" stroke="${edge}" stroke-width="1.5"/>`;
  const mask = `<path d="M-16 -6Q-44 -14 -46 14Q-34 4 -20 10Q-24 -34 4 -48Q2 -28 12 -18Q34 -30 48 -4Q34 -6 20 10z" fill="${left}" stroke="${trim}" stroke-width="2"/>
    <path d="M0 -4Q-8 -30 4 -48Q2 -28 12 -18Q34 -30 48 -4Q34 -6 20 10z" fill="${right}" stroke="${trim}" stroke-width="2"/>${knob(-46, 17)}${knob(4, -50)}${knob(49, -1)}
    <path d="M-21 4Q0 -6 21 4Q23 28 11 40Q4 47 0 47T-11 40Q-23 28 -21 4z" fill="${face}" stroke="${edge}" stroke-width="2.5"/>
    <path d="M-22 5Q0 -6 22 5L20 -3Q0 -13 -20 -3z" fill="${bell}" stroke="${edge}" stroke-width="1.5"/>
    <path d="M10 5L16 16L10 28L4 16z" fill="${accent}"/><path d="M-16 17Q-10 9 -4 18Q-10 21 -16 17zM16 17Q10 9 4 18Q10 21 16 17z" fill="${ink}"/>
    <path d="M-17 11Q-11 5 -5 10M17 11Q11 5 5 10" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><path d="M0 17L-3 26H2" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.8"/>
    <path d="M-14 28Q0 35 14 28Q9 41 0 41T-14 28z" fill="${ink}"/><path d="M-10 31Q0 36 10 31L8 34Q0 38 -8 34z" fill="${face}"/><circle cx="-10" cy="24" r="2.200" fill="${accent}"/>`;
  const pip = `<path d="M0 -6L4 0L0 6L-4 0z" fill="${accent}"/>`;
  const card = `<rect x="-27" y="-38" width="54" height="76" rx="6" fill="${paper}" stroke="${edge}" stroke-width="2.5"/><rect x="-22" y="-33" width="44" height="66" rx="3" fill="none" stroke="${trim}" stroke-width="1.2"/>
    ${at(-16, -25, pip)}${at(16, 25, pip)}${at(0, 1, mask, 0, 0.42)}<path d="M-13 23L-7 27L0 22L7 27L13 23" fill="none" stroke="${left}" stroke-width="3"/>`;
  const ball = (a, b) => `<circle r="14" fill="${a}" stroke="${edge}" stroke-width="2.200"/><path d="M-4 -13Q8 0 -4 13Q5 14 10 9Q18 0 10 -9Q5 -14 -4 -13z" fill="${b}"/><path d="M-9 -5Q-7 -9 -3 -10" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2.500" stroke-linecap="round"/>`;
  const balls = at(-15, 0, ball(left, bell)) + at(15, 0, ball(right, paper)) + at(0, -25, ball(accent, bell));
  return { mask, card, balls };
}

// ---------- Taube ----------

export function pigeon({ edge, body, wing, neck, beak, eye }) {
  const perched = `<path d="M-2 14V24M8 13V23M-7 25h9M3 24h9" stroke="${beak}" stroke-width="2.500" stroke-linecap="round"/>
    <path d="M-42 17L-23 4Q-16 -14 3 -16Q5 -34 19 -34Q30 -33 30 -23L39 -18L29 -15Q30 3 13 12Q-6 21 -22 13z" fill="${body}" stroke="${edge}" stroke-width="2.500" stroke-linejoin="round"/>
    <path d="M4 -17Q16 -11 29 -16Q29 -8 26 -3Q12 0 0 -13z" fill="${neck}"/><path d="M29 -24L39 -18L29 -15z" fill="${beak}" stroke="${edge}" stroke-width="1.500"/>
    <path d="M-33 12Q-14 -14 9 -6Q5 11 -16 13z" fill="${wing}" stroke="${edge}" stroke-width="1.800"/><path d="M-22 9Q-10 0 3 0M-14 11Q-6 6 1 5" fill="none" stroke="${edge}" stroke-width="1.500"/><circle cx="21" cy="-25" r="3.200" fill="${eye}" stroke="${edge}" stroke-width="1.200"/>`;
  const feather = `<path d="M0 -24Q12 -8 3 16L0 22L-3 16Q-11 -6 0 -24z" fill="${body}" stroke="${edge}" stroke-width="1.800"/><path d="M0 -16V30M0 -4L6 -8M0 5L5 1M0 0L-5 -4" stroke="${edge}" stroke-width="1.300"/>`;
  const nest = `<ellipse cx="-9" cy="-13" rx="8" ry="10" fill="#ece6d3" stroke="${edge}" stroke-width="2"/><ellipse cx="8" cy="-12" rx="8" ry="10" fill="#ddd5bd" stroke="${edge}" stroke-width="2"/>
    <path d="M-33 -9Q0 4 33 -9Q28 14 0 14T-33 -9z" fill="#5b4327" stroke="${edge}" stroke-width="2"/><path d="M-38 -12L-8 4M-30 4L10 -2M-20 11L30 -5M-4 12L37 -13M-34 -2L-14 12M16 11L34 0" stroke="#8b6b41" stroke-width="2.500" stroke-linecap="round"/>`;
  return { perched, feather, nest };
}

// ---------- Göthe ----------

// Dichter mit breitem Hut, Schriftrolle, Tintenfass mit Feder und Lorbeer
export function poet({ edge, trim, hat, coat, face, hair, cloth, paper, ink, leaf }) {
  const head = `<path d="M-33 46Q-32 28 -13 24H13Q32 28 33 46z" fill="${coat}" stroke="${edge}" stroke-width="2.500"/>
    <path d="M-19 -12Q-27 6 -20 20Q-14 27 -10 18L-12 -10zM19 -12Q27 6 20 20Q14 27 10 18L12 -10z" fill="${hair}" stroke="${edge}" stroke-width="1.800"/>
    <path d="M-15 -12H15Q18 12 8 23Q0 29 -8 23Q-18 12 -15 -12z" fill="${face}" stroke="${edge}" stroke-width="2.200"/>
    <path d="M-12 25L0 31L12 25L15 34L4 36L7 46H-7L-4 36L-15 34z" fill="${cloth}" stroke="${edge}" stroke-width="1.800"/>
    <path d="M-11 -2Q-7 -6 -3 -2M3 -2Q7 -6 11 -2M0 2L-3 11H2M-5 17Q0 20 6 16" fill="none" stroke="${ink}" stroke-width="1.900" stroke-linecap="round"/><circle cx="-7" cy="3" r="2" fill="${ink}"/><circle cx="7" cy="3" r="2" fill="${ink}"/>
    <path d="M-20 -14Q-22 -40 -2 -39Q20 -40 21 -14z" fill="${hat}" stroke="${edge}" stroke-width="2.500"/><path d="M-21 -18Q0 -11 21 -18L21 -12H-21z" fill="${trim}"/>
    <path d="M-46 -8Q-26 -20 0 -17T46 -20Q40 -4 10 -7Q-24 -4 -46 -8z" fill="${hat}" stroke="${edge}" stroke-width="2.500"/>`;
  const roll = (y) => `<rect x="-27" y="${y}" width="54" height="11" rx="5.500" fill="${paper}" stroke="${edge}" stroke-width="2.200"/><path d="M-20 ${y + 5.5}H20" stroke="${trim}" stroke-width="1.500"/>`;
  const scroll = `<rect x="-21" y="-36" width="42" height="72" fill="${paper}" stroke="${edge}" stroke-width="2.200"/><path d="M-14 -20q4 -4 8 0t8 0t8 0M-14 -11q4 -4 8 0t8 0M-14 2q4 -4 8 0t8 0t8 0M-14 11q4 -4 8 0t8 0M-14 21q4 -4 8 0t8 0t6 0" fill="none" stroke="${ink}" stroke-width="1.900"/>${roll(-44)}${roll(33)}`;
  const quill = `<path d="M4 -8Q4 -44 34 -72Q38 -40 14 -16z" fill="${cloth}" stroke="${edge}" stroke-width="2"/><path d="M2 2Q8 -30 32 -68M12 -26L23 -34M16 -36L27 -47M13 -28L11 -40" fill="none" stroke="${edge}" stroke-width="1.500"/>
    <path d="M-10 -10H12V-3Q24 2 24 16H-22Q-22 2 -10 -3z" fill="${ink}" stroke="${trim}" stroke-width="2"/><path d="M-13 -11H15" stroke="${trim}" stroke-width="4" stroke-linecap="round"/><path d="M-14 9Q-14 4 -8 2" stroke="#fff" stroke-opacity=".55" stroke-width="2.200" fill="none" stroke-linecap="round"/>`;
  const laurel = `<path d="M-34 0H34" stroke="${edge}" stroke-width="4"/><path d="M-34 0H34" stroke="${leaf}" stroke-width="2"/>${[-26, -10, 6, 22].map((x) => `<path d="M${x} 0Q${x + 3} -12 ${x + 15} -12Q${x + 13} -2 ${x} 0zM${x} 0Q${x + 3} 12 ${x + 15} 12Q${x + 13} 2 ${x} 0z" fill="${leaf}" stroke="${edge}" stroke-width="1.500"/>`).join('')}`;
  return { head, scroll, quill, laurel };
}

const splat = `<path d="M-4 -24Q6 -27 10 -18Q20 -22 22 -12Q29 -4 20 2Q24 12 14 13L13 30Q10 38 8 30L7 15Q2 18 0 14L-2 24Q-5 30 -7 23V13Q-18 18 -20 8Q-29 4 -22 -5Q-27 -16 -14 -16Q-13 -24 -4 -24z" fill="#f3f2e8" stroke="#77766a" stroke-width="1.800"/>
  <path d="M-6 -12Q2 -16 7 -9Q14 -8 11 -1Q12 6 3 5Q-5 9 -9 3Q-15 -2 -10 -6Q-11 -11 -6 -12z" fill="#6b6f45"/><path d="M-3 -7Q2 -9 4 -4Q5 0 0 0T-3 -7z" fill="#3b3d24"/>
  <circle cx="-26" cy="-17" r="2.800" fill="#f3f2e8" stroke="#77766a"/><circle cx="26" cy="14" r="3.200" fill="#f3f2e8" stroke="#77766a"/><circle cx="19" cy="-25" r="2.200" fill="#f3f2e8" stroke="#77766a"/>`;
export const SPLAT = `<svg viewBox="-32 -30 64 68" aria-hidden="true">${splat}</svg>`;

// Fliegen nach rechts. Die Flügel schlagen per CSS.
export const SOARING = `<svg viewBox="-46 -50 92 92" aria-hidden="true"><g stroke="#1c1d22" stroke-width="2.500" stroke-linejoin="round">
  <g class="flap"><path d="M2 -4Q-4 -34 20 -49Q22 -24 16 -2z" fill="#8d99a5"/><path d="M7 -36Q12 -45 20 -49Q21 -42 20.500 -34z" fill="#1c1d22" stroke-width="1"/></g>
  <path d="M-42 10L-26 0Q-12 -10 8 -9Q16 -18 26 -11L27 -1Q14 14 -8 10L-28 8L-38 18z" fill="#fbfbf7"/><path d="M27 -10L42 -6Q44 -2 40 1L27 -1z" fill="#f2b632" stroke-width="1.500"/><circle cx="38" cy="-1" r="1.600" fill="#d5382a" stroke="none"/><circle cx="21" cy="-8" r="2.300" fill="#ffd84a" stroke-width="1.200"/>
  <g class="flap"><path d="M-12 -3Q-26 -32 -8 -49Q8 -26 7 -3z" fill="#b4bfca"/><path d="M-17 -36Q-15 -44 -8 -49Q-3 -43 0 -35z" fill="#1c1d22" stroke-width="1"/></g></g></svg>`;
export const FLYING = `<svg viewBox="-46 -50 92 92" aria-hidden="true"><g stroke="#1c1d22" stroke-width="2.500" stroke-linejoin="round">
  <path class="flap" d="M2 -4Q0 -36 18 -46Q22 -24 16 -2z" fill="#6f7a86"/>
  <path d="M-42 12L-26 0Q-12 -10 8 -9Q16 -18 26 -11L38 -5L27 -1Q14 14 -8 10L-28 8L-40 20z" fill="#b9c3cc"/><path d="M8 -9Q15 -3 25 0Q16 10 6 8Q12 -1 8 -9z" fill="#4f8f7a" stroke="none"/><path d="M27 -9L38 -5L27 -1z" fill="#e0913a" stroke-width="1.500"/><circle cx="21" cy="-9" r="2.300" fill="#e5532d" stroke-width="1"/>
  <path class="flap" d="M-12 -3Q-22 -34 -6 -48Q6 -26 7 -3z" fill="#98a4af"/></g></svg>`;
