// Todesurteil auf der Kachel: gerechnetes Feuer oder ein Strick, der als Pendel ausschwingt.
// Beides hängt nur von der Zeit ab, darum sieht es auf jedem Gerät gleich aus.

const LIFE = { burn: 4.4, hang: 5 }; // Sekunden
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

// ---------- Feuer ----------

const S = 256; // Kantenlänge des nahtlosen Rauschbilds
let noise = null;
function makeNoise() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  noise = new Float32Array(S * S);
  for (const [cells, weight] of [[8, 0.56], [16, 0.27], [32, 0.12], [64, 0.05]]) {
    const grid = Float32Array.from({ length: cells * cells }, rnd), size = S / cells;
    for (let y = 0; y < S; y++) {
      const gy = Math.floor(y / size), fy = smooth(0, 1, y / size - gy), r0 = gy * cells, r1 = ((gy + 1) % cells) * cells;
      for (let x = 0; x < S; x++) {
        const gx = Math.floor(x / size), fx = smooth(0, 1, x / size - gx), nx = (gx + 1) % cells;
        const top = grid[r0 + gx] + (grid[r0 + nx] - grid[r0 + gx]) * fx, low = grid[r1 + gx] + (grid[r1 + nx] - grid[r1 + gx]) * fx;
        noise[y * S + x] += (top + (low - top) * fy) * weight;
      }
    }
  }
}
function at(u, v) {
  u = (u - Math.floor(u)) * S; v = (v - Math.floor(v)) * S;
  const x = u | 0, y = v | 0, fx = u - x, fy = v - y, x1 = (x + 1) & 255, r0 = (y & 255) * S, r1 = ((y + 1) & 255) * S, x0 = x & 255;
  const a = noise[r0 + x0], b = noise[r1 + x0], top = a + (noise[r0 + x1] - a) * fx;
  return top + (b + (noise[r1 + x1] - b) * fx - top) * fy;
}

// Farbe nach Hitze 0 bis 1: [Hitze, r, g, b]
const GLOW = [[0, 74, 8, 2], [0.16, 172, 30, 6], [0.38, 236, 88, 14], [0.62, 255, 158, 38], [0.84, 255, 216, 104], [1, 255, 246, 205]];
const ramp = (() => {
  const out = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const h = i / 255, k = Math.max(1, GLOW.findIndex((g) => g[0] >= h)), [a, b] = [GLOW[k - 1], GLOW[k]], f = (h - a[0]) / (b[0] - a[0]);
    for (let z = 0; z < 3; z++) out[i * 3 + z] = a[z + 1] + (b[z + 1] - a[z + 1]) * f;
  }
  return out;
})();
const TOON = [[143, 31, 26], [232, 71, 43], [255, 154, 46], [255, 226, 122]]; // Märchendorf: vier klare Farben

