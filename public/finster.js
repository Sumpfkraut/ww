// Design «Finsterwald»: gemalte Bilder aus dem Ordner finster. Farben und Hintergründe stehen in finster.css.

const W = 480, H = 270;
const ART = 'finster/';
// Bild in ein Quadrat der Breite size einpassen, x und y sind die Mitte
const pic = (name, x, y, size, r = 0, mirror = false) =>
  `<image href="${ART}${name}.webp" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}" transform="translate(${x} ${y}) rotate(${r})${mirror ? ' scale(-1 1)' : ''}"/>`;
const pair = (name, x, y, size, r = 0, mirror = false) => pic(name, x, y, size, r, mirror) + pic(name, W - x, y, size, -r, !mirror);

// ---------- Rahmen ----------

// Das Rahmenbild ist grösser als die Kachel, weil Tuschespritzer über den Rand laufen.
const metal = `<image href="${ART}rahmen.webp" x="-33.500" y="-36.700" width="547" height="348.600" preserveAspectRatio="none"/>`;
const line = (glow) => `<rect x="10.500" y="9.500" width="${W - 21}" height="${H - 19}" rx="2" fill="none" stroke="${glow}" stroke-width="2" stroke-opacity=".75"/>`;
const iron = (glow) => metal + line(glow);

// Zeichen der eigenen Rollen und ihre Grösse auf dem Rahmen. Ohne Eintrag ist es der Stern.
const ICON_SIZE = { crown: 88, key: 100, daggers: 90, mug: 84, purse: 86, dice: 88, bell: 88, hood: 96, snake: 90, scythe: 104, priest: 118, ghost: 96 };
export const icon = (name) => img(ICON_SIZE[name] ? `icon-${name}` : 'stern');

// Icon jeder Rolle für Rollenkarte und Rollenübersicht, dasselbe wie oben links auf dem Rahmen
const HEADS = { villager: 'laterne', werewolf: 'werwolf', seer: 'auge', witch: 'hut', hunter: 'geweih', cupid: 'rosafluegel', doctor: 'pestmaske', fool: 'maske', gull: 'moewe', dove: 'taube', zombie: 'zombie', digger: 'grab', escort: 'faecher', pawn: 'bauer', goethe: 'dichter', mayor: 'dreispitz', croc: 'krokodil', carrier: 'icon-carrier', cat: 'nacktkopf' };
export const head = (role) => img(HEADS[role]);

