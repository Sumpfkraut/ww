import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Room, deck, MAX_PLAYERS, ICONS, SPECIALS } from '../game.js';
import { frameSvg, ICON_NAMES, ITEMS, ROLE_NAMES } from '../public/frames.js';
import { WORDS } from '../public/words.js';

const fill = (n) => {
  const room = new Room('T');
  room.settings.mode = 'wolf';
  const players = Array.from({ length: n }, (_, i) => room.add({ name: `S${i}`, token: `tok${i}` }));
  return { room, players };
};
// Gestartete Partie mit festen Rollen. n = Erzähler, danach die Spieler in dieser Reihenfolge.
const game = (...roles) => {
  const { room, players } = fill(roles.length + 1);
  const n = players[0];
  const tell = (what, extra) => room.act(n.id, { do: what, ...extra });
  if (roles.includes('zombie')) room.settings.mode = 'zombie';
  tell('ready'); tell('deal'); tell('start');
  players.slice(1).forEach((p, i) => { p.role = roles[i]; });
  room.cast = room.dealtRoles();
  // Weckt der Reihe nach bis zur gewünschten Rolle.
  const wake = (role) => {
    while (room.nextStep() && room.nextStep() !== role) tell('wake', { role: room.nextStep() });
    return tell('wake', { role });
  };
  // Nächste Nacht ohne Abstimmung
  const skip = () => { room.vote = { stage: 'done' }; room.drags = []; return tell('phase'); };
  const pick = (a, b) => room.act(a.id, { do: 'pick', id: b.id });
  return { room, n, p: players.slice(1), tell, wake, skip, pick };
};
const ALL = ['werewolf', 'werewolf', 'seer', 'witch', 'hunter', 'cupid', 'doctor', 'villager'];
const roleSeen = (room, viewer, p) => room.view(viewer).players.find((x) => x.id === p.id).role;
const count = (list, x) => list.filter((y) => y === x).length;

test('höchstens 11 Personen im Raum, der erste ist Erzähler', () => {
  const { room, players } = fill(MAX_PLAYERS);
  assert.equal(room.add({ name: 'zu viel', token: 'x' }), 'full');
  assert.equal(room.narratorId, players[0].id);
});

test('Stapel: gewählte Rollen einmal, Rest Dorfbewohner, zu viele Rollen gehen nicht', () => {
  const { room } = fill(1);
  const s = room.settings;
  assert.deepEqual([s.wolves, s.on.doctor, s.side.doctor, s.side.cupid, s.side.werewolf], [2, false, 'good', 'neutral', 'evil']);
  const d = deck(s, 10);
  assert.deepEqual([count(d, 'werewolf'), count(d, 'seer'), count(d, 'doctor'), count(d, 'villager')], [2, 1, 0, 4]);
  s.wolves = 4; s.on.doctor = true;
  assert.equal(deck(s, 8), null);
  assert.equal(deck(s, 9).length, 9);
});

test('Einstellungen: nur Erzähler, nur gültige Werte, nur vor dem Start', () => {
  const { room, players: [n, a] } = fill(7);
  assert.equal(room.act(a.id, { do: 'config', wolves: 1 }), false);
  for (const bad of [{ wolves: 0 }, { wolves: 5 }, { wolves: '2' }, { role: 'villager', on: false }, { role: 'seer', on: 1 }, { role: 'seer', side: 'x' }, { role: 'werewolf', side: 'good' }, { role: 'doctor', side: 'evil' }, { role: 'villager', side: 'neutral' }, { role: '__proto__', side: 'good' }]) {
    assert.equal(room.act(n.id, { do: 'config', ...bad }), false);
  }
  assert.equal(room.act(n.id, { do: 'config', wolves: 1 }), true);
  assert.equal(room.act(n.id, { do: 'config', role: 'cupid', side: 'evil' }), true);
  assert.equal(room.view(a).settings, undefined);
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' });
  assert.equal(room.act(n.id, { do: 'config', role: 'cupid', side: 'good' }), true);
  assert.equal(room.dealt, true);
  room.act(n.id, { do: 'config', role: 'cupid', on: false });
  assert.equal(room.dealt, false);
  room.act(n.id, { do: 'deal' }); room.act(n.id, { do: 'start' });
  assert.equal(room.act(n.id, { do: 'config', wolves: 2 }), false);
});

test('verteilen erst im bereiten Raum, Start erst nach dem Verteilen, danach bleibt es Tag', () => {
  const { room, players: [n, a] } = fill(7);
  assert.equal(room.act(n.id, { do: 'deal' }), false);
  room.act(n.id, { do: 'ready' });
  assert.equal(room.act(n.id, { do: 'start' }), false);
  assert.equal(room.act(a.id, { do: 'deal' }), false);
  assert.equal(room.act(n.id, { do: 'deal' }), true);
  assert.equal(roleSeen(room, a, a), null);
  assert.equal(roleSeen(room, n, a), a.role);
  room.act(n.id, { do: 'start' });
  assert.deepEqual([room.phase, room.round], ['day', 0]);
  assert.equal(roleSeen(room, a, a), a.role);
  room.act(n.id, { do: 'phase' });
  assert.deepEqual([room.phase, room.round], ['night', 1]);
  room.act(n.id, { do: 'phase' });
  assert.deepEqual([room.phase, room.round], ['day', 1]);
});

test('Rolle von Hand ändern: Sonderrollen tauschen, 1 bis 4 Werwölfe, nach dem Start fest', () => {
  const { room, players: [n, ...p] } = fill(9);
  const set = (t, role) => room.act(n.id, { do: 'role', id: t.id, role });
  assert.equal(set(p[0], 'seer'), false);
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' });
  ['werewolf', 'seer', 'witch', 'villager', 'villager', 'villager', 'villager', 'villager'].forEach((r, i) => { p[i].role = r; });
  assert.equal(set(p[0], 'villager'), false); // letzter Werwolf
  assert.equal(set(p[0], 'seer'), true);
  assert.deepEqual([p[0].role, p[1].role], ['seer', 'werewolf']);
  for (const i of [3, 4, 5]) assert.equal(set(p[i], 'werewolf'), true);
  assert.equal(set(p[6], 'werewolf'), false);
  assert.equal(set(p[6], 'doctor'), true);
  room.act(n.id, { do: 'start' });
  assert.equal(set(p[6], 'villager'), false);
});

test('jeder sieht nur die eigene Rolle, auch Werwölfe und bei Ausgeschiedenen', () => {
  const { room, n, p, tell, wake } = game(...ALL);
  tell('phase'); wake('werewolf'); tell('alive', { id: p[7].id });
  for (const viewer of p) {
    const roles = room.view(viewer).players.filter((x) => x.role).map((x) => x.id);
    assert.deepEqual(roles.sort(), [n.id, viewer.id].sort());
    const text = JSON.stringify(room.view(viewer));
    assert.ok(!text.includes('tok') && !text.includes('report') && !text.includes('settings'));
  }
  assert.ok(p.every((x) => roleSeen(room, n, x) === x.role));
});

test('Wecken: nur eine Rolle zugleich, Schlafende erfahren nichts, der Tag beendet alles', () => {
  const { room, n, p, tell, wake, pick } = game(...ALL);
  const awake = (viewer) => room.view(viewer).players.filter((x) => x.awake).map((x) => x.id);
  tell('phase'); wake('seer');
  assert.deepEqual(awake(n), [p[2].id]);
  wake('werewolf');
  assert.deepEqual(awake(n), [p[0].id, p[1].id]);
  assert.deepEqual(awake(p[0]), [p[0].id, p[1].id]);
  assert.deepEqual(awake(p[7]), []);
  assert.equal(pick(p[2], p[0]), false); // Seherin schläft
  tell('phase');
  assert.deepEqual(awake(n), []);
  assert.equal(wake('seer'), false);
});

