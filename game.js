// Raum- und Rollenverwaltung. Kennt kein Netzwerk: Spieler bekommen nur eine send()-Funktion.

export const MAX_PLAYERS = 12;
export const MIN_PLAYERS = 7; // mit Erzähler
export const ROLES = ['villager', 'werewolf', 'seer', 'doctor'];

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Vorschlag für die Verteilung. Der Erzähler kann jede Rolle danach ändern.
export function deck(count) {
  const roles = Array(Math.max(1, Math.floor(count / 4))).fill('werewolf');
  roles.push('seer');
  if (count >= 5) roles.push('doctor');
  while (roles.length < count) roles.push('villager');
  return shuffle(roles);
}

export class Room {
  constructor(code) {
    this.code = code;
    this.players = []; // Reihenfolge = Sitzordnung
    this.nextId = 1;
    this.narratorId = null;
    this.phase = 'lobby'; // lobby | night | day
    this.round = 0;
  }

  get(id) { return this.players.find((p) => p.id === id); }
  get online() { return this.players.filter((p) => p.online); }

  add({ name, token, send = () => {} }) {
    const seat = token ? this.players.findIndex((p) => p.token === token) : -1;
    if (seat < 0 && this.players.length >= MAX_PLAYERS) return null;
    const player = {
      id: this.nextId++, name, token, send, online: true, mic: false, cam: false,
      alive: true, role: this.phase === 'lobby' ? null : 'spectator',
    };
    if (seat >= 0) {
      // Rückkehr nach Verbindungsabbruch: gleicher Platz, gleiche Rolle, neue Verbindung.
      const old = this.players[seat];
      player.role = old.role;
      player.alive = old.alive;
      if (this.narratorId === old.id) this.narratorId = player.id;
      this.players[seat] = player;
    } else {
      this.players.push(player);
    }
    this.narratorId ??= player.id;
    return player;
  }

  remove(id) {
    this.players = this.players.filter((p) => p.id !== id);
    if (this.narratorId !== id) return;
    this.narratorId = (this.online[0] ?? this.players[0])?.id ?? null;
    this.reset(); // Ohne den bisherigen Erzähler ist die Partie nicht zu retten.
  }

  reset() {
    this.phase = 'lobby';
    this.round = 0;
    for (const p of this.players) { p.role = null; p.alive = true; }
  }

  // ---------- Aktionen des Erzählers ----------

  act(id, msg) {
    if (id !== this.narratorId) return false;
    const target = this.get(msg.id);
    const inGame = this.phase !== 'lobby';
    switch (msg.do) {
      case 'start': {
        const village = this.players.filter((p) => p.id !== id);
        if (inGame || this.players.length < MIN_PLAYERS) return false;
        const roles = deck(village.length);
        village.forEach((p, i) => { p.role = roles[i]; p.alive = true; });
        this.phase = 'night';
        this.round = 1;
        return true;
      }
      case 'phase':
        if (!inGame) return false;
        if (this.phase === 'day') { this.phase = 'night'; this.round++; } else this.phase = 'day';
        return true;
      case 'alive':
        if (!inGame || !target || target.id === id || target.role === 'spectator') return false;
        target.alive = !target.alive;
        return true;
      case 'role':
        if (!inGame || !target || target.id === id || !ROLES.includes(msg.role)) return false;
        target.role = msg.role;
        return true;
      case 'narrator':
        if (inGame || !target?.online) return false;
        this.narratorId = target.id;
        return true;
      case 'end':
        if (!inGame) return false;
        this.reset();
        return true;
    }
    return false;
  }

  // ---------- Sicht eines Spielers ----------

  // Geheime Rollen verlassen den Server nur für Spieler, die sie kennen dürfen.
  roleFor(viewer, p) {
    if (p.id === this.narratorId) return 'narrator';
    if (!p.role) return null;
    const known = viewer.id === p.id || viewer.id === this.narratorId || !p.alive
      || p.role === 'spectator' || (viewer.role === 'werewolf' && p.role === 'werewolf');
    return known ? p.role : null;
  }

  view(viewer) {
    return {
      t: 'room', min: MIN_PLAYERS, phase: this.phase, round: this.round, narrator: this.narratorId,
      players: this.players.map((p) => ({
        id: p.id, name: p.name, online: p.online, mic: p.mic, cam: p.cam,
        alive: p.alive, role: this.roleFor(viewer, p),
      })),
    };
  }

  broadcast() {
    for (const p of this.online) p.send(JSON.stringify(this.view(p)));
  }
}
