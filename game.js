// Raum- und Rollenverwaltung. Kennt kein Netzwerk: Spieler bekommen nur eine send()-Funktion.

export const MAX_PLAYERS = 11; // mit Erzähler
export const MIN_PLAYERS = 7; // mit Erzähler
export const MAX_WOLVES = 4;
export const SPECIALS = ['seer', 'witch', 'hunter', 'cupid', 'doctor']; // je höchstens einmal
export const ROLES = ['villager', 'werewolf', ...SPECIALS];
const SIDES = ['good', 'evil', 'neutral'];
const FIXED_SIDES = ['werewolf', 'doctor', 'villager']; // Gesinnung nicht wählbar

const defaults = () => ({
  wolves: 2,
  on: { seer: true, witch: true, hunter: true, cupid: true, doctor: false },
  // Gesinnung: nur das erfährt die Seherin.
  side: { villager: 'good', werewolf: 'evil', seer: 'good', witch: 'good', hunter: 'good', cupid: 'neutral', doctor: 'good' },
});

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Gemischte Rollen für so viele Spieler, oder null, wenn mehr Rollen gewählt sind als Spieler da sind.
export function deck(settings, count) {
  const roles = [...Array(settings.wolves).fill('werewolf'), ...SPECIALS.filter((r) => settings.on[r])];
  if (roles.length > count) return null;
  while (roles.length < count) roles.push('villager');
  return shuffle(roles);
}

export class Room {
  constructor(code) {
    this.code = code;
    this.players = []; // Reihenfolge = Sitzordnung
    this.nextId = 1;
    this.narratorId = null;
    this.phase = 'lobby'; // lobby | day | night
    this.ready = false; // bereit = geschlossen, niemand Neues kommt herein
    this.settings = defaults();
    this.reset();
  }

  get(id) { return this.players.find((p) => p.id === id); }
  // Wer neu lädt, bekommt eine neue id. Der key bleibt gleich, darum merkt sich das Spiel nur keys.
  byKey(key) { return this.players.find((p) => p.key === key); }
  idOf(key) { return this.byKey(key)?.id ?? null; }
  get online() { return this.players.filter((p) => p.online && !p.bot); }
  get village() { return this.players.filter((p) => p.id !== this.narratorId); }

  // Liefert den Spieler oder den Grund, warum er nicht hereinkommt.
  add({ name, token, send = () => {} }) {
    const seat = token ? this.players.findIndex((p) => p.token === token) : -1;
    if (seat < 0 && this.ready) return 'locked';
    if (seat < 0 && this.players.length >= MAX_PLAYERS) {
      const bot = this.players.findLast((p) => p.bot); // Bots machen Platz für echte Leute
      if (!bot) return 'full';
      this.players.splice(this.players.indexOf(bot), 1);
    }
    const id = this.nextId++;
    const player = {
      id, key: id, name, token, send, online: true, mic: false, cam: false,
      alive: true, awake: null, role: null, // awake: null | 'role' | 'love'
    };
    if (seat >= 0) {
      // Rückkehr nach Verbindungsabbruch: gleicher Platz, gleiche Rolle, neue Verbindung.
      const old = this.players[seat];
      for (const k of ['key', 'role', 'alive', 'awake']) player[k] = old[k];
      if (this.narratorId === old.id) this.narratorId = player.id;
      this.players[seat] = player;
    } else {
      this.players.push(player);
    }
    this.narratorId ??= player.id;
    return player;
  }

  // Bots sitzen nur da, damit man allein testen kann. Sie wählen nie etwas.
  fillBots() {
    for (let n = 1; this.players.length < MAX_PLAYERS; n++) {
      const name = `Bot ${n}`;
      if (!this.players.some((p) => p.name === name)) this.add({ name }).bot = true;
    }
  }

  remove(id) {
    this.players = this.players.filter((p) => p.id !== id);
    if (this.players.every((p) => p.bot)) this.players = []; // Bots allein halten keinen Raum offen
    if (this.narratorId === id) {
      this.narratorId = (this.online[0] ?? this.players.find((p) => !p.bot))?.id ?? null;
      this.reset(); // Ohne den bisherigen Erzähler ist die Partie nicht zu retten.
    }
    if (this.phase === 'lobby') this.reset();
  }

