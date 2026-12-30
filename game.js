// Raum- und Rollenverwaltung. Kennt kein Netzwerk: Spieler bekommen nur eine send()-Funktion.

export const MAX_PLAYERS = 11; // mit Erzähler, der Erzähler kann weniger zulassen (settings.seats)
export const MIN_PLAYERS = 7; // mit Erzähler
export const MAX_WATCHERS = 2; // jeder Zuschauer kostet alle Spieler Upload
export const MAX_WOLVES = 4; // gilt auch für Zombies
export const MAX_DRAG = 3; // so viele darf eine eigene Rolle höchstens mitreissen oder nachts wählen
export const CUSTOM = ['custom1', 'custom2']; // vom Erzähler benannt
// Zeichen für eigene Rollen, das erste ist Standard. Gezeichnet sind sie in public/frames.js.
export const ICONS = ['star', 'crown', 'key', 'daggers', 'mug', 'purse', 'dice', 'bell', 'hood', 'snake', 'scythe', 'priest', 'ghost'];
export const SPECIALS = ['seer', 'witch', 'hunter', 'cupid', 'doctor', 'digger', 'escort', 'fool', 'pawn', 'gull', 'dove', 'goethe', 'mayor', 'croc', 'carrier', ...CUSTOM]; // je höchstens einmal verteilt
// In dieser Reihenfolge weckt der Erzähler.
const WAKE_ORDER = ['cupid', 'lovers', 'seer', 'doctor', 'goethe', 'digger', 'escort', ...CUSTOM, 'werewolf', 'zombie', 'witch', 'gull', 'dove'];
export const BIRDS = ['gull', 'dove']; // spielen gleich, jede mit eigenen Treffern
// Zwei Spielmodi: Das Dorf spielt entweder gegen Werwölfe oder gegen Zombies, nie gegen beide.
const PACKS = { zombie: 'zombie', wolf: 'werewolf' };
export const ROLES = ['villager', 'werewolf', 'zombie', ...SPECIALS];
// Die Katze (settings.on.cat) wird niemandem zugeteilt, sie besucht jeden Morgen jemand anderen, siehe unten bei «Katze».
export const DESIGNS = ['maerchen', 'finster', 'raben'];
export const LANGS = ['de', 'en', 'fr', 'it']; // Texte dazu in public/words.js
const SENTENCES = ['burn', 'hang']; // Verbrennen, Hängen
const SIDES = ['good', 'evil', 'neutral'];
const FIXED_SIDES = ['werewolf', 'zombie', 'digger', 'escort', 'pawn', 'doctor', 'fool', 'goethe', 'mayor', 'croc', 'villager']; // Gesinnung nicht wählbar

const JETS = 2; // so viele Ziele hat der Luftschlag des Flugzeugträgers
const MAX_RULES = 600; // Zeichen für die Regeln einer eigenen Rolle

const defaults = () => ({
  mode: 'wolf', // wolf | zombie
  design: 'finster', // Aussehen für alle im Raum
  sentence: 'burn', // Todesurteil, bestimmt nur die Animation
  reveal: true, // nach bestätigtem Sieg sehen alle alle Rollen
  watch: 'all', // Zuschauer sehen alles wie der Erzähler (all) oder so viel wie Schlafende (sleep)
  seats: MAX_PLAYERS - 1, // so viele Spieler haben Platz, ohne Erzähler
  wolves: 2,
  zombies: 2,
  on: { seer: true, witch: true, hunter: true, cupid: true, doctor: false, digger: false, escort: false, fool: false, pawn: false, gull: false, dove: false, goethe: false, mayor: false, croc: false, carrier: false, custom1: false, custom2: false, cat: false },
  // Gesinnung: nur das erfährt die Seherin.
  side: { villager: 'good', werewolf: 'evil', seer: 'good', witch: 'good', hunter: 'good', cupid: 'neutral', doctor: 'good', digger: 'good', escort: 'good', fool: 'good', pawn: 'good', gull: 'evil', dove: 'evil', zombie: 'evil', goethe: 'good', mayor: 'good', croc: 'good', carrier: 'neutral', custom1: 'neutral', custom2: 'neutral' },
  // voted / other: wie viele die Rolle mitreissen darf, wenn sie hingerichtet wird bzw. anders stirbt
  // picks: wie viele sie wählen darf, wenn sie nachts erwacht. Was das bewirkt, entscheidet der Erzähler.
  custom: Object.fromEntries(CUSTOM.map((r) => [r, { name: '', rules: '', icon: ICONS[0], wakes: false, picks: 0, voted: 0, other: 0 }])),
});

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const packSize = (settings) => (settings.mode === 'zombie' ? settings.zombies : settings.wolves);

// Gemischte Rollen für so viele Spieler, oder null, wenn mehr Rollen gewählt sind als Spieler da sind.
export function deck(settings, count) {
  const roles = [...Array(packSize(settings)).fill(PACKS[settings.mode]), ...SPECIALS.filter((r) => settings.on[r])];
  if (roles.length > count) return null;
  while (roles.length < count) roles.push('villager');
  return shuffle(roles);
}

