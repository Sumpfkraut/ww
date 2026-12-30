// Luftschlag des Flugzeugträgers: Zielerfassung, zwei Kampfjets, zwei Bomben.
// Zeiten in Millisekunden ab dem Auslösen.
const LOCK = 1300, APPROACH = 1350, GAP = 380, FALL = 420;
const RAIL = 45; // so weit ist die Nase des Bilds von «rechts» aus nach oben gedreht

const RETICLE = '<svg viewBox="-50 -50 100 100"><g class="ring"><circle r="30" stroke-dasharray="34 13.120" stroke-dashoffset="17"/></g><path d="M-46 -30V-46H-30M30 -46H46V-30M46 30V46H30M-30 46H-46V30M0 -40V-20M0 40V20M-40 0H-20M40 0H20"/><circle r="2.500" fill="#ff4a36"/></svg>';

// grid: Spielfeld. from: Kachel des Flugzeugträgers { x, y, w, docks: Höhe der Jets auf der Kachel }
// targets: [{ x, y, w, el, id }]. off: die Jets heben ab. hit(id): Einschlag. end: alles vorbei
export function playStrike({ grid, art, from, targets, off, hit, end }) {
  const sky = document.createElement('div');
  sky.className = 'raid';
  grid.append(sky);
  const add = (cls, size, html = '') => {
    const el = document.createElement('div');
    el.className = cls;
    el.style.width = el.style.height = `${size}px`;
    el.innerHTML = html;
    sky.append(el);
    return el;
  };
  const move = (x, y, size, more = '') => `translate(${x - size / 2}px, ${y - size / 2}px)${more}`;

  targets.forEach((target, i) => {
    const goal = { x: target.x + target.w / 2, y: target.y + (target.w * 9) / 32 }, w = target.w;
    const start = LOCK + i * GAP, impact = start + APPROACH + FALL * 0.8;

    // Das Fadenkreuz sucht kurz, zieht sich zusammen und blinkt, sobald es sitzt.
    const size = w * 0.46, lock = add('lock', size, RETICLE);
    const see = (dx, dy, k, opacity, offset) => ({ transform: move(goal.x + dx * w, goal.y + dy * w, size, ` scale(${k})`), opacity, offset });
    lock.animate([see(-0.28, -0.12, 2.1, 0, 0), see(-0.2, 0.1, 1.7, 1, 0.12), see(0.2, -0.08, 1.45, 1, 0.3), see(0, 0, 0.9, 1, 0.45), see(0, 0, 1, 1, 0.5), see(0, 0, 1, 1, 1)], { duration: LOCK, fill: 'both', easing: 'ease-in-out' });
    lock.querySelector('.ring').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 2600, iterations: Infinity });
    lock.firstChild.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 260, delay: LOCK * 0.5, iterations: 3 });
    setTimeout(() => lock.remove(), impact);

    // Bahn: Abheben in Richtung der Nase, im Bogen zum Ziel, dann geradeaus aus dem Bild
    const dock = from ? { x: from.x + from.w * 0.025, y: from.y + (from.docks[i] ?? from.w * (0.22 + 0.17 * i)) } : { x: -60, y: goal.y + 120 };
    const far = Math.hypot(goal.x - dock.x, goal.y - dock.y), lead = Math.max(90, far * 0.5);
    const bend = { x: dock.x + lead * 0.707, y: dock.y - lead * 0.707 };
    const curve = (t) => ({ x: (1 - t) ** 2 * dock.x + 2 * (1 - t) * t * bend.x + t * t * goal.x, y: (1 - t) ** 2 * dock.y + 2 * (1 - t) * t * bend.y + t * t * goal.y });
    const way = [{ ...dock, s: 0 }];
    for (let n = 1; n <= 60; n++) { const p = curve(n / 60), q = way[n - 1]; way.push({ ...p, s: q.s + Math.hypot(p.x - q.x, p.y - q.y) }); }
    const long = way[60].s, last = Math.atan2(goal.y - bend.y, goal.x - bend.x);
    const speed = Math.max(0.55, (1.8 * long) / APPROACH), exit = Math.min(1800, (grid.clientWidth + grid.clientHeight) / speed);
    const at = (ms) => { // Ort und Richtung, die Jets beschleunigen bis zum Ziel
      if (ms >= APPROACH) { const d = (ms - APPROACH) * speed; return { x: goal.x + Math.cos(last) * d, y: goal.y + Math.sin(last) * d, a: last }; }
      const s = long * (ms / APPROACH) ** 1.8, n = Math.max(1, way.findIndex((p) => p.s >= s)), p = way[n - 1], q = way[n], f = (s - p.s) / (q.s - p.s || 1);
      return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, a: Math.atan2(q.y - p.y, q.x - p.x) };
    };
    const base = from ? from.w * 0.155 : w * 0.155, T = APPROACH + exit, N = 56, jet = add('jet', base, `<div>${art.jet}</div>`);
    jet.style.visibility = 'hidden';
    let turn = null;
    const steps = Array.from({ length: N + 1 }, (_, n) => {
      const ms = (T * n) / N, p = at(ms);
      if (turn !== null) while (p.a - turn > Math.PI) p.a -= 2 * Math.PI;
      if (turn !== null) while (p.a - turn < -Math.PI) p.a += 2 * Math.PI;
      turn = p.a;
      const k = 1 + 1.15 * Math.min(1, ms / (APPROACH * 0.75)); // steigt auf und kommt näher
      return [{ transform: move(p.x, p.y, base) }, { transform: `rotate(${(p.a * 180) / Math.PI + RAIL}deg) scale(${k})` }];
    });
    setTimeout(() => {
      jet.style.visibility = '';
      jet.animate(steps.map(([a]) => a), { duration: T, fill: 'forwards' });
      jet.firstChild.animate(steps.map(([, b]) => b), { duration: T, fill: 'forwards' });
    }, start);
    for (let n = 1; n < 16; n++) { // Rauchspur
      const ms = 160 + n * 105, p = at(ms), puff = add('puff', base * 0.75);
      if (ms > T) { puff.remove(); break; }
      puff.animate([{ transform: move(p.x, p.y, base * 0.75, ' scale(.4)'), opacity: 0 }, { transform: move(p.x, p.y, base * 0.75, ' scale(.7)'), opacity: 0.8, offset: 0.12 }, { transform: move(p.x, p.y - 8, base * 0.75, ' scale(1.7)'), opacity: 0 }], { duration: 1100, delay: start + ms + 90, fill: 'both' });
    }

    // Die Bombe löst sich kurz vor dem Ziel und fällt vom Betrachter weg.
    const big = w * 0.24, drop = at(APPROACH - FALL * 0.2), bomb = add('bomb', big, art.bomb);
    bomb.animate([
      { transform: move(drop.x, drop.y, big, ' scale(1)'), opacity: 0 }, { transform: move(drop.x, drop.y, big, ' scale(1)'), opacity: 1, offset: 0.08 },
      { transform: move(goal.x, goal.y, big, ' scale(.4)'), opacity: 1 },
    ], { duration: FALL, delay: start + APPROACH - FALL * 0.2, fill: 'backwards', easing: 'ease-in' });
    bomb.style.opacity = 0;

    setTimeout(() => {
      const wide = w * 1.35, boom = add('boom', wide, art.boom), flash = add('flash', w * 1.5), spin = i ? 40 : -15;
      boom.animate([
        { transform: move(goal.x, goal.y, wide, ` scale(.12) rotate(${spin}deg)`), opacity: 1, easing: 'cubic-bezier(.1, .8, .3, 1)' },
        { transform: move(goal.x, goal.y, wide, ` scale(.95) rotate(${spin + 8}deg)`), opacity: 1, offset: 0.3 },
        { transform: move(goal.x, goal.y - w * 0.03, wide, ` scale(1.12) rotate(${spin + 14}deg)`), opacity: 0 },
      ], { duration: 1250, fill: 'both' });
      flash.animate([{ transform: move(goal.x, goal.y, w * 1.5, ' scale(.3)'), opacity: 1 }, { transform: move(goal.x, goal.y, w * 1.5, ' scale(1.1)'), opacity: 0 }], { duration: 420, fill: 'both' });
      const jolt = [0, 14, -11, 8, -6, 4, -2, 0].map((d, n) => ({ translate: `${(d * w) / 400}px ${((n % 2 ? -0.7 : 0.7) * d * w) / 400}px` }));
      target.el.animate(jolt, 520);
      hit(target.id);
    }, impact);
  });

  setTimeout(off, LOCK);
  const all = LOCK + GAP * (targets.length - 1) + APPROACH + FALL;
  setTimeout(end, all + 250);
  setTimeout(() => sky.remove(), all + 2200);
}
