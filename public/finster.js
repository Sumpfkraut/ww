// Design «Finsterwald»: gemalte Bilder aus dem Ordner finster. Farben und Hintergründe stehen in finster.css.

const W = 480, H = 270;
const ART = 'finster/';
// Bild in ein Quadrat der Breite size einpassen, x und y sind die Mitte
const pic = (name, x, y, size, r = 0, mirror = false) =>
  `<image href="${ART}${name}.webp" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" transform="translate(${x} ${y}) rotate(${r})${mirror ? ' scale(-1 1)' : ''}"/>`;
const pair = (name, x, y, size, r = 0, mirror = false) => pic(name, x, y, size, r, mirror) + pic(name, W - x, y, size, -r, !mirror);

// ---------- Rahmen ----------

// Das Rahmenbild ist grösser als die Kachel, weil Tuschespritzer über den Rand laufen.
const iron = (glow) => `<image href="${ART}rahmen.webp" x="-33.500" y="-36.700" width="547" height="348.600" preserveAspectRatio="none"/>`
  + `<rect x="10.500" y="9.500" width="${W - 21}" height="${H - 19}" rx="2" fill="none" stroke="${glow}" stroke-width="2" stroke-opacity=".75"/>`;

// Links zwischen y = 60 und 255 bleibt bei Hexe, Jäger und Amor Platz für ihre Gegenstände.
export const FRAMES = {
  unknown: () => iron('#3b352b'),
  villager: () => iron('#7a5a2a') + pic('laterne', 6, 120, 92) + pic('gabel', W, 146, 150, -28) + pic('knochen', W - 40, H - 2, 54, 40),
  werewolf: () => iron('#b01a14') + pic('krallen', W - 6, 165, 92) + pic('krallen', 2, 170, 70, 0, true) + pair('wolf', 20, 16, 104, -8)
    + pic('knochen', 42, H, 52, 45) + pic('knochen', W - 42, H, 52, -45, true),
  seer: () => iron('#5a66e6') + pic('auge', W - 2, 108, 78, 5) + pic('rune', 0, 118, 62, -6) + pic('kerzen', 22, H - 22, 74) + pic('kerzen', W - 20, H - 18, 62, 0, true),
  witch: () => iron('#5c8f2a') + pic('ranke', W + 2, 118, 175, 4) + pic('hut', 22, 2, 104, -10) + pic('giftschaedel', W - 18, H - 18, 66),
  hunter: () => iron('#4a6a35') + pair('geweih', 20, 6, 88, 0) + pic('bolzen', W - 2, 140, 92) + pic('schaedel', W - 18, H - 16, 60) + pic('eiche', 330, H + 2, 46, 10),
  cupid: () => iron('#a13350') + pair('fluegel', 14, 24, 88, -6) + pic('herz', W - 2, 145, 84, 6) + pic('ranke', W - 34, H + 2, 84, 74),
  custom1: () => iron('#c56a18') + pair('fratze', 14, 14, 78, -5) + pic('siegel', 0, 145, 62) + pic('siegel', W, 145, 62),
  doctor: () => iron('#23918d') + pic('pestmaske', 24, 18, 106, -4) + pic('saege', W - 4, 140, 92, -30) + pic('schaedel', W - 20, H - 16, 60) + pic('knochen', 2, 180, 62, -30),
  fool: () => iron('#7c3398') + pic('maske', 24, 14, 104, -8) + pic('karte', W - 2, 130, 84, 7) + pic('baelle', W - 28, H - 14, 66),
  dove: () => iron('#7f99aa') + pic('daune', 0, 190, 66, -20) + pic('daune', W, 118, 82, 10) + pic('taube', 40, -8, 86) + pic('nest', W - 34, H - 12, 84),
  goethe: () => iron('#b5a878') + pic('lorbeer', 0, 188, 66, -30) + pic('dichter', 26, 16, 108) + pic('schrift', W - 2, 125, 84, 8) + pic('feder', W - 24, H - 30, 82),
  narrator: () => iron('#a6803a') + `<image href="${ART}netz.webp" x="${W - 108}" y="9" width="98" height="98"/>` + pic('halter', 0, 128, 118) + pic('halter', W, 128, 118, 0, true)
    + pic('bibel', 34, H - 22, 80) + pic('buecher', W - 34, H - 26, 90),
};

// ---------- Verbrauchsgegenstände ----------

const thing = (box, name, full = true) => {
  const [w, h] = box;
  return `<svg viewBox="0 0 ${w} ${h}"${full ? '' : ' class="drained"'} aria-hidden="true"><image href="${ART}${name}.webp" width="${w}" height="${h}"/></svg>`;
};
export const ITEM_ART = {
  heal: (full) => thing([36, 55], full ? 'heil' : 'leer', full),
  poison: (full) => thing([36, 55], full ? 'gift' : 'leer', full),
  shot: (full) => thing([38, 38], 'schuss', full),
  arrow: (full) => thing([22, 110], 'pfeil', full),
};

// ---------- Titel und Hintergrund ----------

export const title = () => `<img class="painted" src="${ART}titel.webp" alt="">`;

// Himmel und Sonne liegen dahinter, Burg, Dorf und Friedhof davor. Die Zeichnung deckt sich mit den Bildern (1600 x 900, unten bündig).
export const SCENE = `<div class="front"></div><div class="front dark"></div>
<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><radialGradient id="feFog"><stop offset="0" stop-color="#9aa6ab" stop-opacity=".3"/><stop offset="1" stop-color="#9aa6ab" stop-opacity="0"/></radialGradient></defs>
  <g class="mist"><ellipse cx="420" cy="600" rx="620" ry="90" fill="url(#feFog)"/><ellipse cx="1200" cy="640" rx="600" ry="90" fill="url(#feFog)"/></g>
  <g class="bats"></g>
  <g class="mist slow"><ellipse cx="800" cy="800" rx="900" ry="90" fill="url(#feFog)"/></g>
  <g class="embers">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${900 - ((i * 53) % 120)}" r="${1.4 + (i % 3)}" style="animation-delay:-${(i * 1.7) % 14}s;animation-duration:${9 + (i % 6)}s"/>`).join('')}</g>
</svg>`;