export class Room {
  constructor(code, lang) {
    this.code = code;
    this.lang = LANGS.includes(lang) ? lang : LANGS[0]; // für alle im Raum. Gehört nicht zu den Voreinstellungen.
    this.botsPlay = true; // false: Bots sitzen nur da (für Tests)
    this.players = []; // Reihenfolge = Sitzordnung
    this.nextId = 1;
    this.watchers = []; // schauen nur zu und zählen nirgends mit
    this.watchCode = crypto.randomUUID().replaceAll('-', '').slice(0, 16); // steckt nur im Zuschauer-Link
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

  get places() { return this.settings.seats + 1; } // mit Erzähler

  // Liefert den Spieler oder den Grund, warum er nicht hereinkommt.
  add({ name, token, send = () => {} }) {
    const seat = token ? this.players.findIndex((p) => p.token === token) : -1;
    if (seat < 0 && this.ready) return 'locked';
    if (seat < 0 && this.players.length >= this.places) {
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

  // Zuschauer kommen nur mit dem Link des Erzählers herein, dafür jederzeit.
  watch({ code, token, send = () => {} }) {
    if (code !== this.watchCode) return 'watchlink';
    const old = this.watchers.find((w) => w.token === token); // neu geladen
    if (!old && this.watchers.length >= MAX_WATCHERS) return 'watchfull';
    const watcher = { id: this.nextId++, token, send, watcher: true };
    this.watchers = [...this.watchers.filter((w) => w !== old), watcher];
    return watcher;
  }

  unwatch(id) { this.watchers = this.watchers.filter((w) => w.id !== id); }

  // Bots füllen freie Plätze und spielen ihre Rolle selbst, siehe unten bei «Bots».
  fillBots() {
    for (let n = 1; this.players.length < this.places; n++) {
      const name = `Bot ${n}`;
      if (!this.players.some((p) => p.name === name)) this.add({ name }).bot = true;
    }
  }

  remove(id) {
    if (this.catGift !== null && this.get(id)?.key === this.catGift) this.catLeave(); // ohne Entscheid geht sie mit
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
    this.loveTold = false;
    this.healUsed = this.poisonUsed = false;
    this.lastGuard = null;
    this.drags = []; // Ausgeschiedene, die noch jemanden mitreissen dürfen: { key, left }, beim Flugzeugträger dazu aims, die gewählten Ziele
    this.dragged = new Set(); // wer das schon durfte
    this.dragLog = []; // heute mitgerissen: { from, to, also }
    this.strike = null; // heutiger Luftschlag: { from, to: [], also: [] }
    this.vote = null; // Abstimmung des Tages: { stage: open | count | shown | done, round, among, votes, last, choice, out, also }
    this.step = -1; // zuletzt geweckte Stelle in WAKE_ORDER
    this.current = null; // Rolle, die gerade über ihren Knopf wach ist
    this.died = []; // in der letzten Nacht gestorben
    this.fates = new Map(); // wer am Morgen wodurch gerettet wurde: healed | guarded, sieht nur, wer davon weiss
    this.size = 0; // so viele Spieler waren beim Start dabei
    this.won = null; // bestätigter Sieger: village | wolves | zombies | lovers | fool | gull | dove | none
    this.hits = { gull: new Set(), dove: new Set() }; // von Möwe und Taube getroffen, bleibt bis zum Ende der Partie
    this.birdsPassed = new Set(); // trotz Sieg von Möwe oder Taube weitergespielt
    this.infected = new Set(); // angesteckt: wird zum Zombie, statt auszuscheiden
    this.former = new Map(); // was die Zombies vorher waren
    this.risen = []; // heute vor aller Augen zum Zombie geworden
    this.dug = new Set(); // vom Buddler ausgegraben, deren Rolle kennt er
    this.foolPassed = false; // trotz Sieg des Narren weitergespielt
    this.mayorKey = null; // Bürgermeister, der seine Rolle öffentlich gemacht hat
    this.turned = null; // Krokodil, das zum Werwolf geworden ist
    this.catKey = null; // bei wem die Katze gerade sitzt
    this.catGone = null; // mit wem sie ausgeschieden ist: { key, round }
    this.catGift = null; // Hingerichtete Person, die noch entscheidet, wer die Katze bekommt
    this.catGiven = null; // heute übergeben: { from, to }
    this.catHeld = null; // mit der Katze hingerichtet, die eigene Fähigkeit wirkt darum nicht
    this.cast = null; // Rollen beim Start, für die Rollenübersicht
    this.botDone = new Set(); // was Bots seit dem letzten Einnachten schon entschieden haben
    this.passed = null; // Stand, bei dem der Erzähler trotz Sieg weiterspielen wollte
    for (const p of this.players) { p.role = null; p.alive = true; p.awake = null; }
  }

  emptyNight() { return { votes: new Map(), seen: null, guard: null, heal: null, poison: null, drops: { gull: null, dove: null }, spell: null, visit: null, dug: null, infects: new Map(), marks: new Map() }; }

  act(id, msg) {
    if (this.won && msg.do !== 'end') return false;
    if (msg.do === 'pick') return this.pick(this.get(id), this.get(msg.id));
    if (msg.do === 'heal') return this.heal(this.get(id), this.get(msg.id));
    if (msg.do === 'public') return this.goPublic(this.get(id));
    if (msg.do === 'launch') return this.launch(this.get(id));
    if (msg.do === 'done') return this.endDrag(this.get(id));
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
        else if (this.players.length < this.places) this.fillBots();
        else return false;
        return true;
      case 'kick': // Zu wenige übrig: remove() öffnet den Raum wieder.
        if (inGame || !this.ready || !target || target.id === id) return false;
        this.remove(target.id);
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
        this.size = this.village.length;
        this.cast = this.dealtRoles();
        this.phase = 'day'; // die erste Nacht läutet der Erzähler selbst ein
        return true;
      case 'phase':
        if (!inGame) return false;
        if (this.phase === 'night') { this.finishBots(); this.dawn(); }
        else if (this.canDusk) this.dusk();
        else return false;
        return true;
      case 'vote': // Abstimmung eröffnen, an jedem Tag nach einer Nacht genau einmal
        if (this.phase !== 'day' || this.round === 0 || this.vote || this.pending) return false;
        this.openVote(1, null);
        return true;
      case 'count': // auszählen, oder doch noch weiter abstimmen lassen
        if (!['open', 'count'].includes(this.vote?.stage)) return false;
        if (this.vote.stage === 'open') this.finishBots();
        this.vote.stage = this.vote.stage === 'open' ? 'count' : 'open';
        this.vote.choice = null;
        return true;
      case 'reveal': return this.vote?.stage === 'count' && this.reveal();
      case 'execute': return this.vote?.stage === 'shown' && !this.vote.verdict.tie && this.execute();
      case 'runoff': // Die Stimmen der ersten Runde sind damit bei allen weg.
        if (this.vote?.stage !== 'shown' || !this.vote.verdict.tie) return false;
        this.openVote(2, this.vote.verdict.tie);
        return true;
      case 'results': // Stimmen auf den Kacheln für alle aus- oder wieder einblenden
        if (this.vote?.stage !== 'done' || !this.vote.last.size) return false;
        this.vote.hidden = !this.vote.hidden;
        return true;
      case 'win': { // Sieg bestätigen, erst jetzt sehen ihn alle
        const who = this.winner();
        if (!who) return false;
        this.won = who;
        return true;
      }
      case 'goon': {
        const who = this.winner();
        if (!who) return false;
        if (who === 'fool') this.foolPassed = true; else if (BIRDS.includes(who)) this.birdsPassed.add(who); else this.passed = this.living();
        return true;
      }
      case 'wake': // eine Rolle oder das Liebespaar (weckt nur diese), eine einzelne Person oder niemand
        if (this.phase !== 'night') return false;
        if (target) {
          if (target.id === id || !target.alive || this.isCat(target)) return false;
          target.awake = target.awake ? null : 'role';
        } else if (msg.role == null) {
          this.finishBots();
          this.current = null;
          this.wake(() => false);
        } else {
          if (msg.role !== this.nextStep()) return false;
          this.finishBots();
          if (msg.role !== this.nextStep()) return true; // der Bot-Amor hat eben erst gewählt, zuerst kommt das Liebespaar
          this.step = WAKE_ORDER.indexOf(msg.role);
          this.current = msg.role;
          if (msg.role === 'lovers') {
            this.loveTold = true;
            this.wake((p) => this.lovers.includes(p.key), 'love');
          } else this.wake((p) => p.role === msg.role, 'role');
        }
        return true;
      case 'alive':
        if (!inGame || !target || target.id === id) return false;
        if (target.alive) this.kill(target);
        else {
          target.alive = true;
          this.dug.delete(target.key);
          if (this.catGone?.key === target.key) { this.catKey = target.key; this.catGone = null; }
          if (this.catGift === target.key) this.catGift = null; // sie bleibt bei der Person
          if (this.catHeld === target.key) this.catHeld = null;
          this.drags = this.drags.filter((x) => x.key !== target.key);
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

  configure({ mode, wolves, zombies, role, on, side, name, rules, icon, wakes, picks, voted, other, design, sentence, reveal, watch, seats, preset, lang }) {
    const s = this.settings;
    if (lang !== undefined) {
      if (!LANGS.includes(lang)) return false;
      this.lang = lang;
      return true;
    }
    if (preset !== undefined) return this.load(preset);
    if (seats !== undefined) { // nur bei offenem Raum, Bots machen Platz, Leute nicht
      if (this.ready || !Number.isInteger(seats) || seats < Math.max(MIN_PLAYERS - 1, this.people) || seats >= MAX_PLAYERS) return false;
      s.seats = seats;
      while (this.players.length > this.places) this.players.splice(this.players.findLastIndex((p) => p.bot), 1);
      return true;
    }
    if (design !== undefined) {
      if (!DESIGNS.includes(design)) return false;
      s.design = design;
      return true;
    }
    if (sentence !== undefined) {
      if (!SENTENCES.includes(sentence)) return false;
      s.sentence = sentence;
      return true;
    }
    if (watch !== undefined) {
      if (!['sleep', 'all'].includes(watch)) return false;
      s.watch = watch;
      return true;
    }
    if (reveal !== undefined) {
      if (typeof reveal !== 'boolean') return false;
      s.reveal = reveal;
      return true;
    }
    const own = CUSTOM.includes(role) ? s.custom[role] : null;
    if (name !== undefined) {
      if (!own || typeof name !== 'string') return false;
      own.name = name.replace(/\s+/g, ' ').trim().slice(0, 16);
      if (own.name || !s.on[role]) return true;
      on = false; // ohne Namen keine Rolle
    }
    if (rules !== undefined) {
      if (!own || typeof rules !== 'string') return false;
      own.rules = rules.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_RULES);
      return true;
    }
    if (icon !== undefined) {
      if (!own || !ICONS.includes(icon)) return false;
      own.icon = icon;
      return true;
    }
    if (wakes !== undefined) {
      if (!own || typeof wakes !== 'boolean') return false;
      own.wakes = wakes;
      return true;
    }
    for (const [key, n] of Object.entries({ picks, voted, other })) {
      if (n === undefined) continue;
      if (!own || !Number.isInteger(n) || n < 0 || n > MAX_DRAG) return false;
      own[key] = n;
      return true;
    }
    if (side !== undefined) {
      if (!ROLES.includes(role) || FIXED_SIDES.includes(role) || !SIDES.includes(side)) return false;
      s.side[role] = side;
      return true;
    }
    if (mode !== undefined) {
      if (!Object.hasOwn(PACKS, mode)) return false;
      s.mode = mode;
    } else if (wolves !== undefined || zombies !== undefined) {
      const n = wolves ?? zombies;
      if (!Number.isInteger(n) || n < 1 || n > MAX_WOLVES) return false;
      s[wolves !== undefined ? 'wolves' : 'zombies'] = n;
    } else {
      if (role === 'cat' && typeof on === 'boolean') { s.on.cat = on; return true; } // ändert nichts an der Verteilung
      if (!SPECIALS.includes(role) || typeof on !== 'boolean' || (on && own && !own.name)) return false;
      s.on[role] = on;
    }
    // Andere Auswahl: Die bisherige Verteilung passt nicht mehr.
    this.undeal();
    return true;
  }

  get people() { return this.players.filter((p) => !p.bot).length - 1; } // Menschen ohne Erzähler

  undeal() {
    this.dealt = false;
    for (const p of this.players) p.role = null;
  }

  // Gesicherte Voreinstellung laden, null = Standard. Sie kommt aus dem Browser des Erzählers,
  // darum läuft jeder Wert durch dieselbe Prüfung wie eine Änderung von Hand. Ungültiges bleibt auf Standard.
  load(from) {
    if (typeof from !== 'object' || Array.isArray(from)) return false;
    const { seats } = this.settings;
    this.settings = defaults();
    if (this.ready) this.settings.seats = seats;
    this.undeal();
    if (!from) return true;
    if (Number.isInteger(from.seats)) this.configure({ seats: Math.max(from.seats, this.people) });
    // Gesichertes aus der Zeit vor den Spielmodi war immer gegen Werwölfe gedacht.
    const { design, sentence, reveal, watch, wolves, zombies, mode = 'wolf' } = from;
    for (const one of [{ design }, { sentence }, { reveal }, { watch }, { mode }, { wolves }, { zombies }]) this.configure(one);
    for (const role of CUSTOM) for (const key of ['name', 'rules', 'icon', 'wakes', 'picks', 'voted', 'other']) this.configure({ role, [key]: from.custom?.[role]?.[key] });
    for (const role of SPECIALS) {
      this.configure({ role, side: from.side?.[role] });
      this.configure({ role, on: from.on?.[role] });
    }
    this.configure({ role: 'cat', on: from.on?.cat });
    return true;
  }

  // Rolle von Hand ändern. Ist eine Sonderrolle schon vergeben, tauschen die beiden.
  assign(target, role) {
    const { pack } = this;
    if (!ROLES.includes(role) || target.role === role || (Object.values(PACKS).includes(role) && role !== pack) || (CUSTOM.includes(role) && !this.settings.custom[role].name)) return false;
    const holder = SPECIALS.includes(role) && this.village.find((p) => p.role === role);
    if (holder) holder.role = target.role;
    else {
      const count = this.village.filter((p) => p.role === pack).length + (role === pack) - (target.role === pack);
      if (count < 1 || count > MAX_WOLVES) return false;
    }
    target.role = role;
    return true;
  }

  wake(test, how) {
    for (const p of this.players) p.awake = p.id !== this.narratorId && p.alive && !!p.role && test(p) && !(how === 'role' && this.isCat(p)) ? how : null;
  }

  // Die Gegner des Dorfs in diesem Spielmodus
  get pack() { return PACKS[this.settings.mode]; }

  // ---------- Reihenfolge der Nacht ----------

  // Rollen, die heute Nacht einen Knopf haben. Wer nicht im Spiel oder ausgeschieden ist, fällt weg.
  steps() {
    const lives = (role) => this.village.some((p) => p.alive && p.role === role);
    return WAKE_ORDER.filter((role) => {
      if (role === 'cupid') return this.round === 1 && lives(role);
      if (role === 'lovers') return this.current === role || (!this.loveTold && ((this.round === 1 && lives('cupid')) || this.pairReady));
      if (CUSTOM.includes(role)) return this.settings.custom[role].wakes && lives(role);
      if (BIRDS.includes(role)) return lives(role) && (this.current === role || this.unhit(role).length > 0);
      if (role === 'zombie') return lives(role) && (this.current === role || this.village.some((p) => this.healthy(p)));
      if (role === 'digger') return lives(role) && (this.current === role || this.village.some((p) => this.buried(p)));
      return lives(role);
    });
  }

  // Lebende, die Möwe oder Taube noch nicht getroffen hat
  unhit(bird) { return this.village.filter((p) => p.alive && p.role !== bird && !this.hits[bird].has(p.key)); }

  // Lebende, die ein Zombie noch anstecken kann, und Tote, die der Buddler noch ausgraben kann
  healthy(p) { return p.alive && p.role !== 'zombie' && !this.infected.has(p.key); }
  buried(p) { return !p.alive && !!p.role && !this.dug.has(p.key); }

  get pairReady() { return this.lovers.length === 2 && this.lovers.some((k) => this.byKey(k)?.alive); }

  nextStep() {
    if (this.phase !== 'night') return null;
    return this.steps().find((role) => WAKE_ORDER.indexOf(role) > this.step && (role !== 'lovers' || this.pairReady)) ?? null;
  }

  // Jemand Ausgeschiedenes muss noch etwas entscheiden, so lange geht es nicht weiter.
  get pending() { return this.drags.length > 0 || this.catGift !== null; }

  // Vor jeder Nacht ausser der ersten wird abgestimmt.
  get canDusk() { return this.phase === 'day' && !this.pending && (this.round === 0 || this.vote?.stage === 'done'); }

  // ---------- Abstimmung ----------

  openVote(round, among) {
    this.vote = { stage: 'open', round, among, votes: new Map(), last: null, choice: null, out: null, also: [], hidden: false };
  }

  get candidates() {
    return this.village.filter((p) => p.alive && (!this.vote.among || this.vote.among.includes(p.key)));
  }

  ballots(map) { return [...map].filter(([a, b]) => this.byKey(a)?.alive && this.byKey(b)?.alive); }

  // Der Bürgermeister zählt doppelt, sobald seine Rolle öffentlich ist. Von der Auszählung bis zum Todesurteil geht das nicht.
  canGoPublic(p) { return !this.won && p?.role === 'mayor' && p.alive && !this.isCat(p) && this.mayorKey === null && this.phase === 'day' && !['count', 'shown'].includes(this.vote?.stage); }

  goPublic(p) {
    if (!this.canGoPublic(p)) return false;
    this.mayorKey = p.key;
    return true;
  }

  // Alle mit der höchsten Stimmenzahl
  leaders() {
    const count = new Map();
    for (const [from, to] of this.ballots(this.vote.votes)) count.set(to, (count.get(to) ?? 0) + (from === this.mayorKey ? 2 : 1));
    const top = Math.max(...count.values());
    return [...count].filter(([, n]) => n === top).map(([key]) => key);
  }

  // Wen der Erzähler selbst bestimmen muss: ohne Stimmen alle, nach der Stichwahl die Gleichstehenden.
  open() {
    if (this.vote?.stage !== 'count') return [];
    const top = this.leaders();
    if (!top.length) return this.candidates.map((p) => p.key);
    return top.length > 1 && this.vote.round === 2 && !this.scapegoat() ? top : [];
  }

  // Bleibt es auch in der Stichwahl beim Gleichstand, stirbt das Bauernopfer, selbst wenn es nicht zur Wahl stand.
  scapegoat() {
    if (this.vote?.stage !== 'count' || this.vote.round !== 2 || this.leaders().length < 2) return null;
    return this.village.find((p) => p.role === 'pawn' && p.alive) ?? null; // auch die Katze schützt es nicht
  }

  // Erst jetzt sehen alle die Stimmen. Stichwahl oder Todesurteil löst der Erzähler danach selbst aus.
  reveal() {
    const v = this.vote, top = this.leaders(), open = this.open(), goat = this.scapegoat();
    const tie = top.length > 1 && v.round === 1 ? top : null;
    if (open.length && !open.includes(v.choice)) return false;
    v.last = v.votes;
    v.lastDouble = this.mayorKey;
    v.stage = 'shown';
    v.verdict = tie ? { tie } : { key: goat ? goat.key : open.length ? v.choice : top[0], goat: !!goat };
    return true;
  }

  execute() {
    const v = this.vote;
    v.stage = 'done';
    v.out = v.verdict.key;
    v.goat = v.verdict.goat;
    v.also = this.killAndList(this.byKey(v.out), 'voted');
    return true;
  }

  dusk() {
    this.phase = 'night';
    this.round++;
    this.night = this.emptyNight();
    this.died = [];
    this.fates.clear();
    this.botDone.clear();
    this.dragLog = [];
    this.strike = null;
    this.risen = [];
    this.catGiven = null;
    this.vote = null;
    this.step = -1;
    this.current = null;
    this.wake(() => false);
  }

  dawn() {
    const before = this.village.filter((p) => p.alive);
    const { poison, guard } = this.night, healed = this.healed();
    const direct = this.doomed(), croc = this.bitten();
    const prey = this.prey(), dead = this.byKey(poison), caught = this.catching();
    this.fates.clear();
    // Wodurch jemand gestorben ist, erfährt niemand, auch der Erzähler nicht.
    for (const p of prey) if (p !== dead && (p === healed || guard === p.key)) this.fates.set(p.key, p === healed ? 'healed' : 'guarded');
    for (const p of caught) if (p !== croc) this.infected.add(p.key);
    if (croc) { // Ein zufälliger Werwolf oder Zombie stirbt, das Krokodil nimmt seinen Platz ein.
      const free = before.filter((p) => p.role === this.pack && !direct.includes(p));
      croc.role = this.pack;
      this.turned = croc.key;
      if (free.length) direct.push(shuffle(free)[0]);
    }
    if (healed) this.healUsed = true;
    if (poison !== null) this.poisonUsed = true;
    this.lastGuard = guard;
    if (this.lovers.length < 2) this.lovers = [];
    this.phase = 'day';
    this.current = null;
    this.wake(() => false);
    // Wer nachts zum Zombie wird, bleibt geheim. Niemand stirbt in derselben Nacht noch ein zweites Mal.
    this.risen = [];
    direct.forEach((p) => { if (!this.risen.includes(p.key)) this.kill(p); });
    this.risen = [];
    this.died = before.filter((p) => !p.alive).map((p) => p.key);
    this.moveCat();
  }

  // ---------- Katze ----------

  // Wer die Katze hat, kann bis zum nächsten Morgen nichts tun. Die eigene Rolle ruht so lange.
  isCat(p) { return this.catKey !== null && p?.key === this.catKey; }

  // Jeden Morgen zieht sie weiter, nie zweimal nacheinander zur selben Person. Scheidet ihre Person aus, geht sie mit.
  // Nur wer hingerichtet wird, darf sie vorher noch jemandem übergeben.
  moveCat() {
    if (!this.settings.on.cat || this.catGone) return;
    const others = this.village.filter((p) => p.alive && !this.isCat(p));
    if (others.length) this.catKey = shuffle(others)[0].key;
  }

  // Die Katze verlässt das Spiel mit der Person, bei der sie sitzt.
  catLeave() {
    this.catGone = { key: this.catKey, round: this.round };
    this.catKey = this.catGift = null;
  }

  // Ausscheiden: Das Liebespaar geht gemeinsam, Jäger und eigene Rollen dürfen noch jemanden mitreissen.
  // how: 'voted' = hingerichtet, 'other' = alles andere
  kill(p, how = 'other') {
    if (!p?.alive) return;
    if (this.infected.has(p.key)) { this.rise(p, how); return; }
    p.alive = false;
    p.awake = null;
    const cat = this.isCat(p), left = cat ? 0 : p.role === 'hunter' ? 1 : p.role === 'carrier' ? JETS : this.settings.custom[p.role]?.[how] ?? 0;
    if (cat && how === 'voted') this.catGift = this.catHeld = p.key; // sitzt noch bei der Person, bis die entschieden hat
    else if (cat) this.catLeave();
    if (left && !this.dragged.has(p.key)) this.drags.push({ key: p.key, left, ...(p.role === 'carrier' && { aims: [] }) });
    if (this.lovers.length === 2 && this.lovers.includes(p.key)) {
      this.kill(this.byKey(this.lovers.find((k) => k !== p.key)));
    }
    if (this.catGift !== null && !this.village.some((x) => x.alive)) this.catLeave(); // niemand mehr da
  }

  // Wer angesteckt ist, scheidet nicht aus, sondern spielt als Zombie weiter. Die alte Fähigkeit wirkt dabei nicht,
  // und eine verliebte Person stirbt nicht mit. Ein Zombie, der stirbt, ist endgültig tot.
  rise(p, how) {
    if (how === 'voted' && p.role === 'fool' && !this.isCat(p)) this.vote.fool = true; // hingerichtet ist er trotzdem
    this.infected.delete(p.key);
    this.former.set(p.key, p.role);
    this.risen.push(p.key);
    p.role = 'zombie';
    p.awake = null;
  }

  // Scheidet aus und liefert, wer dadurch ebenfalls ausgeschieden ist.
  killAndList(p, how) {
    const before = this.village.filter((x) => x.alive);
    this.kill(p, how);
    return before.filter((x) => !x.alive && x !== p).map((x) => x.key);
  }

  // Eigene Rollen dürfen früher aufhören, die Katze darf man mitnehmen. Der Erzähler darf beides beenden.
  endDrag(p) {
    if (!p || this.phase !== 'day' || !this.pending) return false;
    if (this.catGift === p.key || (p.id === this.narratorId && !this.drags.length)) {
      this.catLeave();
      return true;
    }
    if (p.id === this.narratorId) {
      this.drags = [];
      return true;
    }
    if (p.role === 'hunter' || !this.drags.some((x) => x.key === p.key)) return false;
    this.drags = this.drags.filter((x) => x.key !== p.key);
    return true;
  }

  // ---------- Luftschlag ----------

  // Ziele, die noch leben, und wie viele es sein müssen
  aimsOf(p) { return this.drags.find((x) => x.key === p.key)?.aims?.filter((k) => this.byKey(k)?.alive) ?? []; }
  get targets() { return Math.min(JETS, this.village.filter((p) => p.alive).length); }

  // Beide Ziele sterben gleichzeitig, sobald der Flugzeugträger den Angriff auslöst.
  launch(p) {
    if (this.duty(p) !== 'strike') return false;
    const to = this.aimsOf(p), before = this.village.filter((x) => x.alive);
    if (!to.length || to.length < this.targets) return false;
    this.dragged.add(p.key);
    this.drags = this.drags.filter((x) => x.key !== p.key);
    for (const key of to) this.kill(this.byKey(key));
    this.strike = { from: p.key, to, also: before.filter((x) => !x.alive && !to.includes(x.key)).map((x) => x.key) };
    return true;
  }

  // ---------- Sieg ----------

  living() { return this.village.filter((p) => p.alive).map((p) => p.key + (p.role === 'zombie' ? 'z' : '')).join(); }

  // Eigene Rollen zählen nach ihrer Gesinnung, bei allen anderen sind nur Werwölfe und Zombies böse.
  evil(p) { return p.role === this.pack || (CUSTOM.includes(p.role) && this.settings.side[p.role] === 'evil'); }

  // Wer nach heutigem Stand gewonnen hat. Geprüft wird tagsüber, sobald jemand fehlt und niemand mehr mitreissen darf.
  winner() {
    if (this.won || this.phase !== 'day' || this.pending) return null;
    // Der Narr gewinnt allein, wenn er nach der ersten Abstimmung hingerichtet wird.
    const out = this.round === 1 && this.vote?.stage === 'done' && this.byKey(this.vote.out);
    if (out && !this.foolPassed && (this.vote.fool || (out.role === 'fool' && this.catHeld !== out.key && !out.alive))) return 'fool';
    const alive = this.village.filter((p) => p.alive);
    // Möwe und Taube gewinnen allein, sobald alle anderen Lebenden getroffen sind.
    const bird = BIRDS.find((b) => !this.birdsPassed.has(b) && alive.length > 1 && alive.some((p) => p.role === b) && !this.unhit(b).length);
    if (bird) return bird;
    if ((alive.length >= this.size && !this.former.size) || this.passed === this.living()) return null;
    if (!alive.length) return 'none';
    const count = alive.filter((p) => this.evil(p)).length;
    if (alive.length === 2 && count === 1 && this.lovers.length === 2 && alive.every((p) => this.lovers.includes(p.key))) return 'lovers';
    if (!count) return 'village';
    if (count * 2 < alive.length) return null;
    return this.pack === 'zombie' ? 'zombies' : 'wolves';
  }

  // Verbrauchsgegenstände einer Rolle: noch da oder schon weg.
  itemsOf(p) {
    if (p.role === 'witch') return { heal: !this.healUsed, poison: !this.poisonUsed };
    const armed = !this.dragged.has(p.key) && (p.alive || this.drags.some((x) => x.key === p.key));
    if (p.role === 'hunter') return { shot: armed };
    if (p.role === 'carrier') return { jet1: armed, jet2: armed };
    if (p.role === 'cupid') return { arrow: !this.loveTold && (this.round === 0 || (this.round === 1 && this.phase === 'night')) };
    return null;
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

  // Wer auswärts schläft und bei wem
  get visit() {
    const host = this.byKey(this.night.visit), guest = this.village.find((p) => p.alive && p.role === 'escort');
    return host?.alive && guest ? { host, guest } : {};
  }

  // Wer sich diese Nacht ansteckt, wenn die Hexe nicht heilt. Auswärts erwischen die Zombies die Prostituierte nicht,
  // sie und ihr Gastgeber stecken aber einander an. Der Arzt schützt vor beidem.
  spread() {
    const { infects, guard } = this.night, { host, guest } = this.visit, out = new Set();
    const open = (p) => p && this.healthy(p) && p.key !== guard;
    for (const [from, to] of infects) if (this.byKey(from)?.alive && open(this.byKey(to)) && to !== guest?.key) out.add(this.byKey(to));
    if (!guest || this.pack !== 'zombie') return [...out];
    const ill = (p) => !this.healthy(p) || out.has(p), sick = [ill(host), ill(guest)];
    if (sick[0] && open(guest)) out.add(guest);
    if (sick[1] && open(host)) out.add(host);
    return [...out];
  }
  catching() { return this.spread().filter((p) => p !== this.healed()); }

  // Wen der Heiltrank diese Nacht rettet, immer nur eine Person
  healed() { return this.prey().find((p) => p.key === this.night.heal) ?? null; }

  // Wen die Hexe retten kann: das Opfer der Werwölfe oder alle, auf die es die Zombies abgesehen haben
  prey() {
    if (this.pack !== 'zombie') return [this.victim()].filter(Boolean);
    const aimed = [...this.night.infects].filter(([from]) => this.byKey(from)?.alive).map(([, to]) => this.byKey(to));
    return [...new Set([...aimed, ...this.spread()])].filter((p) => p?.alive);
  }

  // Wie weit die Zähne zu sind: 20 bei jedem Gewählten, 50 beim Opfer, sobald das Rudel fertig ist.
  bites() {
    const cast = [...this.night.votes].filter(([a, b]) => this.byKey(a)?.alive && this.byKey(b)?.alive);
    const done = this.step > WAKE_ORDER.indexOf('werewolf') || this.village.every((p) => p.role !== 'werewolf' || !p.alive || !p.online || this.isCat(p) || cast.some(([a]) => a === p.key));
    const v = this.victim();
    return new Map(done && v ? [[v.key, 50]] : cast.map(([, key]) => [key, 20]));
  }

  // Zähne, Tränke und Schild auf einer Kachel. Nachts sehen sie nur, wer davon weiss, am Morgen nur, wer alles sieht.
  // Die anderen erfahren bloss, wer gestorben ist, nie wodurch.
  signs(viewer, p) {
    const all = this.omniscient(viewer), n = this.night;
    if (this.phase === 'day') {
      const fate = this.fates.get(p.key);
      return fate && (all || (viewer.role === 'witch' && fate === 'healed')) ? { fate } : {};
    }
    if (this.phase !== 'night') return {};
    const wolf = this.duty(viewer) === 'werewolf', witch = this.duty(viewer) === 'witch';
    const signs = {}, bite = this.bites().get(p.key), healed = this.healed() === p;
    if (bite && (all || wolf || (witch && this.victim() === p)) && (wolf || !healed)) signs.bite = witch ? 50 : bite;
    if (all || witch) {
      if (n.poison === p.key) signs.aura = 'poison';
      else if (healed) signs.aura = 'heal';
    }
    if (n.guard === p.key && (all || viewer.role === 'doctor')) signs.ward = true;
    return signs;
  }

  // Das Krokodil, wenn die Werwölfe es heute Nacht fressen oder die Zombies es anstecken
  bitten() {
    if (this.pack === 'zombie') return this.catching().find((p) => p.role === 'croc' && !this.isCat(p)) ?? null;
    const v = this.victim();
    return v?.role === 'croc' && !this.isCat(v) && this.healed() !== v && this.night.guard !== v.key ? v : null;
  }

  // Wer nach heutigem Stand am Morgen tot ist, ohne Folgen durch Liebe oder Jäger.
  // Schläft die Prostituierte auswärts, treffen sie weder Biss noch Gift. Bei einem Werwolf stirbt sie dafür.
  doomed() {
    const { guard, poison } = this.night, { host, guest } = this.visit;
    const v = this.victim();
    const list = v && v !== guest && this.healed() !== v && guard !== v.key && (v.role !== 'croc' || this.isCat(v)) ? [v] : [];
    const p = this.byKey(poison);
    if (p?.alive && p !== guest && !list.includes(p)) list.push(p);
    if (guest && host.role === 'werewolf') list.push(guest);
    return list;
  }

  // Welche Fähigkeit dieser Spieler gerade einsetzen darf.
  duty(p) {
    if (!p || this.won) return null;
    if (this.catGift === p.key) return 'cat';
    if (this.isCat(p)) return null;
    if (p.id === this.narratorId) return this.open().length ? 'banish' : null;
    if (this.phase === 'day') {
      const mine = this.drags.find((x) => x.key === p.key);
      if (mine) return mine.aims ? 'strike' : 'drag';
      return p.alive && this.vote?.stage === 'open' ? 'vote' : null;
    }
    if (this.phase !== 'night' || !p.alive || p.awake !== 'role') return null;
    if (p.role === 'cupid') return this.round === 1 && !this.loveTold ? 'cupid' : null;
    if (CUSTOM.includes(p.role)) return this.picksOf(p) ? 'custom' : null;
    return ['werewolf', 'seer', 'witch', 'doctor', 'digger', 'escort', 'zombie', 'goethe', ...BIRDS].includes(p.role) ? p.role : null;
  }

  // Eigene Rollen: wie viele sie nachts wählen darf und wen sie gewählt hat
  picksOf(p) { const own = this.settings.custom[p.role]; return own?.wakes ? own.picks : 0; }
  marksOf(p) { return this.night.marks.get(p.key) ?? []; }

  canPick(p, duty, t) {
    if (!t || t.id === this.narratorId) return false;
    if (duty === 'digger') return this.night.dug === null && this.buried(t);
    if (!t.alive) return false;
    switch (duty) {
      case 'werewolf': return t.role !== 'werewolf';
      case 'seer': return t !== p && this.night.seen === null;
      case 'witch': return t !== p && !this.poisonUsed;
      case 'doctor': return t.key !== this.lastGuard;
      case 'cupid': return this.lovers.includes(t.key) || this.lovers.length < 2;
      case 'goethe': case 'escort': return t !== p;
      case 'zombie': return this.healthy(t) && ![...this.night.infects].some(([z, key]) => key === t.key && z !== p.key);
      case 'custom': return t !== p && (this.picksOf(p) === 1 || this.marksOf(p).includes(t.key) || this.marksOf(p).length < this.picksOf(p));
      case 'gull': case 'dove': return t !== p && this.night.drops[duty] === null && !this.hits[duty].has(t.key);
      case 'drag': case 'cat': return true;
      case 'strike': return this.aimsOf(p).includes(t.key) || this.aimsOf(p).length < this.targets;
      case 'vote': return t !== p && this.candidates.includes(t);
      case 'banish': return this.open().includes(t.key);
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
        n.heal = null; // die Hexe entscheidet für ein neues Opfer neu
        break;
      case 'seer': n.seen = t.key; break;
      case 'goethe': n.spell = n.spell === t.key ? null : t.key; break;
      case 'custom': {
        const mine = this.marksOf(p), rest = mine.filter((k) => k !== t.key);
        n.marks.set(p.key, rest.length < mine.length ? rest : this.picksOf(p) === 1 ? [t.key] : [...mine, t.key]);
        break;
      }
      case 'gull': case 'dove': n.drops[duty] = t.key; this.hits[duty].add(t.key); break; // gilt sofort
      case 'zombie':
        if (n.infects.get(p.key) === t.key) n.infects.delete(p.key); else n.infects.set(p.key, t.key);
        n.heal = null;
        break;
      case 'digger': n.dug = t.key; this.dug.add(t.key); break;
      case 'escort': n.visit = n.visit === t.key ? null : t.key; break;
      case 'witch': n.poison = n.poison === t.key ? null : t.key; break;
      case 'doctor': n.guard = n.guard === t.key ? null : t.key; break;
      case 'cupid':
        this.lovers = this.lovers.includes(t.key) ? this.lovers.filter((k) => k !== t.key) : [...this.lovers, t.key];
        break;
      case 'vote':
        if (this.vote.votes.get(p.key) === t.key) this.vote.votes.delete(p.key); else this.vote.votes.set(p.key, t.key);
        break;
      case 'banish': this.vote.choice = t.key; break;
      case 'cat':
        this.catKey = t.key;
        this.catGift = null;
        this.catGiven = { from: p.key, to: t.key };
        break;
      case 'strike': {
        const aims = this.aimsOf(p);
        this.drags.find((x) => x.key === p.key).aims = aims.includes(t.key) ? aims.filter((k) => k !== t.key) : [...aims, t.key];
        break;
      }
      case 'drag': {
        this.dragged.add(p.key);
        const mine = this.drags.find((x) => x.key === p.key);
        if (--mine.left === 0) this.drags = this.drags.filter((x) => x !== mine);
        this.dragLog.push({ from: p.key, to: t.key, also: this.killAndList(t) });
        break;
      }
    }
    return true;
  }

  // Sind mehrere angesteckt, wählt die Hexe eine Person. Nochmals dieselbe hebt es auf.
  heal(p, t) {
    const prey = this.prey();
    if (this.duty(p) !== 'witch' || this.healUsed) return false;
    t ??= prey.length === 1 ? prey[0] : null;
    if (!prey.includes(t)) return false;
    this.night.heal = this.night.heal === t.key ? null : t.key;
    return true;
  }

  // ---------- Bots ----------

  // Bots, die gerade noch etwas entscheiden müssen. Wann sie ziehen, bestimmt der Server.
  busyBots() { return this.botsPlay ? this.players.filter((p) => p.bot && this.botMustAct(p)) : []; }

  botMustAct(p) {
    const n = this.night, duty = this.duty(p);
    if (!duty || (duty !== 'witch' && !this.botTargets(p, duty).length)) return false;
    switch (duty) {
      case 'werewolf': { // Bots warten auf die Menschen im Rudel und schliessen sich ihnen an.
        const wish = this.packWish();
        return wish ? (wish.length ? !wish.includes(n.votes.get(p.key)) : n.votes.has(p.key)) : !n.votes.has(p.key);
      }
      case 'witch': case 'custom': case 'escort': return !this.botDone.has(p.key);
      case 'drag': case 'cat': case 'strike': return true;
      case 'vote': return !this.vote.votes.has(p.key);
      case 'seer': return n.seen === null;
      case 'doctor': return n.guard === null;
      case 'goethe': return n.spell === null;
      case 'gull': case 'dove': return n.drops[duty] === null;
      case 'zombie': return !n.infects.has(p.key);
      case 'digger': return n.dug === null;
      case 'cupid': return this.lovers.length < 2;
    }
    return false;
  }

  // Wen die wachen Menschen im Rudel wollen, oder null, wenn nur Bots wach sind
  packWish() {
    const people = this.village.filter((p) => !p.bot && p.online && this.duty(p) === 'werewolf');
    return people.length ? people.map((p) => this.night.votes.get(p.key)).filter((key) => this.byKey(key)?.alive) : null;
  }

  // Wen ein Bot wählen könnte. Rudel und Liebespaar verschonen einander, solange es andere gibt.
  botTargets(p, duty) {
    const all = this.village.filter((t) => this.canPick(p, duty, t) && !(duty === 'cupid' && this.lovers.includes(t.key)));
    const friend = (t) => t === p || (['werewolf', 'zombie'].includes(p.role) && t.role === p.role) || (this.loveTold && this.lovers.includes(p.key) && this.lovers.includes(t.key));
    const others = ['werewolf', 'witch', 'vote', 'drag', 'strike'].includes(duty) ? all.filter((t) => !friend(t)) : [];
    return others.length ? others : all;
  }

  // Lässt einen Bot einmal ziehen, die Wahl ist Zufall. Liefert, ob einer gezogen hat.
  botMove() {
    const p = shuffle(this.busyBots())[0];
    if (!p) return false;
    const duty = this.duty(p), any = (list) => list[Math.floor(Math.random() * list.length)];
    const targets = this.botTargets(p, duty), chance = (x) => Math.random() < x;
    if (duty === 'witch') {
      this.botDone.add(p.key);
      const prey = this.prey();
      if (prey.length && (prey.includes(p) || chance(0.5))) this.heal(p, prey.includes(p) ? p : any(prey));
      if (chance(0.3)) this.pick(p, any(targets.filter((t) => !prey.includes(t))));
      return true;
    }
    if (duty === 'escort') {
      this.botDone.add(p.key);
      if (chance(0.6)) this.pick(p, any(targets));
      return true;
    }
    if (duty === 'custom') {
      this.botDone.add(p.key);
      shuffle(targets).slice(0, 1 + Math.floor(Math.random() * this.picksOf(p))).forEach((t) => this.pick(p, t));
      return true;
    }
    if ((duty === 'cat' || (duty === 'drag' && p.role !== 'hunter')) && chance(0.3)) return this.endDrag(p);
    if (duty === 'strike') {
      if (chance(0.15)) return this.endDrag(p);
      while (this.aimsOf(p).length < this.targets) this.pick(p, any(this.botTargets(p, duty).filter((t) => !this.aimsOf(p).includes(t.key))));
      return this.launch(p);
    }
    if (duty === 'vote' && this.canGoPublic(p) && !this.botDone.has(p.key)) {
      this.botDone.add(p.key);
      if (chance(0.4)) return this.goPublic(p);
    }
    if (duty === 'werewolf') { // eigene Stimme nochmals wählen hebt sie auf, wenn die Menschen ihre zurückgezogen haben
      const wish = this.packWish() ?? [...this.night.votes.values()].filter((key) => this.byKey(key)?.alive);
      return this.pick(p, this.byKey(any(wish)) ?? this.byKey(this.night.votes.get(p.key)) ?? any(targets));
    }
    return this.pick(p, any(targets));
  }

  // Macht der Erzähler weiter, bevor alle Bots gezogen haben, holen sie das sofort nach.
  finishBots() { for (let i = 0; i < 99 && this.botMove(); i++); }

  // ---------- Sicht eines Spielers ----------

  // Der Erzähler und, wenn er es so einstellt, auch die Zuschauer sehen alles.
  omniscient(viewer) { return viewer.id === this.narratorId || (!!viewer.watcher && this.settings.watch === 'all'); }

  get revealed() { return !!this.won && this.settings.reveal; }

  // Jeder kennt nur die eigene Rolle, und die erst nach dem Start. Der Erzähler kennt alle, am Ende auf Wunsch auch die anderen.
  roleFor(viewer, p) {
    if (p.id === this.narratorId) return 'narrator';
    if (this.omniscient(viewer) || this.revealed) return p.role;
    if (this.unearthed(viewer, p)) return p.role;
    if (viewer.id !== p.id && p.key === this.mayorKey) return 'mayor'; // auch wenn er unbemerkt zum Zombie geworden ist
    return viewer.id === p.id && this.phase !== 'lobby' ? p.role : null;
  }

  // Wen der Buddler ausgegraben hat, dessen Rolle sieht er weiterhin.
  unearthed(viewer, p) { return viewer.role === 'digger' && !p.alive && this.dug.has(p.key); }

  seen() {
    const t = this.byKey(this.night.seen);
    return t ? { id: t.id, side: this.settings.side[t.role] } : null;
  }

  votes(map = this.night.votes) {
    return [...map].map(([a, b]) => [this.idOf(a), this.idOf(b)]).filter(([a, b]) => a && b);
  }

  // Was ein Spieler zum Einsetzen seiner Fähigkeit wissen muss.
  task(p) {
    const duty = this.duty(p);
    if (!duty) return null;
    const task = { duty, can: this.players.filter((t) => this.canPick(p, duty, t)).map((t) => t.id), picked: [] };
    const n = this.night;
    if (duty === 'werewolf') { task.votes = this.votes(); task.victim = this.victim()?.id ?? null; }
    if (duty === 'vote') task.picked = [this.vote.votes.get(p.key)];
    if (duty === 'banish') task.picked = [this.vote.choice];
    if (duty === 'drag') {
      task.left = this.drags.find((x) => x.key === p.key).left;
      task.mayStop = p.role !== 'hunter';
    }
    if (duty === 'strike') { task.picked = this.aimsOf(p); task.need = this.targets; }
    if (['cat', 'strike'].includes(duty)) task.mayStop = true;
    if (duty === 'seer') task.seen = this.seen();
    if (duty === 'doctor') task.picked = [n.guard];
    if (duty === 'goethe') task.picked = [n.spell];
    if (duty === 'custom') { task.picked = this.marksOf(p); task.max = this.picksOf(p); }
    if (BIRDS.includes(duty)) { task.picked = [n.drops[duty]]; task.left = this.unhit(duty).length; }
    if (duty === 'zombie') task.picked = [n.infects.get(p.key)];
    if (duty === 'escort') task.picked = [n.visit];
    if (duty === 'digger') task.dug = this.unburied();
    if (duty === 'cupid') task.picked = this.lovers;
    if (duty === 'witch') {
      task.picked = [n.poison];
      task.prey = this.prey().map((t) => t.id);
      task.heal = this.healed()?.id ?? null;
      task.healUsed = this.healUsed;
      task.poisonUsed = this.poisonUsed;
    }
    task.picked = task.picked.map((k) => this.idOf(k)).filter(Boolean);
    return task;
  }

  unburied() {
    const t = this.byKey(this.night.dug);
    return t ? { id: t.id, role: t.role } : null;
  }

  // Alles, was der Erzähler über die laufende Nacht wissen muss.
  report() {
    const n = this.night;
    return {
      votes: this.phase === 'night' ? this.votes() : [], victim: this.victim()?.id ?? null, seen: this.seen(),
      guard: this.idOf(n.guard), heal: !!this.healed(), poison: this.idOf(n.poison), spell: this.idOf(n.spell),
      marks: [...n.marks].map(([from, to]) => [this.idOf(from), this.ids(to)]).filter(([from, to]) => from && to.length), // bleibt bis zur nächsten Nacht
      lovers: this.ids(this.lovers), steps: this.phase === 'night' ? this.steps() : [], next: this.nextStep(), current: this.current,
      win: this.winner(), drags: this.ids(this.drags.map((x) => x.key)), aims: this.ids(this.drags.flatMap((x) => x.aims ?? [])), canDusk: this.canDusk, doomed: this.doomed().map((p) => p.id),
      thinking: this.busyBots().map((p) => p.id),
      bitten: this.bitten()?.id ?? null, turned: this.idOf(this.turned),
      visit: this.idOf(n.visit), dug: this.idOf(n.dug), infects: this.votes(n.infects), catching: this.catching().filter((p) => p !== this.bitten()).map((p) => p.id), infected: this.ids([...this.infected]),
      rising: this.doomed().filter((p) => this.infected.has(p.key) || (p !== this.bitten() && this.catching().includes(p))).map((p) => p.id),
      former: [...this.former].map(([key, role]) => [this.idOf(key), role]).filter(([id]) => id),
    };
  }

  ids(keys) { return keys.map((k) => this.idOf(k)).filter(Boolean); }

  // Stand der Abstimmung. Die Stimmen sieht vor der Freigabe nur der Erzähler, auch Zuschauer mit voller Sicht nicht.
  poll(boss) {
    const v = this.vote;
    if (!v) return null;
    const poll = { stage: v.stage, round: v.round, among: v.among ? this.ids(v.among) : null, votes: v.last && !v.hidden ? this.votes(v.last) : [], out: this.idOf(v.out), also: this.ids(v.also), double: this.idOf(v.lastDouble ?? null), goat: !!v.goat };
    if (v.stage === 'shown' && v.verdict.tie) poll.tie = this.ids(v.verdict.tie);
    else if (boss && v.stage === 'shown') Object.assign(poll, { verdict: this.idOf(v.verdict.key), scapegoat: v.verdict.goat });
    if (boss && ['open', 'count'].includes(v.stage)) {
      poll.now = this.votes(new Map(this.ballots(v.votes)));
      poll.double = this.idOf(this.mayorKey);
      poll.leaders = v.votes.size ? this.ids(this.leaders()) : [];
      poll.missing = this.village.filter((p) => p.alive && (!p.bot || this.botsPlay) && !this.isCat(p) && !v.votes.has(p.key)).map((p) => p.id);
      poll.scapegoat = this.scapegoat()?.id ?? null;
      poll.mustChoose = this.open().length > 0;
      poll.choice = this.idOf(v.choice);
    }
    if (boss && v.stage === 'done') Object.assign(poll, { hidden: v.hidden, cast: v.last.size });
    return poll;
  }

  // Wen Göthe verzaubert hat, spricht am folgenden Tag in Reimen. Das erfahren am Morgen alle.
  get rhymer() { return this.phase === 'day' && this.night.spell !== this.catKey && this.byKey(this.night.spell)?.alive ? this.idOf(this.night.spell) : null; }

  // Bei wem Göthes Feder steckt. Nachts sehen das nur er selbst und wer alles sieht, tagsüber alle.
  quill(viewer) {
    if (this.phase !== 'night') return this.rhymer;
    return (viewer.role === 'goethe' && !this.isCat(viewer)) || this.omniscient(viewer) ? this.idOf(this.night.spell) : null;
  }

  // Der Mond wird rot, solange die Werwölfe wach sind. Das sehen auch Schlafende.
  // Hat die Katze den letzten Werwolf, wird er nur zum Schein aufgerufen. Damit das niemand merkt, wird der Mond trotzdem rot.
  get redMoon() {
    if (this.phase !== 'night') return false;
    const pack = this.village.filter((p) => p.role === 'werewolf' && p.alive);
    return pack.some((p) => p.awake === 'role') || (this.current === 'werewolf' && pack.length > 0 && pack.every((p) => this.isCat(p)));
  }

  // Einen Treffer dieser Nacht sehen bis zum Morgen nur der Vogel selbst und wer alles sieht.
  splat(viewer, p, bird) {
    return this.hits[bird].has(p.key) && (this.phase === 'day' || this.night.drops[bird] !== p.key || viewer.role === bird || this.omniscient(viewer));
  }

  // Den Nebel der Angesteckten sehen nur Zombies und wer alles sieht. Die Angesteckten selbst wissen von nichts.
  // Die wache Hexe sieht ihn bei denen, die es diese Nacht treffen soll. Ob es gelingt, zeigt sich erst am Morgen.
  fog(viewer, p) {
    const aimed = this.phase === 'night' && this.pack === 'zombie';
    if (aimed && this.duty(viewer) === 'witch') return this.prey().includes(p);
    if (viewer.role !== 'zombie' && !this.omniscient(viewer)) return false;
    return this.infected.has(p.key) || (aimed && p.alive && [...this.night.infects.values()].includes(p.key));
  }

  dealtRoles() {
    const roles = this.village.map((p) => p.role);
    return { roles: ROLES.filter((r) => roles.includes(r)), pack: roles.filter((r) => r === this.pack).length };
  }

  // Welche Rollen dabei sind, sehen alle. Nach dem Start zählt der Stand beim Start, sonst verriete die Liste Verwandlungen.
  guide() {
    const s = this.settings;
    const cast = this.cast ?? (this.dealt ? this.dealtRoles() : { roles: ROLES.filter((r) => s.on[r] ?? (r === 'villager' || r === this.pack)), pack: packSize(s) });
    return { ...cast, roles: [...cast.roles, ...(s.on.cat ? ['cat'] : [])], custom: Object.fromEntries(CUSTOM.filter((r) => cast.roles.includes(r)).map((r) => [r, s.custom[r]])) };
  }

  view(viewer) {
    const boss = viewer.id === this.narratorId;
    // Wer schläft, erfährt nicht, wer wach ist. Sonst verriete die Nacht die Rollen.
    const all = this.omniscient(viewer);
    const sees = all || !!viewer.awake;
    const inLove = this.loveTold && this.lovers.includes(viewer.key);
    return {
      t: 'room', min: MIN_PLAYERS, max: this.places, ready: this.ready, phase: this.phase, round: this.round, narrator: this.narratorId,
      died: this.ids(this.died),
      dragLog: this.dragLog.map((x) => ({ from: this.idOf(x.from), to: this.idOf(x.to), also: this.ids(x.also) })).filter((x) => x.from && x.to),
      strike: this.strike && { from: this.idOf(this.strike.from), to: this.ids(this.strike.to), also: this.ids(this.strike.also) },
      poll: this.poll(boss),
      custom: this.phase !== 'lobby' ? this.settings.custom[viewer.role] ?? null : null, // eigene Rolle mit freiem Namen
      lang: this.lang, design: this.settings.design, sentence: this.settings.sentence,
      won: this.won, mode: this.settings.mode, turned: !!viewer.key && viewer.key === this.turned,
      rhymer: this.rhymer, quill: this.quill(viewer),
      risen: this.phase === 'day' ? this.ids(this.risen) : [],
      redMoon: this.redMoon,
      catGift: this.idOf(this.catGift), catGiven: this.catGiven && [this.idOf(this.catGiven.from), this.idOf(this.catGiven.to)],
      cat: this.idOf(this.catKey), catLeft: this.phase === 'day' && this.catGone?.round === this.round, // das sehen immer alle
      guide: this.guide(),
      mayor: this.idOf(this.mayorKey), canGoPublic: this.canGoPublic(viewer),
      ...(this.revealed && { pair: this.ids(this.lovers) }),
      ...((this.revealed || all) && { customNames: Object.fromEntries(CUSTOM.map((r) => [r, this.settings.custom[r].name])) }),
      task: this.task(viewer),
      partner: inLove ? this.idOf(this.lovers.find((k) => k !== viewer.key)) : null,
      ...(boss && { settings: this.settings, dealt: this.dealt, watchers: this.watchers.length, watchCode: this.watchCode }),
      ...(all && { report: this.report() }),
      players: this.players.map((p) => ({
        items: this.roleFor(viewer, p) === p.role && p.role && !this.isCat(p) && (all || this.revealed || !this.unearthed(viewer, p)) ? this.itemsOf(p) : null,
        id: p.id, name: p.name, bot: !!p.bot, online: p.online, mic: p.mic, cam: p.cam,
        alive: p.alive, awake: sees && !!p.awake, role: this.roleFor(viewer, p), splat: this.splat(viewer, p, 'dove'), gullSplat: this.splat(viewer, p, 'gull'), fog: this.fog(viewer, p), ...this.signs(viewer, p),
      })),
    };
  }

  broadcast() {
    for (const p of [...this.online, ...this.watchers]) p.send(JSON.stringify(this.view(p)));
  }
}