test('Werwölfe: Mehrheit bestimmt, Gleichstand tötet niemanden, Rudel ist tabu', () => {
  const { room, p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('werewolf');
  assert.equal(pick(p[0], p[1]), false);
  pick(p[0], p[7]); pick(p[1], p[6]);
  assert.equal(room.victim(), null);
  pick(p[1], p[7]);
  assert.equal(room.victim(), p[7]);
  assert.equal(room.view(p[2]).task, null);
  tell('phase');
  assert.equal(p[7].alive, false);
  assert.deepEqual(room.view(p[2]).died, [p[7].id]);
});

test('Seherin: erfährt nur die Gesinnung, eine Person pro Nacht', () => {
  const { room, p, tell, wake, skip, pick } = game(...ALL);
  tell('phase'); wake('seer');
  assert.equal(pick(p[2], p[2]), false);
  pick(p[2], p[5]);
  assert.deepEqual(room.view(p[2]).task.seen, { id: p[5].id, side: 'neutral' });
  assert.equal(pick(p[2], p[0]), false);
  tell('phase'); skip(); wake('seer'); pick(p[2], p[0]);
  assert.equal(room.view(p[2]).task.seen.side, 'evil');
});

test('Hexe: jeder Trank einmal pro Spiel', () => {
  const { room, p, tell, wake, skip, pick } = game(...ALL);
  const heal = () => room.act(p[3].id, { do: 'heal' });
  tell('phase'); tell('wake', { id: p[3].id });
  assert.equal(heal(), false); // noch kein Opfer
  wake('werewolf'); pick(p[0], p[7]);
  wake('witch');
  assert.deepEqual(room.view(p[3]).task.prey, [p[7].id]);
  assert.equal(heal(), true);
  pick(p[3], p[6]);
  tell('phase');
  assert.deepEqual([p[7].alive, p[6].alive], [true, false]);
  skip(); wake('werewolf'); pick(p[0], p[7]); wake('witch');
  assert.deepEqual(room.view(p[3]).task.prey, room.victim() ? [room.victim().id] : []); // das Opfer sieht sie auch ohne Heiltrank
  assert.equal(heal(), false);
  assert.equal(pick(p[3], p[1]), false);
});

test('Arzt: schützt vor den Werwölfen, nicht zweimal nacheinander dieselbe Person', () => {
  const { p, tell, wake, skip, pick } = game(...ALL);
  tell('phase'); wake('doctor'); assert.equal(pick(p[6], p[6]), true);
  wake('werewolf'); pick(p[0], p[6]); tell('phase');
  assert.equal(p[6].alive, true);
  skip(); wake('doctor');
  assert.equal(pick(p[6], p[6]), false);
  tell('phase'); skip(); wake('doctor');
  assert.equal(pick(p[6], p[6]), true);
});

test('Jäger: reisst genau eine Person mit, auch nach dem Tod in der Nacht', () => {
  const { room, p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('werewolf'); pick(p[0], p[4]); tell('phase');
  assert.deepEqual([room.view(p[4]).task.duty, room.view(p[4]).task.mayStop], ['drag', false]);
  assert.equal(room.view(p[7]).task, null);
  assert.equal(tell('vote'), false); // erst muss der Jäger wählen
  assert.equal(room.act(p[4].id, { do: 'done' }), false);
  assert.equal(pick(p[4], p[0]), true);
  assert.equal(p[0].alive, false);
  assert.deepEqual(room.view(p[7]).dragLog, [{ from: p[4].id, to: p[0].id, also: [] }]);
  assert.equal(pick(p[4], p[1]), false);
});

test('Amor: genau zwei, Paar erfährt es beim Wecken, stirbt gemeinsam, Jäger im Paar schiesst noch', () => {
  const { room, p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('cupid');
  pick(p[5], p[0]);
  assert.equal(tell('wake', { role: 'lovers' }), false);
  pick(p[5], p[4]);
  assert.equal(pick(p[5], p[7]), false);
  assert.equal(room.view(p[0]).partner, null);
  assert.equal(wake('lovers'), true);
  assert.equal(room.view(p[0]).partner, p[4].id);
  assert.equal(room.view(p[7]).partner, null);
  assert.equal(pick(p[0], p[7]), false); // als Verliebter wach, nicht als Werwolf
  tell('wake', { id: p[5].id });
  assert.equal(pick(p[5], p[0]), false);
  tell('phase'); tell('alive', { id: p[0].id });
  assert.deepEqual([p[0].alive, p[4].alive], [false, false]);
  assert.equal(room.view(p[4]).task.duty, 'drag');
});

test('Rückkehrer behalten Platz, Rolle, Wahl und Erzähleramt, auch im vollen Raum', () => {
  const { room, p, tell, wake, pick } = game(...ALL, 'villager', 'villager');
  tell('phase'); wake('cupid'); pick(p[5], p[0]); pick(p[5], p[7]); wake('werewolf'); pick(p[0], p[8]);
  const back = room.add({ name: 'S1', token: 'tok1' });
  assert.equal(back.role, 'werewolf');
  assert.equal(room.players.indexOf(back), 1);
  assert.deepEqual(room.view(back).task.votes, [[back.id, p[8].id]]);
  const n = room.add({ name: 'S0', token: 'tok0' });
  assert.equal(room.narratorId, n.id);
  assert.equal(room.players.length, 11);
  room.act(n.id, { do: 'alive', id: back.id });
  assert.equal(p[7].alive, false);
});

test('verlorener oder neuer Erzähler führt zurück in die Lobby, Einstellungen bleiben', () => {
  const { room, n, p, tell } = game(...ALL);
  room.settings.wolves = 3;
  room.remove(n.id);
  assert.deepEqual([room.phase, room.narratorId, p[0].role, room.settings.wolves], ['lobby', p[0].id, null, 3]);
  room.act(p[0].id, { do: 'deal' });
  room.act(p[0].id, { do: 'narrator', id: p[1].id });
  assert.deepEqual([room.dealt, p[2].role], [false, null]);
  assert.equal(tell('ready'), false);
});

test('bereiter Raum ist zu, bis er wieder geöffnet wird oder unter 7 Personen fällt', () => {
  const { room, players: [n, a] } = fill(7);
  room.act(n.id, { do: 'ready' });
  assert.equal(room.add({ name: 'neu', token: 'z' }), 'locked');
  assert.equal(typeof room.add({ name: 'S3', token: 'tok3' }), 'object');
  room.act(n.id, { do: 'deal' });
  room.act(n.id, { do: 'ready' });
  assert.equal(room.dealt, false);
  assert.equal(typeof room.add({ name: 'neu', token: 'z' }), 'object');
  room.act(n.id, { do: 'ready' });
  room.remove(a.id);
  assert.equal(room.ready, true);
  room.remove(room.players[3].id);
  assert.equal(room.ready, false);
});

test('Entfernen: nur der Erzähler, nur im bereiten Raum vor dem Start, unter 6 Spielern geht er wieder auf', () => {
  const { room, players: [n, a, b, c] } = fill(8);
  const kick = (by, id) => room.act(by.id, { do: 'kick', id });
  assert.equal(kick(n, a.id), false); // Raum noch offen
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' });
  for (const [by, id] of [[a, b.id], [n, n.id], [n, 999]]) assert.equal(kick(by, id), false);
  assert.equal(kick(n, a.id), true);
  assert.deepEqual([room.players.length, room.ready, room.dealt, b.role], [7, true, false, null]);
  assert.equal(room.add({ name: 'S1', token: 'tok1' }), 'locked');
  assert.equal(room.act(n.id, { do: 'deal' }), true);
  assert.equal(kick(n, b.id), true);
  assert.deepEqual([room.players.length, room.ready, room.view(n).max], [6, false, 11]);
  assert.equal(typeof room.add({ name: 'neu', token: 'z' }), 'object');
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' }); room.act(n.id, { do: 'start' });
  assert.equal(kick(n, c.id), false);
});

test('Höchstzahl: 6 bis 10 Spieler, Standard 10, nie weniger als Leute da sind, Bots weichen', () => {
  const { room, players: [n, a] } = fill(8);
  const seats = (k, by = n) => room.act(by.id, { do: 'config', seats: k });
  assert.equal(room.settings.seats, 10);
  for (const bad of [5, 6, 11, '8', 7.5, null]) assert.equal(seats(bad), false);
  assert.equal(seats(8, a), false);
  room.act(n.id, { do: 'bots' });
  assert.equal(room.players.length, 11);
  assert.equal(seats(8), true);
  assert.deepEqual([room.players.length, room.view(n).max, room.players.filter((p) => p.bot).length], [9, 9, 1]);
  assert.equal(typeof room.add({ name: 'echt', token: 'e' }), 'object');
  assert.equal(room.add({ name: 'zu viel', token: 'v' }), 'full');
  assert.equal(room.players.length, 9);
  room.act(n.id, { do: 'ready' });
  assert.equal(seats(10), false);
  room.act(n.id, { do: 'config', preset: null });
  assert.equal(room.settings.seats, 8); // bereit gemeldet bleibt die Zahl
  room.act(n.id, { do: 'ready' });
  room.act(n.id, { do: 'config', preset: { seats: 6 } });
  assert.equal(room.settings.seats, 8); // 8 Leute sind da
  room.act(n.id, { do: 'config', preset: {} });
  assert.equal(room.settings.seats, 10);
});

test('Eigene Rolle wählt nachts: so viele wie erlaubt, nur der Erzähler erfährt es, bewirkt wird nichts', () => {
  const own = (picks, wakes = true) => {
    const g = game('custom1', 'werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager');
    Object.assign(g.room.settings.custom.custom1, { name: 'Wirt', wakes, picks });
    g.tell('phase');
    return g;
  };
  const { room, n, p, tell, wake, skip, pick } = own(2);
  assert.equal(pick(p[0], p[3]), false); // schläft noch
  wake('custom1');
  assert.deepEqual([room.view(p[0]).task.duty, room.view(p[0]).task.max], ['custom', 2]);
  assert.equal(pick(p[0], p[0]), false);
  assert.equal(room.act(p[0].id, { do: 'pick', id: n.id }), false);
  assert.equal(pick(p[0], p[3]), true); assert.equal(pick(p[0], p[1]), true);
  assert.equal(pick(p[0], p[4]), false); // schon zwei
  assert.equal(pick(p[0], p[3]), true); assert.equal(pick(p[0], p[4]), true); // abgewählt, dafür jemand anderes
  const marks = [[p[0].id, [p[1].id, p[4].id]]];
  assert.deepEqual(room.view(p[0]).task.picked, marks[0][1]);
  assert.deepEqual(room.view(n).report.marks, marks);
  for (const x of p) assert.equal(JSON.stringify(room.view(x)).includes('marks'), false);
  wake('werewolf');
  assert.equal(pick(p[0], p[4]), false);
  tell('phase');
  assert.equal(p.every((x) => x.alive), true);
  assert.deepEqual(room.view(n).report.marks, marks); // am Tag noch zu sehen
  skip();
  assert.deepEqual(room.view(n).report.marks, []);
  const one = own(1);
  one.wake('custom1'); one.pick(one.p[0], one.p[1]); one.pick(one.p[0], one.p[2]);
  assert.deepEqual(one.room.view(one.p[0]).task.picked, [one.p[2].id]); // eine Wahl springt um
  const none = own(0);
  none.wake('custom1');
  assert.deepEqual([none.room.view(none.p[0]).task, none.pick(none.p[0], none.p[1])], [null, false]);
  const bot = own(3);
  bot.p[0].bot = true;
  bot.wake('custom1');
  bot.wake('werewolf');
  const [[, to]] = bot.room.view(bot.n).report.marks;
  assert.ok(to.length >= 1 && to.length <= 3 && !to.includes(bot.p[0].id));
  const cat = own(2);
  cat.room.catKey = cat.p[0].key;
  cat.wake('custom1');
  assert.equal(cat.pick(cat.p[0], cat.p[1]), false);
  const { room: r, players: [boss] } = fill(7);
  for (const bad of [4, -1, 1.5, '2']) assert.equal(r.act(boss.id, { do: 'config', role: 'custom1', picks: bad }), false);
  assert.equal(r.act(boss.id, { do: 'config', role: 'seer', picks: 1 }), false);
  assert.equal(r.act(boss.id, { do: 'config', role: 'custom1', picks: 3 }), true);
});

test('Icon der eigenen Rolle: nur bekannte, Standard Stern, in beiden Designs gezeichnet', () => {
  const { room, players: [boss, other] } = fill(7);
  assert.equal(room.settings.custom.custom1.icon, 'star');
  assert.deepEqual(Object.keys(ICON_NAMES), ICONS);
  const set = (extra) => room.act(boss.id, { do: 'config', role: 'custom1', ...extra });
  for (const bad of ['', 'Stern', 'toString', null, 1, ['mug']]) assert.equal(set({ icon: bad }), false);
  assert.equal(set({ role: 'seer', icon: 'mug' }), false);
  assert.equal(room.act(other.id, { do: 'config', role: 'custom1', icon: 'mug' }), false);
  assert.equal(set({ icon: 'mug' }), true);
  assert.deepEqual(['custom1', 'custom2'].map((r) => room.settings.custom[r].icon), ['mug', 'star']);
  set({ name: 'Wirt' }); set({ on: true });
  assert.equal(room.view(other).guide.custom.custom1.icon, 'mug');
  for (const design of ['finster', 'raben', 'maerchen']) {
    const looks = ICONS.map((i) => frameSvg('custom2', design, true, i));
    assert.equal(new Set(looks).size, ICONS.length);
    assert.ok(looks.every((s) => !/undefined|NaN/.test(s)));
    assert.equal(frameSvg('custom1', design), looks[0]);
  }
  for (const i of ICONS.slice(1)) assert.ok(existsSync(new URL(`../public/finster/icon-${i}.webp`, import.meta.url)));
});

test('Bots: füllen den Raum, machen echten Leuten Platz, werden nie Erzähler und halten keinen Raum offen', () => {
  const { room, players: [n, a] } = fill(2);
  assert.equal(room.act(a.id, { do: 'bots' }), false);
  room.act(n.id, { do: 'bots' });
  const bots = () => room.players.filter((p) => p.bot);
  assert.deepEqual([room.players.length, bots().length, room.online.length], [MAX_PLAYERS, 9, 2]);
  assert.equal(new Set(room.players.map((p) => p.name)).size, MAX_PLAYERS);
  assert.equal(typeof room.add({ name: 'echt', token: 'e' }), 'object');
  assert.deepEqual([room.players.length, bots().length], [MAX_PLAYERS, 8]);
  assert.equal(room.act(n.id, { do: 'narrator', id: bots()[0].id }), false);
  for (const what of ['ready', 'deal', 'start', 'phase']) assert.equal(room.act(n.id, { do: what }), true);
  assert.equal(room.act(n.id, { do: 'bots' }), false);
  room.act(n.id, { do: 'end' }); room.act(n.id, { do: 'ready' });
  room.act(n.id, { do: 'bots' });
  assert.deepEqual([room.players.length, bots().length], [3, 0]);
  room.act(n.id, { do: 'bots' });
  room.remove(n.id);
  assert.equal(room.narratorId, a.id);
  room.remove(a.id); room.remove(room.players.find((p) => !p.bot).id);
  assert.equal(room.players.length, 0);
});

test('Weckreihenfolge: nur die nächste Rolle, Fehlende und Ausgeschiedene werden übersprungen', () => {
  const { room, p, tell, skip, pick } = game('werewolf', 'seer', 'witch', 'cupid', 'villager', 'villager');
  const w = (role) => tell('wake', { role });
  tell('phase');
  assert.deepEqual(room.steps(), ['cupid', 'lovers', 'seer', 'werewolf', 'witch']);
  assert.equal(w('werewolf'), false);
  assert.equal(w('cupid'), true);
  assert.equal(room.nextStep(), 'seer'); // noch kein Paar
  pick(p[3], p[4]); pick(p[3], p[5]);
  assert.equal(room.nextStep(), 'lovers');
  for (const role of ['lovers', 'seer', 'werewolf', 'witch']) assert.equal(w(role), true);
  assert.equal(room.nextStep(), null);
  assert.equal(w('seer'), false);
  tell('phase'); tell('alive', { id: p[1].id }); skip();
  assert.deepEqual(room.steps(), ['werewolf', 'witch']);
});

test('Abstimmung: nicht vor Nacht 1, danach Pflicht, geheim bis zur Bestätigung', () => {
  const { room, n, p, tell, pick } = game(...ALL);
  assert.equal(tell('vote'), false);
  tell('phase'); tell('phase');
  assert.equal(tell('phase'), false);
  assert.equal(tell('vote'), true);
  assert.equal(pick(p[0], p[0]), false);
  assert.equal(pick(p[0], n), false);
  pick(p[0], p[7]); pick(p[1], p[7]); pick(p[2], p[0]);
  assert.deepEqual([room.view(p[3]).poll.votes, room.view(p[3]).poll.now, room.view(n).poll.now.length], [[], undefined, 3]);
  assert.equal(tell('reveal'), false);
  tell('count');
  assert.equal(pick(p[3], p[0]), false);
  assert.ok(!JSON.stringify(room.view(p[3]).poll).includes('leaders'));
  assert.deepEqual(room.view(n).poll.leaders, [p[7].id]);
  assert.equal(p[7].alive, true);
  assert.equal(tell('execute'), false);
  tell('reveal'); // Stimmen für alle, das Todesurteil löst der Erzähler danach aus
  assert.deepEqual([p[7].alive, room.view(p[3]).poll.stage, room.view(p[3]).poll.votes.length, room.view(p[3]).poll.out, room.view(p[3]).poll.verdict, room.view(n).poll.verdict], [true, 'shown', 3, null, undefined, p[7].id]);
  assert.deepEqual([tell('phase'), tell('count'), tell('reveal'), pick(p[3], p[0]), room.act(p[3].id, { do: 'execute' })], [false, false, false, false, false]);
  assert.equal(tell('execute'), true);
  assert.equal(tell('execute'), false);
  assert.equal(p[7].alive, false);
  assert.deepEqual([room.view(p[3]).poll.out, room.view(p[3]).poll.votes.length], [p[7].id, 3]);
  assert.equal(tell('vote'), false);
  // Der Erzähler kann die Stimmen für alle aus- und wieder einblenden.
  assert.equal(room.act(p[3].id, { do: 'results' }), false);
  assert.equal(tell('results'), true);
  assert.deepEqual([room.view(p[3]).poll.votes, room.view(n).poll.votes, room.view(n).poll.hidden, room.view(p[3]).poll.out], [[], [], true, p[7].id]);
  tell('results');
  assert.deepEqual([room.view(p[3]).poll.votes.length, room.view(n).poll.hidden, room.view(p[3]).poll.hidden], [3, false, undefined]);
  assert.equal(tell('phase'), true);
  assert.equal(tell('results'), false);
  assert.equal(room.vote, null);
});

test('Abstimmung: Zuschauer mit voller Sicht sehen die Stimmen auch erst nach der Freigabe', () => {
  const { room, n, p, tell, pick } = game(...ALL), w = room.watch({ code: room.watchCode, token: 'z' });
  tell('phase'); tell('phase'); tell('vote'); pick(p[0], p[7]);
  assert.ok(room.view(w).report);
  for (const stage of ['open', 'count']) {
    const { poll } = room.view(w);
    assert.deepEqual([poll.stage, poll.votes, poll.now, poll.leaders, poll.missing, poll.choice], [stage, [], undefined, undefined, undefined, undefined]);
    if (stage === 'open') tell('count');
  }
  tell('reveal'); assert.deepEqual([room.view(w).poll.votes.length, room.view(w).poll.verdict], [1, undefined]);
  tell('execute'); assert.equal(room.view(w).poll.out, p[7].id);
});

test('Göthe: Feder steckt bis zur nächsten Nacht beim Ziel, nachts sieht das nur er und wer alles sieht', () => {
  const { room, n, p, tell, wake, pick } = game('werewolf', 'goethe', 'seer', 'villager', 'villager', 'villager', 'villager'), at = (x) => room.view(x).quill;
  tell('phase'); wake('goethe'); pick(p[1], p[3]);
  assert.deepEqual([at(p[1]), at(n), at(p[3]), at(p[4])], [p[3].id, p[3].id, null, null]);
  wake('werewolf'); assert.equal(at(p[1]), p[3].id); // auch wenn er wieder schläft
  tell('phase'); assert.deepEqual([at(p[1]), at(n), at(p[3]), at(p[4])], Array(4).fill(p[3].id));
  room.vote = { stage: 'done' }; tell('phase'); assert.deepEqual([at(p[1]), at(n), at(p[4])], [null, null, null]);
});

test('Abstimmung: Gleichstand gibt Stichwahl, danach oder ohne Stimmen entscheidet der Erzähler', () => {
  const { room, n, p, tell, pick } = game(...ALL);
  tell('phase'); tell('phase'); tell('vote');
  pick(p[0], p[7]); pick(p[1], p[6]); tell('count');
  assert.equal(room.view(p[2]).poll.among, null);
  const w = room.watch({ code: room.watchCode, token: 'z' }), seen = () => [p[2], w].map((x) => room.view(x).poll.votes.length);
  assert.equal(tell('runoff'), false);
  tell('reveal');
  assert.deepEqual([room.vote.round, seen(), room.view(p[2]).poll.tie, tell('execute'), tell('count')], [1, [2, 2], [p[7].id, p[6].id], false, false]);
  assert.equal(tell('runoff'), true);
  assert.deepEqual([room.vote.round, room.view(p[2]).poll.among, seen()], [2, [p[7].id, p[6].id], [0, 0]]);
  pick(p[0], p[7]); tell('count'); assert.deepEqual(seen(), [0, 0]); tell('count'); assert.deepEqual(seen(), [0, 0]); pick(p[0], p[7]); // nichts von der ersten Runde bleibt stehen
  assert.equal(pick(p[0], p[5]), false);
  pick(p[0], p[7]); pick(p[1], p[6]); tell('count');
  assert.equal(tell('reveal'), false);
  assert.equal(pick(n, p[5]), false);
  assert.equal(pick(n, p[6]), true);
  assert.equal(tell('reveal'), true); tell('execute');
  assert.deepEqual([p[6].alive, p[7].alive], [false, true]);
  tell('phase'); tell('phase'); tell('vote'); tell('count');
  assert.equal(tell('reveal'), false);
  assert.equal(tell('results'), false);
  pick(n, p[7]); tell('reveal'); tell('execute');
  assert.equal(tell('results'), false); // ohne Stimmen gibt es nichts auszublenden
  assert.equal(p[7].alive, false);
});

test('Eigene Rollen: Name nötig, Mitreissen je nach Todesart, früher aufhören, Kette mit Jäger', () => {
  const { room, players: [n, ...p] } = fill(9);
  const tell = (what, extra) => room.act(n.id, { do: what, ...extra });
  const pick = (a, b) => room.act(a.id, { do: 'pick', id: b.id });
  const set = (extra) => tell('config', { role: 'custom1', ...extra });
  assert.equal(set({ on: true }), false);
  assert.equal(set({ name: '  Goethe ' }), true);
  assert.equal(set({ on: true }), true);
  for (const bad of [{ voted: 4 }, { other: -1 }, { voted: 1.5 }, { wakes: 1 }, { name: 5 }]) assert.equal(set(bad), false);
  assert.equal(tell('config', { role: 'seer', voted: 1 }), false);
  set({ voted: 2 }); set({ wakes: true }); set({ side: 'evil' });
  tell('ready'); tell('deal');
  assert.equal(count(room.players.map((x) => x.role), 'custom1'), 1);
  tell('start');
  ['custom1', 'hunter', 'werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager'].forEach((r, i) => { p[i].role = r; });
  assert.equal(room.view(p[0]).custom.name, 'Goethe');
  const { guide, ...rest } = room.view(p[1]); // dass die Rolle dabei ist, wissen alle, wer sie hat, niemand
  assert.equal(guide.custom.custom1.name, 'Goethe');
  assert.ok(!JSON.stringify(rest).includes('Goethe'));
  tell('phase');
  assert.deepEqual(room.steps(), ['custom1', 'werewolf']);
  tell('phase'); tell('vote'); pick(p[4], p[0]); tell('count'); tell('reveal'); tell('execute');
  assert.equal(room.view(p[0]).task.left, 2);
  pick(p[0], p[1]);
  assert.equal(room.view(p[1]).task.duty, 'drag');
  assert.equal(tell('phase'), false);
  assert.equal(room.act(p[0].id, { do: 'done' }), true);
  pick(p[1], p[2]);
  assert.deepEqual(p.map((x) => x.alive), [false, false, false, true, true, true, true, true]);
  assert.equal(tell('phase'), true);
  // anderer Tod: Standard 0
  tell('alive', { id: p[0].id }); room.dragged.clear(); tell('alive', { id: p[0].id });
  assert.equal(room.drags.length, 0);
  set({ name: '' });
  assert.equal(room.settings.on.custom1, true); // während der Partie fest
  tell('end'); set({ name: '' });
  assert.equal(room.settings.on.custom1, false);
});

test('Erzähler kann Mitreissen beenden, wenn niemand reagiert', () => {
  const { room, p, tell } = game(...ALL);
  tell('phase'); tell('phase'); tell('alive', { id: p[4].id });
  assert.equal(room.drags.length, 1);
  assert.equal(tell('done'), true);
  assert.equal(tell('vote'), true);
});

const out = (g, ...list) => list.forEach((i) => g.tell('alive', { id: g.p[i].id }));

test('Sieg: Dorf, Werwölfe und niemand, erst nach Bestätigung für alle sichtbar', () => {
  const g = game('werewolf', 'seer', 'villager', 'villager', 'villager', 'villager');
  const { room, n, p, tell, pick } = g;
  assert.equal(tell('win'), false);
  assert.equal(room.view(n).report.win, null);
  out(g, 0);
  assert.equal(room.view(n).report.win, 'village');
  const { guide, ...rest } = room.view(p[1]);
  assert.ok(!JSON.stringify(rest).includes('village'));
  assert.equal(room.act(p[1].id, { do: 'win' }), false);
  assert.equal(tell('win'), true);
  assert.equal(room.view(p[1]).won, 'village');
  assert.deepEqual(room.view(p[1]).players.map((x) => x.role), ['narrator', 'werewolf', 'seer', 'villager', 'villager', 'villager', 'villager']);
  assert.equal(tell('phase'), false); // vorbei
  assert.equal(pick(p[1], p[2]), false);
  assert.equal(tell('end'), true);
  assert.equal(room.won, null);

  const w = game('werewolf', 'seer', 'villager', 'villager', 'villager', 'villager');
  out(w, 1, 2, 3);
  assert.equal(w.room.winner(), null);
  out(w, 4);
  assert.equal(w.room.winner(), 'wolves');
  out(w, 0, 5);
  assert.equal(w.room.winner(), 'none');
});

test('Sieg: Weiterspielen gilt, bis wieder jemand ausscheidet', () => {
  const g = game('werewolf', 'seer', 'villager', 'villager', 'villager', 'villager');
  out(g, 1, 2, 3, 4);
  assert.equal(g.tell('goon'), true);
  assert.equal(g.room.winner(), null);
  assert.equal(g.tell('win'), false);
  assert.equal(g.tell('phase'), true);
  g.tell('phase'); out(g, 5);
  assert.equal(g.room.winner(), 'wolves');
});

test('Sieg: gemischtes Liebespaar geht vor, Jäger wählt zuerst, böse eigene Rolle zählt mit', () => {
  const g = game('werewolf', 'villager', 'hunter', 'villager', 'villager', 'villager');
  g.room.lovers = [g.p[0].key, g.p[1].key];
  out(g, 3, 4, 2);
  assert.equal(g.room.winner(), null); // Jäger darf noch
  g.pick(g.p[2], g.p[5]);
  assert.equal(g.room.winner(), 'lovers');
  g.tell('win');
  assert.deepEqual(g.room.view(g.p[3]).pair, [g.p[0].id, g.p[1].id]);

  const e = game('werewolf', 'custom1', 'villager', 'villager', 'villager', 'villager');
  e.room.settings.side.custom1 = 'evil';
  out(e, 0);
  assert.equal(e.room.winner(), null);
  out(e, 1);
  assert.equal(e.room.winner(), 'village');
});

test('Todesurteil: Verbrennen oder Hängen, nur vor dem Start, alle erfahren es', () => {
  const { room, players: [n, a] } = fill(8);
  const set = (x) => room.act(n.id, { do: 'config', ...x });
  assert.equal(room.view(a).sentence, 'burn');
  assert.deepEqual([set({ sentence: 'x' }), set({ sentence: true }), room.act(a.id, { do: 'config', sentence: 'hang' })], [false, false, false]);
  assert.equal(set({ sentence: 'hang' }), true);
  assert.equal(room.view(a).sentence, 'hang');
  const saved = structuredClone(room.settings), { sentence, ...old } = saved;
  set({ preset: null }); assert.equal(room.settings.sentence, 'burn');
  set({ preset: saved }); assert.equal(room.settings.sentence, 'hang');
  set({ preset: old }); assert.equal(room.settings.sentence, 'burn'); // früher gesichert, noch ohne Todesurteil
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' }); room.act(n.id, { do: 'start' });
  assert.equal(set({ sentence: 'hang' }), false);
});

test('Aufdecken und Design: nur vor dem Start, Verteilung bleibt', () => {
  const { room, players: [n, a] } = fill(8);
  const set = (x) => room.act(n.id, { do: 'config', ...x });
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' });
  for (const bad of [{ design: 'x' }, { reveal: 1 }]) assert.equal(set(bad), false);
  assert.equal(room.settings.reveal, true);
  assert.equal(room.settings.design, 'finster');
  assert.equal(set({ design: 'maerchen' }), true);
  assert.equal(set({ reveal: false }), true);
  assert.equal(room.dealt, true);
  assert.equal(room.view(a).design, 'maerchen');
  assert.deepEqual([set({ design: 'raben' }), room.view(a).design, set({ design: 'maerchen' })], [true, 'raben', true]);
  room.act(n.id, { do: 'start' });
  assert.equal(set({ design: 'finster' }), false);
  room.village.forEach((p) => { p.role = 'villager'; });
  room.act(n.id, { do: 'alive', id: a.id }); room.act(n.id, { do: 'win' });
  const v = room.view(a);
  assert.equal(v.won, 'village');
  assert.equal(v.players.filter((x) => x.role === 'villager').length, 1);
  assert.equal(v.pair, undefined);
});

test('Gegenstände: nur für die Person selbst und den Erzähler, leer nach dem Einsatz', () => {
  const g = game(...ALL);
  const { room, n, p, tell, wake, pick } = g;
  const items = (viewer, i) => room.view(viewer).players.find((x) => x.id === p[i].id).items;
  assert.deepEqual([items(p[3], 3), items(p[4], 4), items(p[5], 5)], [{ heal: true, poison: true }, { shot: true }, { arrow: true }]);
  assert.equal(items(p[7], 3), null);
  assert.equal(items(p[7], 7), null);
  tell('phase'); wake('cupid'); pick(p[5], p[6]); pick(p[5], p[7]); wake('lovers');
  assert.deepEqual(items(p[5], 5), { arrow: false });
  wake('witch'); pick(p[3], p[4]);
  assert.deepEqual(items(n, 3), { heal: true, poison: true }); // noch widerrufbar
  tell('phase');
  assert.deepEqual(items(n, 3), { heal: true, poison: false });
  assert.deepEqual(items(p[4], 4), { shot: true });
  pick(p[4], p[0]);
  assert.deepEqual(items(p[4], 4), { shot: false });
});

const banish = (g, i) => { g.tell('vote'); g.p.filter((x) => x.alive && x !== g.p[i]).forEach((x) => g.pick(x, g.p[i])); g.tell('count'); g.tell('reveal'); g.tell('execute'); };

test('Narr: gewinnt nur, wenn er nach der ersten Abstimmung hingerichtet wird', () => {
  const roles = ['werewolf', 'fool', 'seer', 'villager', 'villager', 'villager', 'villager'];
  const g = game(...roles);
  g.tell('phase'); g.tell('phase'); banish(g, 1);
  assert.equal(g.room.winner(), 'fool');
  assert.equal(g.tell('goon'), true);
  assert.equal(g.room.winner(), null);
  out(g, 0);
  assert.equal(g.room.winner(), 'village'); // danach zählen wieder die üblichen Regeln

  const later = game(...roles);
  later.tell('phase'); later.tell('phase'); banish(later, 3); later.tell('phase'); later.tell('phase'); banish(later, 1);
  assert.equal(later.room.winner(), null);

  const killed = game(...roles);
  killed.tell('phase'); killed.tell('phase'); out(killed, 1);
  assert.equal(killed.room.winner(), null);
});

test('Narr: standardmässig aus, höchstens einmal, Gesinnung fest gut', () => {
  const { room, players: [n] } = fill(9);
  const set = (x) => room.act(n.id, { do: 'config', role: 'fool', ...x });
  assert.deepEqual([room.settings.on.fool, room.settings.side.fool], [false, 'good']);
  assert.equal(set({ side: 'evil' }), false);
  assert.equal(set({ on: true }), true);
  assert.equal(count(deck(room.settings, 8), 'fool'), 1);
});

test('Zuschauer: nur mit Link, höchstens 2, ohne Rollen und ohne Aktionen', () => {
  const g = game(...ALL);
  const { room, n, p, tell, wake } = g;
  const code = room.watchCode;
  room.settings.watch = 'sleep';
  assert.equal(room.watch({ code: 'falsch', token: 'z' }), 'watchlink');
  const z = room.watch({ code, token: 'z1' }); // auch bei laufender Partie
  room.watch({ code, token: 'z2' });
  assert.equal(room.watch({ code, token: 'z3' }), 'watchfull');
  assert.equal(room.watchers.length, 2);
  assert.notEqual(room.watch({ code, token: 'z2' }).id, z.id); // neu geladen
  assert.deepEqual([room.watchers.length, room.view(n).watchers, room.view(n).watchCode], [2, 2, code]);
  assert.ok(!JSON.stringify(room.view(p[0])).includes(code));
  tell('phase'); wake('werewolf');
  let v = room.view(z);
  assert.deepEqual(v.players.filter((x) => x.role).map((x) => x.role), ['narrator']);
  assert.ok(v.players.every((x) => !x.awake && !x.items));
  assert.deepEqual([v.report, v.settings, v.task, v.watchCode], [undefined, undefined, null, undefined]);
  for (const what of ['pick', 'heal', 'done', 'phase', 'end']) assert.equal(room.act(z.id, { do: what, id: p[7].id }), false);
  room.unwatch(z.id);
  assert.equal(room.view(n).watchers, 1);
});

test('Zuschauer: sehen auf Wunsch alles, nur vor dem Start umstellbar', () => {
  const { room, players: [n] } = fill(9);
  const set = (watch) => room.act(n.id, { do: 'config', watch });
  assert.equal(room.settings.watch, 'all');
  assert.equal(set('x'), false);
  assert.equal(set('sleep'), true);
  assert.equal(set('all'), true);
  const z = room.watch({ code: room.watchCode, token: 'z' });
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' }); room.act(n.id, { do: 'start' });
  assert.equal(set('sleep'), false);
  room.act(n.id, { do: 'phase' }); room.act(n.id, { do: 'wake', role: room.nextStep() });
  const v = room.view(z);
  assert.ok(v.players.every((x) => x.role));
  assert.ok(v.players.some((x) => x.awake));
  assert.ok(v.report && !v.settings && !v.watchCode && !v.task);
});

test('Taube: eine Person pro Nacht, sofort gültig, Fleck für andere erst am Morgen', () => {
  const g = game('werewolf', 'dove', 'seer', 'villager', 'villager', 'villager');
  const { room, n, p, tell, wake } = g;
  const spots = (who) => room.view(who).players.filter((x) => x.splat).map((x) => x.id);
  tell('phase');
  assert.equal(g.pick(p[1], p[2]), false); // schläft noch
  wake('dove');
  assert.equal(g.pick(p[1], p[1]), false);
  assert.equal(g.pick(p[1], n), false);
  assert.equal(g.pick(p[1], p[2]), true);
  assert.equal(g.pick(p[1], p[3]), false); // eine Wahl pro Nacht
  assert.deepEqual([spots(p[1]), spots(n), spots(p[2]), spots(p[3])], [[p[2].id], [p[2].id], [], []]);
  tell('phase');
  assert.deepEqual([spots(p[2]), spots(p[3])], [[p[2].id], [p[2].id]]);
  banish(g, 5); tell('phase'); wake('dove');
  assert.deepEqual(spots(p[3]), [p[2].id]); // alte Flecken bleiben
  assert.equal(g.pick(p[1], p[2]), false); // schon getroffen
});

test('Taube: gewinnt, sobald alle anderen Lebenden getroffen sind', () => {
  const g = game('werewolf', 'dove', 'seer', 'villager', 'villager', 'villager');
  const { room, p, tell } = g;
  tell('phase'); g.wake('dove'); g.pick(p[1], p[0]); tell('phase');
  assert.equal(room.winner(), null);
  banish(g, 5); tell('phase'); g.wake('dove'); g.pick(p[1], p[2]); tell('phase');
  out(g, 3);
  assert.equal(room.winner(), null);
  out(g, 4); // übrig: Werwolf, Seherin, Taube
  assert.equal(room.winner(), 'dove');
  assert.equal(tell('goon'), true);
  assert.equal(room.winner(), null);
  out(g, 0);
  assert.equal(room.winner(), 'village');

  const dead = game('werewolf', 'dove', 'seer', 'villager', 'villager', 'villager');
  dead.p.forEach((x) => dead.room.hits.dove.add(x.key));
  dead.tell('phase'); dead.tell('phase'); out(dead, 1);
  assert.equal(dead.room.winner(), null); // eine ausgeschiedene Taube gewinnt nicht
});

test('Taube: standardmässig aus, Gesinnung böse und wählbar', () => {
  const { room, players: [n] } = fill(9);
  assert.deepEqual([room.settings.on.dove, room.settings.side.dove], [false, 'evil']);
  assert.equal(room.act(n.id, { do: 'config', role: 'dove', side: 'good' }), true);
});

test('Taube: zählt trotz böser Gesinnung für den Sieg nicht zu den Werwölfen', () => {
  const g = game('werewolf', 'dove', 'seer', 'villager', 'villager', 'villager');
  g.tell('phase'); g.tell('phase'); out(g, 0);
  assert.equal(g.room.winner(), 'village');
});

test('Göthe: verzaubert für einen Tag, erst am Morgen bekannt', () => {
  const g = game('werewolf', 'goethe', 'seer', 'villager', 'villager', 'villager');
  const { room, n, p, tell, wake, pick } = g;
  assert.deepEqual([room.settings.on.goethe, room.settings.side.goethe], [false, 'good']);
  tell('phase'); wake('goethe');
  assert.equal(pick(p[1], p[1]), false);
  assert.equal(pick(p[1], p[2]), true);
  assert.equal(pick(p[1], p[3]), true); // bis zum Morgen änderbar
  assert.deepEqual(room.view(p[1]).task.picked, [p[3].id]);
  assert.deepEqual([room.view(n).report.spell, room.view(p[3]).rhymer], [p[3].id, null]);
  tell('phase');
  assert.deepEqual([p[3], p[4], n].map((x) => room.view(x).rhymer), [p[3].id, p[3].id, p[3].id]);
  banish(g, 5); tell('phase');
  assert.equal(room.view(p[3]).rhymer, null); // gilt nur einen Tag
  wake('goethe'); pick(p[1], p[3]); wake('werewolf'); pick(p[0], p[3]); tell('phase');
  assert.equal(room.view(n).rhymer, null); // hat die Nacht nicht überlebt
  assert.equal(room.act(n.id, { do: 'config', role: 'goethe', side: 'evil' }), false);
});

test('Mond: rot nur, solange die Werwölfe wach sind', () => {
  const { room, n, p, tell, wake } = game(...ALL);
  const red = () => [n, p[2], p[7]].map((x) => room.view(x).redMoon);
  tell('phase'); wake('seer');
  assert.deepEqual(red(), [false, false, false]);
  wake('werewolf');
  assert.deepEqual(red(), [true, true, true]);
  tell('wake', { role: null });
  assert.deepEqual(red(), [false, false, false]);
  tell('phase');
  assert.deepEqual(red(), [false, false, false]);
});

test('Bürgermeister: aus und fest gut, zählt erst nach dem Aufdecken doppelt', () => {
  const { room, n, p, tell, skip, pick } = game('mayor', 'werewolf', 'villager', 'villager', 'villager', 'villager', 'villager');
  assert.deepEqual([room.settings.on.mayor, room.settings.side.mayor], [false, 'good']);
  const [m, w, a, b] = p, open = (x) => room.act(x.id, { do: 'public' });
  assert.equal(open(a), false);
  assert.equal(open(n), false);
  tell('phase');
  assert.equal(open(m), false); // nachts nicht
  tell('phase'); tell('vote');
  pick(m, w); pick(a, b); pick(b, a);
  assert.equal(room.leaders().length, 3);
  assert.equal(roleSeen(room, a, m), null);
  assert.equal(room.view(m).canGoPublic, true);
  tell('count');
  assert.equal(open(m), false); // nicht während der Auszählung
  tell('count');
  assert.equal(open(m), true);
  assert.equal(open(m), false);
  assert.equal(roleSeen(room, a, m), 'mayor');
  assert.equal(roleSeen(room, a, w), null);
  assert.deepEqual([room.view(a).mayor, room.view(m).canGoPublic], [m.id, false]);
  assert.deepEqual(room.leaders(), [w.key]);
  tell('count'); tell('reveal'); tell('execute');
  assert.equal(w.alive, false);
  assert.equal(room.view(a).poll.double, m.id);
  tell('end');
  assert.equal(room.view(a).mayor, null);
});

test('Bürgermeister: Aufdecken nach der ersten Runde ändert deren Stimmen nicht', () => {
  const { room, p: [m, w, a, b], tell, pick } = game('mayor', 'werewolf', 'villager', 'villager', 'villager', 'villager', 'villager');
  tell('phase'); tell('phase'); tell('vote');
  pick(m, w); pick(w, m); tell('count'); tell('reveal');
  assert.equal(room.act(m.id, { do: 'public' }), false); // nicht, solange die Stimmen gezeigt werden
  assert.equal(room.view(a).poll.double, null);
  tell('runoff');
  assert.equal(room.vote.round, 2);
  room.act(m.id, { do: 'public' });
  assert.equal(room.view(a).poll.double, null);
  assert.equal(room.view(room.byKey(room.players[0].key)).poll.double, m.id);
  pick(m, w); pick(w, m); pick(a, m); // 2 zu 2
  assert.equal(room.leaders().length, 2);
  pick(b, w); tell('count'); tell('reveal'); tell('execute');
  assert.equal(room.vote.out, w.key);
});

test('Krokodil: gefressen wird es zum Werwolf, ein zufälliger Werwolf stirbt', () => {
  const hit = new Set();
  for (let i = 0; i < 60; i++) {
    const { room, n, p, tell, wake, pick } = game('croc', 'werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager');
    const [c, w1, w2, a] = p;
    tell('phase'); wake('werewolf'); pick(w1, c); pick(w2, c);
    assert.deepEqual([room.view(n).report.bitten, room.view(n).report.doomed], [c.id, []]);
    tell('phase');
    assert.deepEqual([c.alive, c.role, [w1, w2].filter((w) => w.alive).length], [true, 'werewolf', 1]);
    hit.add(w1.alive);
    assert.equal(room.view(n).report.turned, c.id);
    assert.ok(room.view(a).guide.roles.includes('croc')); // die Übersicht verrät nichts
    assert.equal(room.view(a).guide.pack, 2);
    assert.equal(roleSeen(room, a, c), null);
    assert.equal(roleSeen(room, c, c), 'werewolf');
  }
  assert.equal(hit.size, 2);
});

test('Krokodil: Arzt und Heiltrank verhindern es, Gift tötet, letzter Werwolf wird ersetzt', () => {
  const night = (after) => {
    const g = game('croc', 'werewolf', 'doctor', 'witch', 'villager', 'villager', 'villager'), [c, w, d, h] = g.p;
    g.tell('phase');
    if (after === 'guard') { g.wake('doctor'); g.pick(d, c); }
    g.wake('werewolf'); g.pick(w, c); g.wake('witch');
    if (after === 'heal') assert.equal(g.room.act(h.id, { do: 'heal' }), true);
    if (after === 'poison') g.pick(h, c);
    if (after === 'both') g.pick(h, w);
    g.tell('phase');
    return [c.role, c.alive, w.alive, g.room.winner()];
  };
  assert.deepEqual(night('guard'), ['croc', true, true, null]);
  assert.deepEqual(night('heal'), ['croc', true, true, null]);
  assert.deepEqual(night(), ['werewolf', true, false, null]);
  assert.deepEqual(night('poison'), ['werewolf', false, false, 'village']);
  assert.deepEqual(night('both'), ['werewolf', true, false, null]);
});

test('Rollenübersicht: vor dem Verteilen nach Einstellung, danach nach den vergebenen Rollen', () => {
  const { room, players: [n, a] } = fill(7);
  const tell = (what, extra) => room.act(n.id, { do: what, ...extra });
  assert.deepEqual(room.view(a).guide, { roles: ['villager', 'werewolf', 'seer', 'witch', 'hunter', 'cupid'], pack: 2, custom: {} });
  tell('ready'); tell('deal');
  assert.ok(!room.view(a).guide.roles.includes('villager'));
  tell('start'); tell('alive', { id: a.id });
  assert.equal(room.view(a).guide.roles.length, 5);
});

test('Eigene Regeln: nur der Erzähler, begrenzte Länge', () => {
  const { room, players: [n, a] } = fill(7);
  const set = (p, rules, role = 'custom1') => room.act(p.id, { do: 'config', role, rules });
  assert.equal(set(a, 'x'), false);
  assert.equal(set(n, 5), false);
  assert.equal(set(n, 'x', 'seer'), false);
  assert.equal(set(n, `  Zeile 1\r\n\n\n\nZeile 2 ${'x'.repeat(900)}`), true);
  assert.ok(room.settings.custom.custom1.rules.startsWith('Zeile 1\n\nZeile 2'));
  assert.equal(room.settings.custom.custom1.rules.length, 600);
});

test('Voreinstellung: lädt alles, prüft jeden Wert, null stellt den Standard her', () => {
  const { room, players: [n, a] } = fill(7);
  const load = (p, preset) => room.act(p.id, { do: 'config', preset });
  const standard = structuredClone(room.settings);
  const mine = structuredClone(standard);
  Object.assign(mine, { design: 'maerchen', reveal: false, watch: 'sleep', wolves: 3 });
  mine.on.mayor = mine.on.custom1 = true; mine.on.seer = false; mine.side.dove = 'neutral';
  mine.custom.custom1 = { name: 'Wirt', rules: 'Schenkt aus.', icon: 'mug', wakes: true, picks: 3, voted: 1, other: 2 };
  assert.equal(load(a, mine), false);
  assert.equal(load(n, JSON.parse(JSON.stringify(mine))), true);
  assert.deepEqual(room.settings, mine);
  assert.equal(load(n, { wolves: 99, design: 'x', on: { seer: 'ja', mayor: true, custom2: true, unsinn: true }, side: { mayor: 'evil' }, custom: { custom1: { name: 7, voted: 9 } } }), true);
  standard.on.mayor = true;
  assert.deepEqual(room.settings, standard);
  assert.equal(load(n, [1]), false);
  assert.equal(load(n, 'x'), false);
  room.act(n.id, { do: 'ready' }); room.act(n.id, { do: 'deal' });
  assert.equal(load(n, null), true);
  standard.on.mayor = false;
  assert.deepEqual([room.settings, room.dealt, a.role], [standard, false, null]);
  room.act(n.id, { do: 'deal' }); room.act(n.id, { do: 'start' });
  assert.equal(load(n, null), false);
});

const signOf = (room, viewer, p) => { const { bite, aura, ward, fate } = room.view(viewer).players.find((x) => x.id === p.id); return [bite ?? 0, aura ?? '', !!ward, fate ?? '']; };
const NOTHING = [0, '', false, ''];

test('Zähne: 20 bei jedem Gewählten, 50 sobald alle Werwölfe gewählt haben, nur für Eingeweihte', () => {
  const { room, n, p, tell, wake, pick } = game('werewolf', 'werewolf', 'witch', 'doctor', 'villager', 'villager', 'villager');
  const [w1, w2, h, d, a, b] = p, z = room.watch({ code: room.watchCode, token: 'z' });
  tell('phase'); wake('werewolf');
  pick(w1, a);
  for (const v of [n, z, w1, w2]) assert.deepEqual(signOf(room, v, a), [20, '', false, '']);
  for (const v of [h, d, a, b]) assert.deepEqual(signOf(room, v, a), NOTHING);
  pick(w2, b);
  assert.deepEqual([signOf(room, n, a)[0], signOf(room, n, b)[0]], [20, 20]); // Gleichstand
  pick(w2, a);
  assert.deepEqual([signOf(room, w1, a)[0], signOf(room, w1, b)[0]], [50, 0]);
  wake('witch');
  assert.deepEqual(signOf(room, h, a), [50, '', false, '']);
  assert.deepEqual(signOf(room, w1, a), NOTHING); // schläft wieder
  room.settings.watch = 'sleep';
  assert.deepEqual(signOf(room, z, a), NOTHING);
});

test('Zähne: Getrennte halten niemanden auf, Bots schliessen sich an', () => {
  const { room, n, p: [w1, w2, a], tell, wake, pick } = game('werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager', 'villager');
  w2.bot = true;
  tell('phase'); wake('werewolf');
  assert.equal(room.botMove(), false); // wartet auf den Menschen
  pick(w1, a);
  assert.equal(signOf(room, n, a)[0], 20);
  assert.equal(room.botMove(), true);
  assert.equal(signOf(room, n, a)[0], 50);
});

test('Effekte: Die Todesart erfährt niemand, auch der Erzähler nicht', () => {
  const { room, n, p, tell, wake, pick } = game('werewolf', 'witch', 'doctor', 'villager', 'villager', 'villager', 'villager');
  const [w, h, d, a, b, c] = p, z = room.watch({ code: room.watchCode, token: 'z' });
  tell('phase'); wake('werewolf'); pick(w, a); wake('witch'); pick(h, b);
  assert.deepEqual(signOf(room, h, b), [0, 'poison', false, '']);
  assert.deepEqual(signOf(room, n, b), [0, 'poison', false, '']);
  assert.deepEqual(signOf(room, c, b), NOTHING);
  tell('phase');
  assert.deepEqual(room.view(n).report.votes, []);
  for (const v of [n, z, w, h, d, a, b, c]) for (const t of [a, b]) assert.deepEqual(signOf(room, v, t), NOTHING);
  assert.deepEqual([a.alive, b.alive], [false, false]);
});

test('Effekte: Heiltrank sieht die Hexe, das Schild nur Arzt, Erzähler und Zuschauer', () => {
  const g = game('werewolf', 'witch', 'doctor', 'villager', 'villager', 'villager', 'villager'), { room, n, tell, wake, pick, skip } = g;
  const [w, h, d, a, b] = g.p, z = room.watch({ code: room.watchCode, token: 'z' });
  tell('phase'); wake('doctor'); pick(d, a); wake('werewolf');
  for (const v of [n, z, d]) assert.equal(signOf(room, v, a)[2], true); // auch wenn er wieder schläft
  for (const v of [w, h, a, b]) assert.equal(signOf(room, v, a)[2], false);
  pick(w, a); wake('witch');
  assert.deepEqual(signOf(room, h, a), [50, '', false, '']); // vom Schild erfährt sie nichts
  tell('phase');
  assert.deepEqual([signOf(room, n, a), signOf(room, z, a)], [[0, '', false, 'guarded'], [0, '', false, 'guarded']]);
  for (const v of [w, h, d, a, b]) assert.deepEqual(signOf(room, v, a), NOTHING);
  skip(); wake('werewolf'); pick(w, b); wake('witch'); room.act(h.id, { do: 'heal' });
  assert.deepEqual([signOf(room, h, b), signOf(room, n, b)], [[0, 'heal', false, ''], [0, 'heal', false, '']]);
  tell('phase');
  assert.equal(b.alive, true);
  assert.deepEqual([h, n, z].map((v) => signOf(room, v, b)[3]), ['healed', 'healed', 'healed']);
  for (const v of [w, d, a, b]) assert.deepEqual(signOf(room, v, b), NOTHING);
});

test('Effekte: Das Krokodil verrät sich niemandem', () => {
  const { room, n, p: [c, w1, w2, a], tell, wake, pick } = game('croc', 'werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager');
  tell('phase'); wake('werewolf'); pick(w1, c); pick(w2, c); tell('phase');
  for (const v of [n, c, w1, w2, a]) assert.deepEqual(signOf(room, v, c), NOTHING);
});

test('Zähne: Ist ein Werwolf getrennt, genügt die Wahl der anderen', () => {
  const { room, n, p: [w1, w2, a], tell, wake, pick } = game('werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager', 'villager');
  w2.online = false;
  tell('phase'); wake('werewolf'); pick(w1, a);
  assert.equal(signOf(room, n, a)[0], 50);
});

// Ein Erzähler, sonst nur Bots oder wie angegeben
const botGame = (...roles) => { const g = game(...roles); g.p.forEach((p) => { p.bot = true; }); return g; };

test('Bots: jede Rolle nutzt nachts ihre Fähigkeit', () => {
  const { room, p, tell } = botGame('cupid', 'seer', 'doctor', 'goethe', 'werewolf', 'werewolf', 'dove', 'villager', 'villager');
  tell('phase');
  const run = (role) => { assert.equal(room.nextStep(), role); tell('wake', { role }); while (room.botMove()); assert.deepEqual(room.busyBots(), []); };
  run('cupid'); assert.equal(room.lovers.length, 2);
  run('lovers'); run('seer'); assert.ok(room.night.seen);
  run('doctor'); assert.ok(room.night.guard);
  run('goethe'); assert.ok(room.night.spell);
  run('werewolf'); assert.equal(room.night.votes.size, 2);
  assert.ok(room.victim() && room.victim().role !== 'werewolf');
  run('dove'); assert.ok(room.night.drops.dove);
});

test('Bots: Geht der Erzähler zu früh weiter, holen sie die Wahl nach', () => {
  const { room, n, tell } = botGame('cupid', 'seer', 'werewolf', 'werewolf', 'villager', 'villager', 'villager');
  tell('phase'); tell('wake', { role: 'cupid' });
  assert.equal(room.view(n).report.thinking.length, 1);
  assert.equal(tell('wake', { role: 'seer' }), true); // Amor wählt erst jetzt, darum kommt zuerst das Paar
  assert.deepEqual([room.lovers.length, room.nextStep(), room.current], [2, 'lovers', 'cupid']);
  tell('wake', { role: 'lovers' }); tell('wake', { role: 'seer' }); tell('wake', { role: 'werewolf' });
  assert.ok(room.night.seen);
  tell('phase');
  assert.ok(room.died.length > 0);
  if (room.winner()) return;
  room.drags = []; tell('vote'); tell('count');
  assert.equal(room.vote.votes.size, room.village.filter((x) => x.alive).length);
});

test('Bots: folgen den Menschen im Rudel, auch wenn die sich umentscheiden', () => {
  const { room, p: [w1, w2, a, b], tell, wake, pick } = game('werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager', 'villager');
  w2.bot = true;
  tell('phase'); wake('werewolf');
  pick(w1, a); while (room.botMove()); assert.equal(room.victim(), a);
  pick(w1, b); while (room.botMove()); assert.equal(room.victim(), b);
  pick(w1, b); while (room.botMove()); assert.equal(room.night.votes.size, 0);
  w1.online = false; while (room.botMove()); assert.ok(room.victim());
});

test('Bots: ausgeschaltet tun sie nichts', () => {
  const { room, tell } = botGame('seer', 'werewolf', 'werewolf', 'villager', 'villager', 'villager', 'villager');
  room.botsPlay = false;
  tell('phase'); tell('wake', { role: 'seer' }); tell('wake', { role: 'werewolf' }); tell('phase');
  assert.deepEqual([room.died, room.night.seen], [[], null]);
});

test('Bots: 1500 zufällige Partien lassen sich bis zum Sieg durchspielen', () => {
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)], wins = new Set();
  for (let g = 0; g < 1500; g++) {
    const room = new Room('B'), n = room.add({ name: 'N', token: 'n' }), tell = (what, x) => room.act(n.id, { do: what, ...x });
    const people = Array.from({ length: g % 3 }, (_, i) => room.add({ name: 'M' + i, token: 'm' + i })); // Menschen, die nie etwas tun
    tell('bots');
    while (room.players.length > 7 + (g % 5)) room.players.pop();
    tell('config', { mode: Math.random() < 0.5 ? 'zombie' : 'wolf' }); tell('config', { zombies: 1 + (g % 3) });
    tell('config', { wolves: 1 + (g % 3) });
    for (const r of ['custom1', 'custom2']) { tell('config', { role: r, name: r }); tell('config', { role: r, wakes: true }); tell('config', { role: r, picks: g % 4 }); tell('config', { role: r, voted: g % 4 }); tell('config', { role: r, other: (g + 1) % 4 }); }
    for (const role of [...SPECIALS, 'cat']) tell('config', { role, on: Math.random() < 0.45 });
    tell('ready');
    while (!tell('deal')) tell('config', { role: pickOne(SPECIALS), on: false });
    tell('start');
    const maybe = () => { if (g % 2) while (room.botMove()); }; // mal warten, mal sofort weiterklicken
    for (let i = 0; !room.won; i++) {
      assert.ok(i < 400, 'steckt fest: ' + room.phase + ' ' + JSON.stringify([room.vote?.stage, room.drags, room.living()]));
      maybe();
      if (room.phase === 'night') { const next = room.nextStep(); assert.ok(next ? tell('wake', { role: next }) : tell('phase')); continue; }
      if (room.pending) { while (room.botMove()); if (room.pending) tell('done'); continue; } // ein Mensch müsste mitreissen
      if (room.winner()) { tell('win'); break; }
      if (room.canDusk) assert.ok(tell('phase'));
      else if (!room.vote) assert.ok(tell('vote'));
      else if (room.vote.stage === 'open') assert.ok(tell('count'));
      else if (room.vote.stage === 'shown') assert.ok(tell('execute') || tell('runoff'));
      else { const open = room.open(); if (open.length) room.act(n.id, { do: 'pick', id: room.idOf(pickOne(open)) }); assert.ok(tell('reveal')); }
    }
    wins.add(room.won);
    assert.equal(people.length, g % 3);
  }
  for (const who of ['village', 'wolves', 'zombies', 'gull', 'dove']) assert.ok(wins.has(who), who);
});

// ---------- Katze ----------

const catGame = (...roles) => { const g = game(...roles); g.room.settings.on.cat = true; return g; };
const giveCat = (g, i) => { g.room.catKey = g.p[i].key; g.room.catGone = null; };

test('Katze: kommt am ersten Morgen, zieht jeden Morgen weiter, alle sehen sie', () => {
  for (let i = 0; i < 40; i++) {
    const { room, n, p, tell } = catGame(...ALL);
    tell('phase');
    assert.equal(room.view(p[0]).cat, null);
    tell('phase');
    const first = room.catKey;
    assert.ok(room.byKey(first).alive && room.byKey(first) !== n);
    for (const x of [n, ...p]) assert.equal(room.view(x).cat, room.idOf(first));
    assert.equal(room.view(p.find((x) => x.key !== first)).players.find((x) => x.id === room.idOf(first)).role, null);
    tell('vote'); tell('count');
    const out = p.find((x) => x.key !== first && x.role === 'villager') ?? p.find((x) => x.key !== first && !['hunter', 'cupid'].includes(x.role));
    room.act(n.id, { do: 'pick', id: out.id }); tell('reveal'); tell('execute'); tell('phase');
    assert.equal(room.catKey, first);
    tell('phase');
    assert.notEqual(room.catKey, first);
  }
});

test('Katze: ohne Haken kommt sie nie, zugeteilt wird sie niemandem', () => {
  const { room, n, tell } = game(...ALL);
  tell('phase'); tell('phase');
  assert.equal(room.catKey, null);
  assert.ok(!room.view(n).guide.roles.includes('cat'));
  tell('end');
  assert.equal(tell('config', { role: 'cat', on: true }), true);
  assert.equal(tell('config', { role: 'cat', on: 1 }), false);
  tell('deal');
  assert.ok(room.dealt && !room.village.some((x) => x.role === 'cat'));
  assert.ok(room.view(n).guide.roles.includes('cat'));
  tell('config', { preset: { on: { cat: true } } });
  assert.equal(room.settings.on.cat, true);
  tell('config', { preset: null });
  assert.equal(room.settings.on.cat, false);
});

test('Katze: keine Stimme und keine Fähigkeit, der Aufruf geht zum Schein weiter', () => {
  const g = catGame('werewolf', 'seer', 'witch', 'villager', 'villager', 'mayor', 'villager'), { room, n, p, tell, wake, pick } = g;
  tell('phase'); tell('phase'); giveCat(g, 1);
  tell('vote');
  assert.equal(pick(p[1], p[3]), false);
  assert.equal(room.view(p[1]).task, null);
  assert.ok(!room.view(n).poll.missing.includes(p[1].id));
  giveCat(g, 5); assert.equal(room.goPublic(p[5]), false); giveCat(g, 1);
  pick(p[2], p[6]); tell('count'); tell('reveal'); tell('execute'); tell('phase');
  assert.ok(room.steps().includes('seer'));
  assert.equal(wake('seer'), true);
  assert.deepEqual([p[1].awake, room.current, pick(p[1], p[3])], [null, 'seer', false]);
  assert.equal(tell('wake', { id: p[1].id }), false);
  giveCat(g, 0); wake('werewolf'); // der einzige Werwolf hat die Katze
  assert.deepEqual([p[0].awake, room.redMoon, pick(p[0], p[3])], [null, true, false]);
  wake('witch'); assert.equal(room.redMoon, false);
  tell('phase');
  assert.deepEqual(room.died, []);
});

test('Katze: Die Seherin erfährt die echte Gesinnung', () => {
  const g = catGame('werewolf', 'seer', 'villager', 'villager', 'villager', 'villager', 'villager'), { room, p, tell, wake, pick } = g;
  tell('phase'); giveCat(g, 0); wake('seer'); pick(p[1], p[0]);
  assert.equal(room.view(p[1]).task.seen.side, 'evil');
});

test('Katze: geht mit, wenn ihre Person nachts stirbt oder hingerichtet wird, und nimmt deren Rolle mit', () => {
  const g = catGame('werewolf', 'hunter', 'fool', 'croc', 'villager', 'villager', 'villager'), { room, n, p, tell, wake, pick } = g;
  tell('phase'); giveCat(g, 1); wake('werewolf'); pick(p[0], p[1]); tell('phase');
  assert.deepEqual([p[1].alive, room.drags.length, room.catKey, room.view(n).catLeft], [false, 0, null, true]);
  banish(g, 4); tell('phase'); tell('phase');
  assert.deepEqual([room.catKey, room.view(n).catLeft], [null, false]);
  tell('alive', { id: p[1].id }); // Erzähler holt zurück: Die Katze kommt mit
  assert.equal(room.catKey, p[1].key);

  const f = catGame('werewolf', 'hunter', 'fool', 'croc', 'villager', 'villager', 'villager');
  f.tell('phase'); f.tell('phase'); giveCat(f, 2); banish(f, 2); f.room.act(f.p[2].id, { do: 'done' });
  assert.deepEqual([f.p[2].alive, f.room.winner(), f.room.catKey], [false, null, null]);

  const c = catGame('werewolf', 'hunter', 'fool', 'croc', 'villager', 'villager', 'villager');
  c.tell('phase'); giveCat(c, 3); c.wake('werewolf'); c.pick(c.p[0], c.p[3]); c.tell('phase');
  assert.deepEqual([c.p[3].alive, c.p[3].role, c.p[0].alive], [false, 'croc', true]);
});

test('Katze: Wer mit ihr hingerichtet wird, übergibt sie jemandem oder nimmt sie mit', () => {
  const start = (...roles) => { const g = catGame(...roles); g.tell('phase'); g.tell('phase'); return g; };
  const g = start('werewolf', 'hunter', 'fool', 'croc', 'villager', 'villager', 'villager'), { room, n, p, tell, wake, pick } = g;
  giveCat(g, 2); banish(g, 2); // der Narr
  for (const x of [n, ...p]) assert.deepEqual([room.view(x).catGift, room.view(x).cat], [p[2].id, p[2].id]);
  assert.deepEqual([room.view(p[2]).task.duty, room.view(p[2]).task.mayStop, room.view(p[2]).task.can.length], ['cat', true, 6]);
  assert.deepEqual([tell('phase'), room.winner(), room.act(p[4].id, { do: 'done' }), pick(p[4], p[5]), pick(p[2], n)], [false, null, false, false, false]);
  assert.equal(pick(p[2], p[0]), true);
  assert.deepEqual([room.catKey, room.catGift, room.view(p[5]).catGiven, room.view(n).catLeft], [p[0].key, null, [p[2].id, p[0].id], false]);
  assert.deepEqual([pick(p[2], p[4]), room.act(p[2].id, { do: 'done' }), room.winner()], [false, false, null]); // der Narr gewinnt trotzdem nicht
  tell('phase'); wake('werewolf');
  assert.deepEqual([p[0].awake, room.view(n).catGiven], [null, null]); // gilt sofort, der Werwolf schläft weiter
  tell('phase');
  assert.ok(room.catKey !== p[0].key && room.byKey(room.catKey).alive);

  const h = start('werewolf', 'hunter', 'villager', 'villager', 'villager', 'villager', 'villager');
  giveCat(h, 1); banish(h, 1);
  assert.equal(h.room.drags.length, 0); // der Jäger reisst niemanden mit
  assert.equal(h.tell('done'), true); // der Erzähler kürzt ab
  assert.deepEqual([h.room.catKey, h.room.view(h.n).catLeft, h.room.canDusk], [null, true, true]);

  const back = start('werewolf', 'seer', 'villager', 'villager', 'villager', 'villager', 'villager');
  giveCat(back, 1); banish(back, 1); back.tell('alive', { id: back.p[1].id });
  assert.deepEqual([back.room.catKey, back.room.catGift, back.room.view(back.p[1]).task], [back.p[1].key, null, null]);

  // Mit der Katze hingerichtet, der verliebte Jäger stirbt mit: Zuerst reisst er mit, dann geht es um die Katze.
  const l = start('werewolf', 'hunter', 'villager', 'villager', 'villager', 'villager', 'villager');
  l.room.lovers = [l.p[1].key, l.p[2].key]; giveCat(l, 2); banish(l, 2);
  assert.deepEqual([l.p[1].alive, l.room.drags.length, l.room.catGift], [false, 1, l.p[2].key]);
  l.pick(l.p[2], l.p[3]); l.pick(l.p[1], l.p[3]); // trifft die Person, die sie eben bekommen hat
  assert.deepEqual([l.room.catKey, l.room.pending, l.room.view(l.n).catLeft], [null, false, true]);
  const m = start('werewolf', 'hunter', 'villager', 'villager', 'villager', 'villager', 'villager');
  m.room.lovers = [m.p[1].key, m.p[2].key]; giveCat(m, 2); banish(m, 2);
  m.tell('done'); assert.deepEqual([m.room.drags.length, m.room.catGift], [0, m.p[2].key]);
  m.room.remove(m.p[2].id); assert.deepEqual([m.room.catKey, m.room.pending], [null, false]);
});

test('Katze: Das Liebespaar stirbt trotzdem gemeinsam, der Arzt kann jemanden mit Katze retten', () => {
  const g = catGame('werewolf', 'cupid', 'hunter', 'doctor', 'villager', 'villager', 'villager'), { room, p, tell, wake, pick } = g;
  tell('phase'); wake('cupid'); pick(p[1], p[2]); pick(p[1], p[4]); giveCat(g, 2);
  wake('lovers'); wake('werewolf'); pick(p[0], p[2]); tell('phase');
  assert.deepEqual([p[2].alive, p[4].alive, room.drags.length, room.catKey], [false, false, 0, null]);

  const d = catGame('werewolf', 'cupid', 'hunter', 'doctor', 'villager', 'villager', 'villager');
  d.tell('phase'); giveCat(d, 2); d.wake('doctor'); d.pick(d.p[3], d.p[2]); d.wake('werewolf'); d.pick(d.p[0], d.p[2]); d.tell('phase');
  assert.equal(d.p[2].alive, true);
  assert.ok(d.room.catKey && d.room.catKey !== d.p[2].key);
});

// ---------- Möwe, Zombie, Buddler, Bauernopfer und Prostituierte ----------

const seenAs = (g, who, p) => g.room.view(who).players.find((x) => x.id === p.id);
// Stichwahl mit Gleichstand: zwei stimmen gegeneinander, zweimal hintereinander
const tie = (g, a, b) => { g.tell('vote'); for (let i = 0; i < 2; i++) { g.pick(a, b); g.pick(b, a); g.tell('count'); if (!i) { g.tell('reveal'); g.tell('runoff'); } } };

test('Neue Rollen: anfangs aus, Gesinnung fest bis auf die Möwe, alte Voreinstellungen laden weiter', () => {
  const { room, players: [n] } = fill(9), s = room.settings, act = (msg) => room.act(n.id, { do: 'config', ...msg });
  for (const [role, side] of [['gull', 'evil'], ['digger', 'good'], ['pawn', 'good'], ['escort', 'good']]) {
    assert.deepEqual([s.on[role], s.side[role], s.side.zombie], [false, side, 'evil'], role);
    assert.equal(act({ role, side: 'neutral' }), role === 'gull', role);
    assert.equal(act({ role, on: true }), true, role);
  }
  assert.equal(act({ preset: { wolves: 1, on: { dove: true }, side: { zombie: 'good' } } }), true);
  assert.deepEqual([room.settings.on.dove, room.settings.on.gull, room.settings.side.zombie], [true, false, 'evil']);
});

test('Möwe und Taube: eigene Treffer, jede gewinnt allein', () => {
  const g = game('werewolf', 'gull', 'dove', 'villager', 'villager', 'villager'), { room, n, p, tell, wake, pick } = g;
  tell('phase'); wake('gull');
  assert.equal(pick(p[1], p[3]), true); assert.equal(pick(p[1], p[4]), false);
  assert.deepEqual([seenAs(g, p[1], p[3]).gullSplat, seenAs(g, n, p[3]).gullSplat, seenAs(g, p[4], p[3]).gullSplat, seenAs(g, n, p[3]).splat], [true, true, false, false]);
  wake('dove'); assert.equal(pick(p[2], p[3]), true);
  tell('phase');
  assert.deepEqual([seenAs(g, p[4], p[3]).gullSplat, seenAs(g, p[4], p[3]).splat], [true, true]);
  [0, 2, 4, 5].forEach((i) => room.hits.gull.add(p[i].key));
  assert.equal(room.winner(), 'gull'); tell('goon'); assert.equal(room.winner(), null);
  [0, 1, 4, 5].forEach((i) => room.hits.dove.add(p[i].key));
  assert.equal(room.winner(), 'dove');
});

test('Spielmodus: Zombies oder Werwölfe, nie beide, Standard ist Werwolf', () => {
  const room = new Room('T'), [n, ...p] = Array.from({ length: 11 }, (_, i) => room.add({ name: 'S' + i, token: 't' + i })), tell = (what, x) => room.act(n.id, { do: what, ...x });
  const roles = () => p.map((x) => x.role);
  assert.deepEqual([room.settings.mode, room.view(p[0]).guide.roles.slice(0, 2)], ['wolf', ['villager', 'werewolf']]);
  tell('config', { mode: 'zombie' }); assert.deepEqual(room.view(p[0]).guide.roles.slice(0, 2), ['villager', 'zombie']);
  assert.deepEqual([tell('config', { mode: 'beide' }), tell('config', { mode: '__proto__' }), tell('config', { zombies: 0 }), tell('config', { zombies: 5 }), tell('config', { zombies: 3 })], [false, false, false, false, true]);
  tell('ready'); tell('deal');
  assert.deepEqual([count(roles(), 'zombie'), count(roles(), 'werewolf')], [3, 0]);
  const v = p.find((x) => x.role === 'villager');
  assert.deepEqual([tell('role', { id: v.id, role: 'werewolf' }), tell('role', { id: v.id, role: 'zombie' })], [false, true]);
  assert.equal(tell('config', { mode: 'wolf' }), true);
  assert.deepEqual([room.dealt, v.role], [false, null]);
  tell('deal'); assert.deepEqual([count(roles(), 'zombie'), count(roles(), 'werewolf')], [0, 2]);
  tell('config', { mode: 'zombie' });
  const mine = structuredClone(room.settings); tell('config', { preset: null }); assert.equal(room.settings.mode, 'wolf');
  tell('config', { preset: mine }); assert.deepEqual(room.settings, mine); tell('config', { preset: { wolves: 3 } }); // gesichert, bevor es die Modi gab
  assert.deepEqual([room.settings.mode, room.settings.wolves], ['wolf', 3]);
});

test('Zombie: steckt an, gilt ab dem Morgen, nur Zombies und Erzähler sehen den Nebel', () => {
  const g = game('zombie', 'zombie', 'seer', 'villager', 'villager', 'villager', 'villager'), { room, n, p, tell, wake, pick } = g;
  tell('phase'); wake('zombie');
  assert.deepEqual([pick(p[0], p[0]), pick(p[0], p[1]), pick(p[0], p[2]), pick(p[1], p[2])], [false, false, true, false]); // nicht zweimal dieselbe
  assert.deepEqual([pick(p[0], p[3]), pick(p[1], p[2]), pick(p[0], p[3])], [true, true, true]); // umentschieden und aufgehoben
  assert.equal(room.night.infects.size, 1); pick(p[0], p[3]);
  const fog = (x) => [p[0], n, p[2], p[4]].map((who) => seenAs(g, who, x).fog);
  assert.deepEqual(fog(p[2]), [true, true, false, false]);
  tell('phase'); assert.deepEqual([fog(p[2]), fog(p[3])], [[true, true, false, false], [true, true, false, false]]);
  assert.equal(room.redMoon, false);
  g.skip(); wake('zombie'); assert.equal(pick(p[0], p[2]), false);
});

test('Zombie: Vergiftete Angesteckte stehen nachts unbemerkt auf, beim zweiten Mal sterben sie', () => {
  const g = game('zombie', 'witch', 'seer', 'villager', 'villager', 'villager', 'villager'), { room, n, p, tell, wake, pick } = g;
  tell('phase'); wake('zombie'); pick(p[0], p[2]); wake('witch'); pick(p[1], p[2]);
  assert.deepEqual([room.view(n).report.rising, room.view(n).report.catching], [[p[2].id], [p[2].id]]);
  tell('phase');
  assert.deepEqual([p[2].alive, p[2].role, room.died.length, room.view(p[3]).risen.length], [true, 'zombie', 0, 0]);
  assert.deepEqual([seenAs(g, p[2], p[2]).role, seenAs(g, p[3], p[2]).role, seenAs(g, n, p[2]).fog], ['zombie', null, false]);
  assert.deepEqual(room.view(n).report.former, [[p[2].id, 'seer']]);
  g.skip(); wake('zombie');
  assert.deepEqual([pick(p[0], p[3]), pick(p[2], p[4])], [true, true]); // jeder Zombie eine Person
  tell('phase'); banish(g, 2);
  assert.equal(p[2].alive, false);
});

test('Zombie: Hingerichtete stehen vor allen wieder auf, ohne Jägerschuss und ohne Liebestod', () => {
  const g = game('zombie', 'hunter', 'villager', 'villager', 'villager', 'villager', 'villager'), { room, p, tell } = g;
  tell('phase'); room.lovers = [p[1].key, p[2].key]; room.infected.add(p[1].key); tell('phase');
  banish(g, 1);
  assert.deepEqual([p[1].alive, p[1].role, p[2].alive, room.pending], [true, 'zombie', true, false]);
  assert.deepEqual(room.view(p[4]).risen, [p[1].id]);
  tell('phase'); assert.deepEqual(room.view(p[4]).risen, []);
});

test('Zombie: stirbt ein Paar in derselben Nacht, steht nur die angesteckte Person auf, und das nur einmal', () => {
  const g = game('zombie', 'witch', 'villager', 'villager', 'villager', 'villager', 'villager'), { room, p, tell } = g;
  tell('phase'); room.lovers = [p[2].key, p[3].key]; room.infected.add(p[3].key); room.night.poison = p[2].key; tell('phase');
  assert.deepEqual([p[2].alive, p[3].alive, p[3].role], [false, true, 'zombie']);
});

test('Zombie: angesteckter Narr gewinnt trotzdem, angesteckter Bürgermeister bleibt für andere Bürgermeister', () => {
  const g = game('zombie', 'villager', 'fool', 'mayor', 'villager', 'villager', 'villager'), { room, p, tell } = g;
  tell('phase'); room.infected.add(p[2].key); room.infected.add(p[3].key); tell('phase');
  room.act(p[3].id, { do: 'public' }); banish(g, 2);
  assert.equal(room.winner(), 'fool');
  out(g, 3);
  assert.deepEqual([seenAs(g, p[3], p[3]).role, seenAs(g, p[4], p[3]).role], ['zombie', 'mayor']);
});

test('Zombie: Sieg bei der Hälfte, das Dorf, sobald keine Zombies mehr leben', () => {
  const g = game('zombie', 'villager', 'villager', 'villager', 'villager', 'villager'), { room, p, tell } = g;
  tell('phase'); tell('phase'); out(g, 2, 3, 4); assert.equal(room.winner(), null);
  out(g, 5); assert.equal(room.winner(), 'zombies');
  tell('alive', { id: p[4].id }); out(g, 0); assert.equal(room.winner(), 'village');
  const risen = game('zombie', 'villager', 'villager', 'villager', 'villager', 'villager'); // niemand fehlt
  risen.tell('phase'); risen.tell('phase'); [2, 3].forEach((i) => risen.room.infected.add(risen.p[i].key)); out(risen, 2, 3);
  assert.equal(risen.room.winner(), 'zombies');
  const own = game('zombie', 'custom1', 'villager', 'villager', 'villager', 'villager'); own.room.settings.side.custom1 = 'evil';
  own.tell('phase'); own.tell('phase'); out(own, 4, 5); assert.equal(own.room.winner(), 'zombies'); // böse eigene Rollen zählen mit
});

test('Zombie-Modus: Arzt schützt vor Ansteckung, Hexe sieht und heilt die Ansteckungen der Nacht', () => {
  const start = (guard) => { const g = game('zombie', 'zombie', 'doctor', 'witch', 'villager', 'villager', 'villager', 'villager'); g.tell('phase'); g.wake('doctor'); g.pick(g.p[2], g.p[guard]); g.wake('zombie'); g.pick(g.p[0], g.p[4]); g.pick(g.p[1], g.p[5]); return g; };
  const a = start(4); a.tell('phase');
  assert.deepEqual([[...a.room.infected], a.room.fates.get(a.p[4].key), seenAs(a, a.p[0], a.p[4]).fog], [[a.p[5].key], 'guarded', false]);
  const { room, p, tell, wake } = start(6), g = { room }; wake('witch');
  assert.deepEqual([room.view(p[3]).task.prey, seenAs(g, p[3], p[4]).fog, seenAs(g, p[3], p[6]).fog], [[p[4].id, p[5].id], true, false]);
  const heal = (t) => room.act(p[3].id, { do: 'heal', ...(t && { id: t.id }) });
  assert.deepEqual([heal(), heal(p[6]), heal(p[4]), heal(p[4]), heal(p[4]), heal(p[5])], [false, false, true, true, true, true]); // immer nur eine Person
  assert.deepEqual([room.view(p[3]).task.heal, seenAs(g, p[3], p[4]).aura, seenAs(g, p[3], p[5]).aura], [p[5].id, undefined, 'heal']);
  assert.deepEqual(room.view(room.get(room.narratorId)).report.catching, [p[4].id]);
  tell('phase'); assert.deepEqual([[...room.infected], room.healUsed, room.fates.get(p[5].key), room.fates.has(p[4].key)], [[p[4].key], true, 'healed', false]);
  const none = game('zombie', 'witch', 'villager', 'villager', 'villager', 'villager'); none.tell('phase'); none.wake('witch');
  assert.equal(none.room.act(none.p[1].id, { do: 'heal' }), false);
});

test('Zombie-Modus: Das Krokodil wird sofort zum Zombie, dafür stirbt ein bisheriger', () => {
  const play = (guard) => { const g = game('zombie', 'croc', 'doctor', 'villager', 'villager', 'villager', 'zombie'); g.tell('phase'); if (guard) { g.wake('doctor'); g.pick(g.p[2], g.p[1]); } g.wake('zombie'); g.pick(g.p[0], g.p[1]); return g; };
  const { room, n, p, tell } = play();
  assert.deepEqual([room.view(n).report.bitten, room.view(n).report.catching], [p[1].id, []]);
  tell('phase');
  assert.deepEqual([p[1].role, p[1].alive, [p[0], p[6]].filter((x) => x.alive).length, room.infected.size, room.view(p[1]).turned, room.view(p[3]).turned], ['zombie', true, 1, 0, true, false]);
  const safe = play(true); safe.tell('phase'); assert.equal(safe.p[1].role, 'croc');
});

test('Zombie-Modus: Die Prostituierte steckt sich nur beim Gastgeber an und gibt es selbst weiter', () => {
  // host: wo sie schläft, aim: wen der Zombie wählt, ill: schon angesteckt, guard: vom Arzt geschützt
  const night = ({ host, aim, ill, guard, poison }) => {
    const { room, p, tell, wake, pick } = game('zombie', 'escort', 'doctor', 'villager', 'villager', 'witch', 'villager');
    tell('phase'); if (ill) room.infected.add(p[ill].key);
    if (guard) { wake('doctor'); pick(p[2], p[guard]); }
    wake('escort'); if (host !== undefined) pick(p[1], p[host]);
    wake('zombie'); if (aim) assert.equal(pick(p[0], p[aim]), true);
    wake('witch'); if (poison) pick(p[5], p[poison]);
    tell('phase'); return p.map((x, i) => (room.infected.has(x.key) ? i : x.alive ? '' : 'x' + i)).join('');
  };
  assert.equal(night({ aim: 1 }), '1'); // zu Hause
  assert.equal(night({ host: 3, aim: 1 }), ''); // auswärts erwischen sie die Zombies nicht
  assert.equal(night({ host: 3, aim: 3 }), '13'); // der Gastgeber wird angesteckt
  assert.equal(night({ host: 3, ill: 3 }), '13'); // er war es schon
  assert.equal(night({ host: 0 }), '1'); // bei einem Zombie
  assert.equal(night({ host: 3, ill: 1 }), '13'); // sie bringt es mit
  assert.equal(night({ host: 3, aim: 3, guard: 3 }), ''); assert.equal(night({ host: 3, aim: 3, guard: 1 }), '3'); assert.equal(night({ host: 3, ill: 1, guard: 3 }), '1');
  assert.equal(night({ host: 3, poison: 1 }), ''); // Gift trifft sie auswärts auch hier nicht
});

test('Buddler: gräbt pro Nacht eine tote Person aus und kennt danach ihre Rolle', () => {
  const g = game('werewolf', 'digger', 'witch', 'villager', 'villager', 'villager', 'villager'), { room, n, p, tell, wake, pick } = g;
  tell('phase'); assert.ok(!room.steps().includes('digger')); // noch keine Toten
  tell('phase'); out(g, 2, 3); g.skip(); wake('digger');
  assert.equal(pick(p[1], p[4]), false);
  assert.equal(pick(p[1], p[2]), true); assert.equal(pick(p[1], p[3]), false);
  assert.deepEqual(room.view(p[1]).task.dug, { id: p[2].id, role: 'witch' });
  assert.deepEqual([seenAs(g, p[1], p[2]).role, seenAs(g, p[1], p[2]).items, seenAs(g, p[4], p[2]).role, seenAs(g, p[1], p[3]).role], ['witch', null, null, null]);
  assert.ok(seenAs(g, n, p[2]).items);
  tell('phase'); assert.equal(seenAs(g, p[1], p[2]).role, 'witch');
  g.skip(); wake('digger'); pick(p[1], p[3]); tell('phase'); g.skip();
  assert.ok(!room.steps().includes('digger')); // alle ausgegraben
});

test('Bauernopfer: stirbt beim Gleichstand der Stichwahl, auch ohne selbst zur Wahl zu stehen', () => {
  const g = game('werewolf', 'pawn', 'villager', 'villager', 'villager', 'villager', 'villager'), { room, n, p, tell } = g;
  tell('phase'); tell('phase'); tie(g, p[2], p[3]);
  assert.deepEqual([room.view(n).poll.scapegoat, room.view(n).poll.mustChoose, room.view(p[4]).poll.scapegoat], [p[1].id, false, undefined]);
  assert.equal(tell('reveal'), true); assert.equal(room.view(n).poll.scapegoat, true); tell('execute');
  assert.deepEqual([p[1].alive, p[2].alive, p[3].alive, room.view(p[4]).poll.goat], [false, true, true, true]);
  tell('phase'); tell('phase'); tie(g, p[2], p[3]);
  assert.equal(tell('reveal'), false); // ohne Bauernopfer entscheidet wieder der Erzähler

  const none = game('werewolf', 'pawn', 'villager', 'villager', 'villager', 'villager', 'villager');
  none.tell('phase'); none.tell('phase'); none.tell('vote'); none.tell('count');
  assert.equal(none.tell('reveal'), false); // ohne Stimmen auch
  const cat = game('werewolf', 'pawn', 'villager', 'villager', 'villager', 'villager', 'villager');
  cat.tell('phase'); cat.tell('phase'); cat.room.catKey = cat.p[1].key; tie(cat, cat.p[2], cat.p[3]);
  assert.equal(cat.tell('reveal') && cat.tell('execute'), true); // die Katze schützt es nicht, darf aber weitergegeben werden
  assert.deepEqual([cat.p[1].alive, cat.room.duty(cat.p[1])], [false, 'cat']);
  assert.equal(cat.pick(cat.p[1], cat.p[4]), true); assert.equal(cat.room.catKey, cat.p[4].key);
});

test('Prostituierte: auswärts vor Biss und Gift sicher, beim Werwolf stirbt sie', () => {
  const night = (host, prey, poison) => {
    const g = game('werewolf', 'escort', 'witch', 'villager', 'villager', 'villager', 'villager'), { room, p, tell, wake, pick } = g;
    tell('phase'); wake('escort'); assert.equal(pick(p[1], p[1]), false);
    if (host !== null) assert.equal(pick(p[1], p[host]), true);
    wake('werewolf'); pick(p[0], p[prey]); wake('witch'); if (poison) pick(p[2], p[poison]);
    tell('phase'); return p.map((x, i) => (x.alive ? '' : i)).join('');
  };
  assert.equal(night(null, 1), '1'); // zu Hause
  assert.equal(night(3, 1), ''); assert.equal(night(3, 1, 1), ''); // auswärts
  assert.equal(night(3, 3), '3'); // nur der Gastgeber
  assert.equal(night(0, 4), '14'); assert.equal(night(0, 1), '1');
  const g = game('werewolf', 'escort', 'witch', 'villager', 'villager', 'villager'), { p, room } = g;
  g.tell('phase'); g.wake('escort'); g.pick(p[1], p[3]); g.pick(p[1], p[3]);
  assert.equal(room.night.visit, null); // freiwillig, die Wahl lässt sich aufheben
});

test('Bots: spielen auch Buddler, Prostituierte, Möwe und Zombie', () => {
  let visits = 0;
  for (let i = 0; i < 30; i++) {
    const { room, p, tell } = botGame('digger', 'escort', 'zombie', 'gull', 'zombie', 'villager', 'villager', 'villager');
    tell('phase'); tell('phase'); p[7].alive = false; room.vote = { stage: 'done' }; room.drags = [];
    if (['digger', 'escort', 'gull', 'zombie'].some((role) => !p.some((x) => x.role === role && x.alive))) continue;
    tell('phase');
    while (room.nextStep()) { tell('wake', { role: room.nextStep() }); while (room.botMove()); assert.deepEqual(room.busyBots(), []); }
    assert.ok(room.night.dug && room.night.drops.gull && room.night.infects.size); visits += room.night.visit !== null;
  }
  assert.ok(visits);
});

test('Flugzeugträger: neutral, wählt beim Ausscheiden zwei Ziele und trifft sie gleichzeitig', () => {
  const s = fill(1).room.settings;
  assert.deepEqual([s.on.carrier, s.side.carrier, ICONS.includes('carrier'), ICONS.includes('jet')], [false, 'neutral', false, false]);
  const { room, n, p, tell, wake, pick } = game('werewolf', 'carrier', 'villager', 'villager', 'villager', 'villager', 'villager', 'villager'), [wolf, c, a, b, d] = p;
  const launch = (x) => room.act(x.id, { do: 'launch' }), jets = () => room.view(c).players.find((x) => x.id === c.id).items;
  tell('phase'); assert.equal(room.steps().includes('carrier'), false); // passiv
  assert.deepEqual([launch(c), jets()], [false, { jet1: true, jet2: true }]);
  wake('werewolf'); pick(wolf, c); tell('phase');
  assert.deepEqual([c.alive, room.view(c).task.duty, room.view(c).task.need, room.canDusk, tell('vote')], [false, 'strike', 2, false, false]);
  assert.ok(pick(c, a)); assert.equal(launch(c), false); // ein Ziel genügt nicht
  assert.ok(pick(c, b)); assert.equal(pick(c, d), false); // nicht mehr als zwei
  assert.ok(pick(c, b)); assert.ok(pick(c, wolf)); // Wahl ändern
  assert.deepEqual([room.view(n).report.aims, room.view(d).task, launch(a), a.alive, wolf.alive], [[a.id, wolf.id], null, false, true, true]);
  assert.ok(launch(c));
  assert.deepEqual([a.alive, wolf.alive, room.view(d).strike, jets(), launch(c)], [false, false, { from: c.id, to: [a.id, wolf.id], also: [] }, { jet1: false, jet2: false }, false]);
  assert.equal(room.winner(), 'village');
});

test('Flugzeugträger: hingerichtet, verzichtet, Folgen für Liebespaar, Jäger, Katze und angesteckte Ziele', () => {
  const start = (...roles) => { const g = game(...roles); g.tell('phase'); g.tell('phase'); return g; };
  const hang = (g, who) => { g.tell('vote'); g.p.filter((x) => x !== who).forEach((x) => g.pick(x, who)); g.tell('count'); g.tell('reveal'); g.tell('execute'); };
  const R = ['werewolf', 'carrier', 'hunter', 'villager', 'villager', 'villager', 'villager', 'villager'];
  const g = start(...R), [, c, h, a, b] = g.p;
  g.room.lovers = [a.key, b.key]; hang(g, c);
  assert.equal(g.room.view(c).task.duty, 'strike');
  g.pick(c, h); g.pick(c, a); assert.ok(g.room.act(c.id, { do: 'launch' }));
  assert.deepEqual([g.room.strike.also, g.room.view(h).task.duty, g.room.canDusk], [[b.key], 'drag', false]); // die verliebte Person stirbt mit, der Jäger schiesst noch
  const x = start(...R); hang(x, x.p[1]); assert.ok(x.room.act(x.p[1].id, { do: 'done' })); assert.deepEqual([x.room.canDusk, x.room.strike, x.room.act(x.p[1].id, { do: 'launch' })], [true, null, false]);
  const y = start(...R); hang(y, y.p[1]); assert.ok(y.tell('done')); assert.equal(y.room.canDusk, true); // auch der Erzähler kann abbrechen
  const k = start(...R); k.room.catKey = k.p[1].key; hang(k, k.p[1]); assert.equal(k.room.view(k.p[1]).task.duty, 'cat');
  const z = start('zombie', ...R.slice(1)); z.room.infected.add(z.p[3].key); hang(z, z.p[1]); z.pick(z.p[1], z.p[3]); z.pick(z.p[1], z.p[4]); z.room.act(z.p[1].id, { do: 'launch' });
  assert.deepEqual([z.p[3].alive, z.p[3].role, z.p[4].alive], [true, 'zombie', false]);
});

test('Flugzeugträger: Bots schlagen zu oder verzichten, alte Voreinstellungen mit vergebenen Icons laden trotzdem', () => {
  let hits = 0;
  for (let i = 0; i < 60; i++) {
    const { room, p, tell } = game('werewolf', 'carrier', 'villager', 'villager', 'villager', 'villager', 'villager');
    tell('phase'); tell('phase'); p[1].bot = true; room.kill(p[1]);
    assert.ok(room.botMove()); assert.equal(room.pending, false);
    if (room.strike) { hits++; assert.equal(p.filter((x) => !x.alive).length, 3); }
  }
  assert.ok(hits > 30 && hits < 60);
  const { room, players: [n] } = fill(1), old = structuredClone(room.settings);
  Object.assign(old.custom.custom1, { name: 'Admiral', icon: 'carrier' }); old.on.custom1 = true; delete old.on.carrier; delete old.side.carrier;
  assert.ok(room.act(n.id, { do: 'config', preset: old }));
  assert.deepEqual([room.settings.custom.custom1.name, room.settings.custom.custom1.icon, room.settings.on.custom1, room.settings.side.carrier], ['Admiral', 'star', true, 'neutral']);
});

test('Sprache: Der erste im Raum bringt sie mit, danach ändert sie nur der Erzähler vor dem Start', () => {
  assert.deepEqual([new Room('A').lang, new Room('A', 'fr').lang, new Room('A', 'xx').lang], ['de', 'fr', 'de']);
  const { room, players: [n, a] } = fill(7);
  assert.equal(room.act(a.id, { do: 'config', lang: 'en' }), false);
  assert.equal(room.act(n.id, { do: 'config', lang: 'xx' }), false);
  assert.ok(room.act(n.id, { do: 'config', lang: 'en' }));
  assert.equal(room.view(a).lang, 'en');
  assert.ok(room.act(n.id, { do: 'config', preset: null })); // Voreinstellungen lassen die Sprache in Ruhe
  assert.equal(room.lang, 'en');
});

test('Übersetzungen: Jeder Text der Seite ist in allen Sprachen da, mit denselben Platzhaltern', () => {
  const read = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8');
  const source = read('client.js'), used = new Set();
  const without = (text) => { // Werte durch {0}, {1} ersetzen, auch wenn darin wieder Vorlagen stehen
    let out = '', n = 0;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '`') return out;
      if (text[i] !== '$' || text[i + 1] !== '{') { out += text[i]; continue; }
      out += `{${n++}}`;
      for (let depth = 1, at = i + 2; ; at++) { if (text[at] === '{') depth++; if (text[at] === '}' && --depth === 0) { i = at; break; } }
    }
  };
  for (const { index } of source.matchAll(/\btr`/g)) used.add(without(source.slice(index + 3)));
  for (const [, args] of source.matchAll(/\b(?:tr|fix|fixText|hint|sure)\((.*)/g)) for (const [, text] of args.replaceAll("''", '').matchAll(/'([^']*[A-ZÄÖÜa-zäöü]{3}[^']*)'/g)) if (/^[A-ZÄÖÜ]|[äöü ]/.test(text)) used.add(text);
  const tables = source.slice(source.indexOf('const ROLE_HELP'), source.indexOf('const MIC_OFF'));
  for (const [, text] of tables.matchAll(/'([A-ZÄÖÜ][^']+)'/g)) used.add(text);
  for (const table of [ROLE_NAMES, ICON_NAMES, ITEMS]) Object.values(table).forEach((text) => used.add(text));
  const page = read('index.html').split('<main id="landing">')[1];
  for (const [, text] of page.matchAll(/(?:title|aria-label|placeholder)="([^"]+)"/g)) used.add(text);
  for (const [, text] of page.matchAll(/>\s*([^<>]*[a-zäöü]{3}[^<>]*?)\s*</g)) used.add(text);
  assert.ok(used.size > 330);
  assert.deepEqual([...used].filter((text) => !WORDS[text]), []);
  const holes = (text) => text.match(/\{\d\}/g)?.sort().join() ?? '';
  assert.deepEqual(Object.entries(WORDS).filter(([text, all]) => all.length !== 3 || all.some((one) => !one || holes(one) !== holes(text))).map(([text]) => text), []);
});