// drawn: gezeichnet mit klaren Farbflächen statt gemalt
export function drawFire(ctx, w, h, t, drawn) {
  if (!noise) makeNoise();
  const power = smooth(0, 0.9, t) * (1 - smooth(3.2, 4.3, t));
  const image = ctx.createImageData(w, h), d = image.data;
  for (let y = 0, k = 0; y < h; y++) {
    const Y = 1 - y / h;
    for (let x = 0; x < w; x++, k += 4) {
      const X = x / h;
      // Wie hoch es an dieser Stelle gerade lodert
      const tall = power * (0.42 + 1.05 * at(X * 0.42 + t * 0.05, t * 0.16)) + 0.001;
      if (Y > tall * 1.7) continue;
      const sway = (at(X * 0.4 + 0.31, Y * 0.32 - t * 0.42) - 0.5) * (0.12 + 0.4 * Y);
      const tongue = at((X + sway) * 0.78, Y * 0.2 - t * 0.46);
      const fine = at((X + sway * 1.5) * 1.75 + 0.5, Y * 0.52 - t * 0.98);
      const n = drawn ? tongue * 0.86 + fine * 0.14 : tongue * 0.66 + fine * 0.34;
      const heat = (n - 0.5) * 3.2 + 0.8 - 1.18 * (Y / tall);
      if (heat <= 0) continue;
      if (drawn) {
        const a = clamp((heat - 0.09) * 16), b = clamp((heat - 0.42) * 16), c = clamp((heat - 0.86) * 16); // schmale Übergänge glätten die Kanten
        for (let z = 0; z < 3; z++) {
          let v = TOON[0][z];
          v += (TOON[1][z] - v) * a; v += (TOON[2][z] - v) * b; v += (TOON[3][z] - v) * c;
          d[k + z] = v;
        }
        d[k + 3] = clamp(heat * 16) * 255;
      } else {
        const c = (clamp(heat * 0.78) * 255 | 0) * 3;
        d[k] = ramp[c]; d[k + 1] = ramp[c + 1]; d[k + 2] = ramp[c + 2]; d[k + 3] = smooth(0, 0.3, heat) * 255;
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  // Funken steigen mit der heissen Luft und trudeln dabei
  ctx.save();
  if (!drawn) ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 34; i++) {
    const life = 0.9 + (i % 5) * 0.22, age = t - 0.35 - ((i * 0.618) % 1) * 2.9;
    if (age < 0 || age > life) continue;
    const f = age / life, X = ((i * 0.377) % 1) * w + Math.sin(age * 5 + i) * h * 0.045 * (1 + f) + f * h * 0.08 * Math.sin(i * 2.3), y = h * (0.86 - f * (0.72 + (i % 4) * 0.09));
    ctx.globalAlpha = (1 - f) * smooth(0, 0.12, f);
    ctx.fillStyle = drawn ? '#ffe27a' : f < 0.5 ? '#ffd58a' : '#ff8a2c';
    ctx.beginPath(); ctx.arc(X, y, h * (0.006 + (i % 3) * 0.003) * (1.3 - f * 0.6), 0, 7); ctx.fill();
  }
  ctx.restore();
}

// ---------- Strick ----------

// Das Bild zeigt von oben: Seil bis KNOT, Knoten bis LOOP, darunter die Schlinge.
const KNOT = 0.37, LOOP = 0.61;
export function drawRope(ctx, w, h, t, img) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const u = w / 100, wide = 13 * u, long = wide * img.naturalHeight / img.naturalWidth;
  const FALL = 0.42, s = Math.max(0, t - FALL), W = (Math.PI * 2) / 1.55; // eine Schwingung dauert 1,55 s
  const calm = Math.exp(-0.36 * s);
  const swing = 0.125 * calm * Math.cos(W * s); // ganzes Seil
  const noose = 0.19 * calm * Math.cos(W * s - 0.42) + 0.1 * Math.exp(-1.7 * s) * Math.sin(W * 2.9 * s); // die Schlinge hinkt nach und zittert anfangs
  const bow = 0.24 + 0.2 * Math.exp(-1.3 * s) * Math.cos(W * 1.7 * s) - swing * 0.7; // das Seil bleibt ganz leicht gebogen
  const turn = 0.18 + 0.85 * Math.exp(-0.3 * s) * Math.sin((Math.PI * 2 * s) / 2.5 + 0.5); // die Schlinge dreht sich um das Seil
  const drop = t < FALL ? -88 * u * (1 - (t / FALL) ** 2) : 2.4 * u * Math.exp(-8 * s) * Math.sin(24 * s);
  // Vom Aufhängepunkt weit über dem Bild nach unten, die Richtung ändert sich stetig.
  const above = 31.5 * u, begin = above - 4 * u, knotAt = begin + long * KNOT, end = begin + long, step = Math.max(1, u * 0.18);
  let x = 46.6 * u, // das gebogene Seil endet so in der Mitte
      y = -above + drop;
  const strip = img.naturalHeight / long;
  ctx.imageSmoothingQuality = 'high';
  for (let q = 0; q < end; q += step) {
    const p = clamp((q - begin * 0.7) / (knotAt - begin * 0.7));
    const angle = p < 1 ? swing + bow * Math.cos(Math.PI * p) * (1 - smooth(0.6, 1, p)) + (noose - swing) * smooth(0.6, 1, p) : noose;
    if (y > -8 * u) {
      const part = (q - begin) / long, from = part >= 0 ? part : ((part % 0.3) + 0.3) % 0.3; // oberhalb des Bilds geht das Seil weiter
      const flat = part > LOOP ? 1 - (1 - Math.cos(turn)) * smooth(LOOP, LOOP + 0.12, part) : 1;
      ctx.setTransform(Math.cos(angle), -Math.sin(angle), Math.sin(angle), Math.cos(angle), x, y);
      ctx.drawImage(img, 0, from * img.naturalHeight, img.naturalWidth, Math.min(step * strip, img.naturalHeight * (1 - from)), -wide * flat / 2, 0, wide * flat, step + 0.7);
    }
    x += Math.sin(angle) * step;
    y += Math.cos(angle) * step;
  }
}

// ---------- Ablauf ----------

export function playVerdict(el, kind, painted) {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  const wide = el.clientWidth, ratio = el.clientHeight / wide || 0.5625;
  // Feuer ist weich, da genügt ein kleines Bild. Das Seil braucht die Auflösung des Bildschirms.
  canvas.width = kind === 'burn' ? 320 : Math.round(Math.min(1000, wide * Math.min(2, devicePixelRatio || 1)));
  canvas.height = Math.round(canvas.width * ratio);
  el.append(canvas);
  const run = (draw, gap) => {
    let start = 0, last = -1e9;
    el.classList.add('go');
    const frame = (now) => {
      start ||= now;
      const t = (now - start) / 1000;
      if (!el.isConnected) return;
      if (t >= LIFE[kind]) return el.remove();
      if (now - last >= gap) { last = now; draw(t); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    setTimeout(() => el.remove(), LIFE[kind] * 1000 + 300); // falls das Fenster im Hintergrund liegt
  };
  if (kind === 'burn') return run((t) => drawFire(ctx, canvas.width, canvas.height, t, !painted), 24);
  const img = new Image();
  img.src = `finster/${painted ? 'strick' : 'strick-m'}.webp`;
  img.decode().then(() => run((t) => drawRope(ctx, canvas.width, canvas.height, t, img), 0), () => el.remove());
}