  // Zurück in die Lobby. Die Einstellungen des Erzählers bleiben.
  reset() {
    this.phase = 'lobby';
    this.round = 0;
    this.ready &&= this.players.length >= MIN_PLAYERS;
    this.dealt = false; // Rollen verteilt, aber noch nicht gestartet: nur der Erzähler sieht sie
    this.night = this.emptyNight();
    this.lovers = [];
    this.loversRound = 0;
    this.loveTold = false;
    this.healUsed = this.poisonUsed = this.shotUsed = false;
    this.lastGuard = null;
    this.shooter = null; // ausgeschiedener Jäger, der noch wählen darf
    this.died = []; // in der letzten Nacht gestorben
    for (const p of this.players) { p.role = null; p.alive = true; p.awake = null; }
  }

  emptyNight() { return { votes: new Map(), seen: null, guard: null, heal: false, poison: null }; }

  act(id, msg) {
    if (msg.do === 'pick') return this.pick(this.get(id), this.get(msg.id));
    if (msg.do === 'heal') return this.heal(this.get(id));
    return id === this.narratorId && this.narrate(id, msg);
  }

  // ---------- Aktionen des Erzählers ----------

  narrate(id, msg) {
    const target = this.get(msg.id);
    const inGame = this.phase !== 'lobby';
    switch (msg.do) {
      case 'ready': {
        if (inGame || (!this.ready && this.players.length < MIN_PLAYERS)) return false;
        const ready = !this.ready;
        this.reset();
        this.ready = ready;
        return true;
      }
      case 'bots':
        if (inGame || this.ready) return false;
        if (this.players.some((p) => p.bot)) this.players = this.players.filter((p) => !p.bot);
        else if (this.players.length < MAX_PLAYERS) this.fillBots();
        else return false;
        return true;
      case 'config': return !inGame && this.configure(msg);
      case 'deal': {
        if (inGame || !this.ready) return false;
        const roles = deck(this.settings, this.village.length);
        if (!roles) return false;
        this.village.forEach((p, i) => { p.role = roles[i]; });
        this.dealt = true;
        return true;
      }
      case 'role': return !inGame && this.dealt && !!target && target.id !== id && this.assign(target, msg.role);
      case 'start':
        if (inGame || !this.dealt) return false;
        this.phase = 'day'; // die erste Nacht läutet der Erzähler selbst ein
        return true;
      case 'phase':
        if (!inGame) return false;
        if (this.phase === 'day') this.dusk(); else this.dawn();
        return true;
      case 'wake': // eine Rolle oder das Liebespaar (weckt nur diese), eine einzelne Person oder niemand
        if (this.phase !== 'night') return false;
        if (target) {
          if (target.id === id || !target.alive) return false;
          target.awake = target.awake ? null : 'role';
        } else if (msg.role === 'lovers') {
          if (this.lovers.length < 2) return false;
          this.loveTold = true;
          this.wake((p) => this.lovers.includes(p.key), 'love');
        } else this.wake((p) => p.role === msg.role, 'role');
        return true;
      case 'alive':
        if (!inGame || !target || target.id === id) return false;
        if (target.alive) this.kill(target);
        else {
          target.alive = true;
          if (this.shooter === target.key) this.shooter = null;
        }
        return true;
      case 'narrator':
        if (inGame || !target?.online || target.bot) return false;
        this.narratorId = target.id;
        this.reset();
        return true;
      case 'end':
        if (!inGame) return false;
        this.reset();
        return true;
    }
    return false;
  }

  configure({ wolves, role, on, side }) {
    const s = this.settings;
    if (side !== undefined) {
      if (!ROLES.includes(role) || FIXED_SIDES.includes(role) || !SIDES.includes(side)) return false;
      s.side[role] = side;
      return true;
    }
    if (wolves !== undefined) {
      if (!Number.isInteger(wolves) || wolves < 1 || wolves > MAX_WOLVES) return false;
      s.wolves = wolves;
    } else {
      if (!SPECIALS.includes(role) || typeof on !== 'boolean') return false;
      s.on[role] = on;
    }
    // Andere Auswahl: Die bisherige Verteilung passt nicht mehr.
    this.dealt = false;
    for (const p of this.players) p.role = null;
    return true;
  }