// Links zwischen y = 60 und 255 bleibt bei Hexe, Jäger und Amor Platz für ihre Gegenstände.
export const FRAMES = {
  unknown: () => iron('#3b352b'),
  villager: () => iron('#7a5a2a') + pic('laterne', 6, 120, 92) + pic('gabel', W, 112, 150, -28) + pic('kartoffelkorb', W - 24, H - 15, 70),
  werewolf: () => iron('#b01a14') + pic('krallen', W - 2, 140, 74) + `<image href="${ART}blutspur.webp" x="-30" y="58" width="54" height="182" preserveAspectRatio="none"/>`
    + pic('werwolfblut', 18, 28, 116) + pic('werwolf', W - 18, 26, 112, 0, true) + pic('knochenhaufen', W - 34, H - 14, 98),
  seer: () => iron('#5a66e6') + pic('auge', 8, 5, 98, -5) + pic('kerzen', W - 86, H - 20, 74) + pic('kugeltuch', W - 30, H - 30, 112),
  witch: () => iron('#5c8f2a') + pic('ranke', W + 2, 118, 175, 4) + pic('hut', 22, 2, 104, -10) + pic('kessel', W - 26, H - 26, 98),
  hunter: () => iron('#7d5f30') + pair('geweih', 20, 6, 88, 0) + pic('bolzen', W - 2, 140, 92) + pic('eberschaedel', W - 24, H - 18, 84) + pic('eiche', 330, H + 2, 46, 10),
  // Der Bogen ist rosa, solange Amor noch schiessen kann.
  cupid: (ready) => iron('#ff8cbd') + pair('rosafluegel', 14, 24, 92, -6) + pic(ready ? 'rosabogen' : 'bogen', W - 7, 146, 140) + pic('ranke', W - 34, H + 2, 84, 74),
  custom1: (ready, icon) => iron('#c56a18') + (ICON_SIZE[icon] ? pic(`icon-${icon}`, 12, 10, ICON_SIZE[icon]) : pic('stern', 5, 5, 67, 0)) + pic('siegel', 0, 145, 62) + pic('siegel', W, 145, 62),
  doctor: () => iron('#23918d') + pic('pestmaske', 24, 18, 106, -4) + pic('saege', W - 4, 140, 92, -30) + pic('pillen', W - 30, H - 18, 92) + pic('pille2', W - 88, H + 1, 20, 12) + pic('pille1', W - 108, H - 3, 20, 25) + pic('pille3', W - 130, H + 2, 19, -30) + pic('spritze', 0, 172, 96, -30),
  fool: () => iron('#7c3398') + pic('maske', 24, 14, 104, -8) + pic('karte', W - 2, 130, 84, 7) + pic('baelle', W - 28, H - 14, 66),
  dove: () => iron('#7f99aa') + pic('daune', 0, 190, 66, -20) + pic('daune', W, 118, 82, 10) + pic('taube', 40, -8, 86) + pic('nest', W - 34, H - 12, 84),
  gull: () => iron('#9db4c4') + pic('daune', 0, 190, 66, -20) + pic('moewe', 20, 14, 104) + pic('graete', W - 2, 125, 92, 78) + pic('nest', W - 34, H - 12, 84),
  zombie: () => iron('#6fae2e') + pic('schilf', 0, 172, 96, -4) + pic('zombie', 20, 20, 114, -4) + pic('zombiehand', W - 26, H - 34, 116),
  digger: () => iron('#9a6b3a') + pic('grab', 20, 14, 112) + pic('spaten', W - 4, 132, 104) + pic('knochenhaufen', W - 34, H - 14, 92),
  escort: () => iron('#c0243c') + pic('faecher', 22, 14, 112, -6) + pic('rotlaterne', W - 4, 122, 108) + pic('rose', W - 34, H - 20, 92),
  pawn: () => iron('#b3473a') + pic('bauer', 14, 12, 110) + pic('suendenbock', W - 4, 122, 100) + pic('pranger', W - 34, H - 18, 92),
  goethe: (ready = true) => iron('#b5a878') + pic('lorbeer', 0, 188, 66, -30) + pic('dichter', 26, 16, 108) + pic('schrift', W - 2, 125, 84, 8) + pic(ready ? 'feder' : 'tintenfass', W - 24, H - 30, 82),
  mayor: () => iron('#e3b93c') + pic('dreispitz', 24, 4, 108, -8) + pic('hammer', 0, 178, 78) + pic('kette', W, 118, 92) + pic('urkunde', W - 30, H - 16, 88),
  croc: () => iron('#3f8a5e') + pic('schilf', 0, 165, 104, -4) + pic('krokodil', 34, 10, 122, -4) + pic('schilf', W, 125, 128, 5, true) + pic('pranke', W - 32, H - 16, 92),
  carrier: () => iron('#5f8299') + pic('icon-carrier', 22, 16, 112) + pic('anker', W - 2, 122, 104) + pic('bomben', W - 38, H - 14, 98),
  cat: () => metal + pic('nacktkopf', 26, 12, 108),
  narrator: () => iron('#a6803a') + `<image href="${ART}netz.webp" x="${W - 108}" y="9" width="98" height="98"/>` + pic('halter', 0, 128, 118) + pic('halter', W, 128, 118, 0, true)
    + pic('bibel', 34, H - 22, 80) + pic('buecher', W - 34, H - 26, 90),
};

// Das liegt vor der Katze: Sie läuft auf dem Metall, hinter der farbigen Linie.
export const CAT_FRONT = line('#c08a4a') + pic('milch', 34, H - 12, 74) + pic('graete', W - 2, 130, 92, 78) + pic('wolle', W - 28, H - 18, 80);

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
  jet1: (full) => thing([44, 44], 'icon-jet', full),
  jet2: (full) => thing([44, 44], 'icon-jet', full),
};

// ---------- Effekte auf der Kachel ----------

const img = (name) => `<img src="${ART}${name}.webp" alt="">`;
export const FX = { up: img('gebissoben'), down: img('gebissunten'), ward: img('arztschild'), love: img('liebe'), quill: img('federkiel'), pills: ['pille1', 'pille2', 'pille3'].map(img), skull: img('totengeist'), poison: img('giftblasen'), bomb: img('bombe'), boom: img('explosion') };

// ---------- Titel und Hintergrund ----------

export const title = () => `<img class="painted" src="${ART}titel.webp" alt="">`;

// Himmel und Sonne liegen dahinter, Burg, Dorf und Friedhof davor. Die Zeichnung deckt sich mit den Bildern (1600 x 900, unten bündig).
export const SCENE = `<div class="front"></div><div class="front dark"></div><div class="fog far"></div><div class="fog"></div>
<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><radialGradient id="feFog"><stop offset="0" stop-color="#9aa6ab" stop-opacity=".3"/><stop offset="1" stop-color="#9aa6ab" stop-opacity="0"/></radialGradient></defs>
  <g class="mist"><ellipse cx="420" cy="600" rx="620" ry="90" fill="url(#feFog)"/><ellipse cx="1200" cy="640" rx="600" ry="90" fill="url(#feFog)"/></g>
  <g class="bats"></g>
  <g class="mist slow"><ellipse cx="800" cy="800" rx="900" ry="90" fill="url(#feFog)"/></g>
  <g class="embers">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${900 - ((i * 53) % 120)}" r="${1.4 + (i % 3)}" style="animation-delay:-${(i * 1.7) % 14}s;animation-duration:${9 + (i % 6)}s"/>`).join('')}</g>
</svg>`;