  // Rolle von Hand ändern. Ist eine Sonderrolle schon vergeben, tauschen die beiden.
  assign(target, role) {
    if (!ROLES.includes(role) || target.role === role) return false;
    const holder = SPECIALS.includes(role) && this.village.find((p) => p.role === role);
    if (holder) holder.role = target.role;
    else {
      const wolves = this.village.filter((p) => p.role === 'werewolf').length + (role === 'werewolf') - (target.role === 'werewolf');
      if (wolves < 1 || wolves > MAX_WOLVES) return false;
    }
    target.role = role;
    return true;
  }

  wake(test, how) {
    for (const p of this.players) p.awake = p.id !== this.narratorId && p.alive && !!p.role && test(p) ? how : null;
  }

  dusk() {
    this.phase = 'night';
    this.round++;
    this.night = this.emptyNight();
    this.died = [];
    this.shooter = null;
    this.wake(() => false);
  }

  dawn() {
    const before = this.village.filter((p) => p.alive);
    const { heal, poison, guard } = this.night;
    const direct = this.doomed();
    if (heal && this.victim()) this.healUsed = true;
    if (poison !== null) this.poisonUsed = true;
    this.lastGuard = guard;
    if (this.lovers.length < 2) this.lovers = [];
    this.phase = 'day';
    this.wake(() => false);
    direct.forEach((p) => this.kill(p));
    this.died = before.filter((p) => !p.alive).map((p) => p.key);
  }

  // Ausscheiden: Das Liebespaar geht gemeinsam, der Jäger darf noch jemanden mitreissen.
  kill(p) {
    if (!p?.alive) return;
    p.alive = false;
    p.awake = null;
    if (p.role === 'hunter' && !this.shotUsed) this.shooter = p.key;
    if (this.lovers.length === 2 && this.lovers.includes(p.key)) {
      this.kill(this.byKey(this.lovers.find((k) => k !== p.key)));
    }
  }

  // ---------- Fähigkeiten der Spieler ----------

  // Das Opfer mit den meisten Stimmen. Bei Gleichstand gibt es keines.
  victim() {
    const count = new Map();
    for (const [wolf, key] of this.night.votes) {
      if (this.byKey(wolf)?.alive && this.byKey(key)?.alive) count.set(key, (count.get(key) ?? 0) + 1);
    }
    const [first, second] = [...count].sort((a, b) => b[1] - a[1]);
    return first && first[1] !== second?.[1] ? this.byKey(first[0]) : null;
  }

  // Wer nach heutigem Stand am Morgen tot ist, ohne Folgen durch Liebe oder Jäger.
  doomed() {
    const { heal, guard, poison } = this.night;
    const v = this.victim();
    const list = v && !heal && guard !== v.key ? [v] : [];
    const p = this.byKey(poison);
    if (p?.alive && !list.includes(p)) list.push(p);
    return list;
  }

  // Welche Fähigkeit dieser Spieler gerade einsetzen darf.
  duty(p) {
    if (!p || p.id === this.narratorId) return null;
    if (this.phase === 'day') return this.shooter === p.key ? 'hunter' : null;
    if (this.phase !== 'night' || !p.alive || p.awake !== 'role') return null;
    if (p.role === 'cupid') {
      return !this.loveTold && (this.lovers.length < 2 || this.loversRound === this.round) ? 'cupid' : null;
    }
    return ['werewolf', 'seer', 'witch', 'doctor'].includes(p.role) ? p.role : null;
  }

  canPick(p, duty, t) {
    if (!t?.alive || t.id === this.narratorId) return false;
    switch (duty) {
      case 'werewolf': return t.role !== 'werewolf';
      case 'seer': return t !== p && this.night.seen === null;
      case 'witch': return t !== p && !this.poisonUsed;
      case 'doctor': return t.key !== this.lastGuard;
      case 'cupid': return this.lovers.includes(t.key) || this.lovers.length < 2;
      case 'hunter': return true;
    }
    return false;
  }

  pick(p, t) {
    const duty = this.duty(p);
    if (!duty || !this.canPick(p, duty, t)) return false;
    const n = this.night;
    switch (duty) { // nochmals dieselbe Person wählen hebt die Wahl auf
      case 'werewolf':
        if (n.votes.get(p.key) === t.key) n.votes.delete(p.key); else n.votes.set(p.key, t.key);
        n.heal = false; // die Hexe entscheidet für ein neues Opfer neu
        break;
      case 'seer': n.seen = t.key; break;
      case 'witch': n.poison = n.poison === t.key ? null : t.key; break;
      case 'doctor': n.guard = n.guard === t.key ? null : t.key; break;
      case 'cupid':
        this.lovers = this.lovers.includes(t.key) ? this.lovers.filter((k) => k !== t.key) : [...this.lovers, t.key];
        this.loversRound = this.round;
        break;
      case 'hunter':
        this.shotUsed = true;
        this.shooter = null;
        this.kill(t);
        break;
    }
    return true;
  }

  heal(p) {
    if (this.duty(p) !== 'witch' || this.healUsed || !this.victim()) return false;
    this.night.heal = !this.night.heal;
    return true;
  }

  // ---------- Sicht eines Spielers ----------

  // Jeder kennt nur die eigene Rolle, und die erst nach dem Start. Der Erzähler kennt alle.
  roleFor(viewer, p) {
    if (p.id === this.narratorId) return 'narrator';
    if (viewer.id === this.narratorId) return p.role;
    return viewer.id === p.id && this.phase !== 'lobby' ? p.role : null;
  }

  seen() {
    const t = this.byKey(this.night.seen);
    return t ? { id: t.id, side: this.settings.side[t.role] } : null;
  }

  votes() {
    return [...this.night.votes].map(([a, b]) => [this.idOf(a), this.idOf(b)]).filter(([a, b]) => a && b);
  }

  // Was ein Spieler zum Einsetzen seiner Fähigkeit wissen muss.
  task(p) {
    const duty = this.duty(p);
    if (!duty) return null;
    const task = { duty, can: this.players.filter((t) => this.canPick(p, duty, t)).map((t) => t.id), picked: [] };
    const n = this.night;
    if (duty === 'werewolf') { task.votes = this.votes(); task.victim = this.victim()?.id ?? null; }
    if (duty === 'seer') task.seen = this.seen();
    if (duty === 'doctor') task.picked = [n.guard];
    if (duty === 'cupid') task.picked = this.lovers;
    if (duty === 'witch') {
      task.picked = [n.poison];
      task.victim = this.healUsed ? null : this.victim()?.id ?? null; // ohne Heiltrank erfährt sie das Opfer nicht
      task.heal = n.heal;
      task.healUsed = this.healUsed;
      task.poisonUsed = this.poisonUsed;
    }
    task.picked = task.picked.map((k) => this.idOf(k)).filter(Boolean);
    return task;
  }

  // Alles, was der Erzähler über die laufende Nacht wissen muss.
  report() {
    const n = this.night;
    return {
      votes: this.votes(), victim: this.victim()?.id ?? null, seen: this.seen(),
      guard: this.idOf(n.guard), heal: n.heal, poison: this.idOf(n.poison),
      lovers: this.lovers.map((k) => this.idOf(k)).filter(Boolean), cupidDone: this.loveTold || (this.lovers.length === 2 && this.loversRound < this.round),
      shooter: this.idOf(this.shooter), doomed: this.doomed().map((p) => p.id),
    };
  }

  view(viewer) {
    const boss = viewer.id === this.narratorId;
    // Wer schläft, erfährt nicht, wer wach ist. Sonst verriete die Nacht die Rollen.
    const sees = boss || !!viewer.awake;
    const inLove = this.loveTold && this.lovers.includes(viewer.key);
    return {
      t: 'room', min: MIN_PLAYERS, max: MAX_PLAYERS, ready: this.ready, phase: this.phase, round: this.round, narrator: this.narratorId,
      died: this.died.map((k) => this.idOf(k)).filter(Boolean),
      task: this.task(viewer),
      partner: inLove ? this.idOf(this.lovers.find((k) => k !== viewer.key)) : null,
      ...(boss && { settings: this.settings, dealt: this.dealt, report: this.report() }),
      players: this.players.map((p) => ({
        id: p.id, name: p.name, bot: !!p.bot, online: p.online, mic: p.mic, cam: p.cam,
        alive: p.alive, awake: sees && !!p.awake, role: this.roleFor(viewer, p),
      })),
    };
  }

  broadcast() {
    for (const p of this.online) p.send(JSON.stringify(this.view(p)));
  }
}
