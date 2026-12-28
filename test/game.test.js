import test from 'node:test';
import assert from 'node:assert/strict';
import { Room, deck, MAX_PLAYERS } from '../game.js';

const fill = (n) => {
  const room = new Room('T');
  const players = Array.from({ length: n }, (_, i) => room.add({ name: `S${i}`, token: `tok${i}` }));
  return { room, players };
};
// Gestartete Partie mit festen Rollen. n = Erzähler, danach die Spieler in dieser Reihenfolge.
const game = (...roles) => {
  const { room, players } = fill(roles.length + 1);
  const n = players[0];
  const tell = (what, extra) => room.act(n.id, { do: what, ...extra });
  tell('ready'); tell('deal'); tell('start');
  players.slice(1).forEach((p, i) => { p.role = roles[i]; });
  const wake = (role) => tell('wake', { role });
  const pick = (a, b) => room.act(a.id, { do: 'pick', id: b.id });
  return { room, n, p: players.slice(1), tell, wake, pick };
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
  tell('phase'); wake('werewolf');
  assert.deepEqual(awake(n), [p[0].id, p[1].id]);
  assert.deepEqual(awake(p[0]), [p[0].id, p[1].id]);
  assert.deepEqual(awake(p[7]), []);
  assert.equal(pick(p[2], p[0]), false); // Seherin schläft
  wake('seer');
  assert.deepEqual(awake(n), [p[2].id]);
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
  const { room, p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('seer');
  assert.equal(pick(p[2], p[2]), false);
  pick(p[2], p[5]);
  assert.deepEqual(room.view(p[2]).task.seen, { id: p[5].id, side: 'neutral' });
  assert.equal(pick(p[2], p[0]), false);
  tell('phase'); tell('phase'); wake('seer'); pick(p[2], p[0]);
  assert.equal(room.view(p[2]).task.seen.side, 'evil');
});

test('Hexe: jeder Trank einmal pro Spiel', () => {
  const { room, p, tell, wake, pick } = game(...ALL);
  const heal = () => room.act(p[3].id, { do: 'heal' });
  tell('phase'); wake('witch');
  assert.equal(heal(), false); // noch kein Opfer
  wake('werewolf'); pick(p[0], p[7]);
  wake('witch');
  assert.equal(room.view(p[3]).task.victim, p[7].id);
  assert.equal(heal(), true);
  pick(p[3], p[6]);
  tell('phase');
  assert.deepEqual([p[7].alive, p[6].alive], [true, false]);
  tell('phase'); wake('werewolf'); pick(p[0], p[7]); wake('witch');
  assert.equal(room.view(p[3]).task.victim, null);
  assert.equal(heal(), false);
  assert.equal(pick(p[3], p[1]), false);
});

test('Arzt: schützt vor den Werwölfen, nicht zweimal nacheinander dieselbe Person', () => {
  const { p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('doctor'); assert.equal(pick(p[6], p[6]), true);
  wake('werewolf'); pick(p[0], p[6]); tell('phase');
  assert.equal(p[6].alive, true);
  tell('phase'); wake('doctor');
  assert.equal(pick(p[6], p[6]), false);
  tell('phase'); tell('phase'); wake('doctor');
  assert.equal(pick(p[6], p[6]), true);
});

test('Jäger: reisst genau eine Person mit, auch nach dem Tod in der Nacht', () => {
  const { room, p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('werewolf'); pick(p[0], p[4]); tell('phase');
  assert.equal(room.view(p[4]).task.duty, 'hunter');
  assert.equal(room.view(p[7]).task, null);
  assert.equal(pick(p[4], p[0]), true);
  assert.equal(p[0].alive, false);
  assert.equal(pick(p[4], p[1]), false);
});

test('Amor: genau zwei, Paar erfährt es beim Wecken, stirbt gemeinsam, Jäger im Paar schiesst noch', () => {
  const { room, p, tell, wake, pick } = game(...ALL);
  tell('phase'); wake('cupid');
  pick(p[5], p[0]);
  assert.equal(wake('lovers'), false);
  pick(p[5], p[4]);
  assert.equal(pick(p[5], p[7]), false);
  assert.equal(room.view(p[0]).partner, null);
  assert.equal(wake('lovers'), true);
  assert.equal(room.view(p[0]).partner, p[4].id);
  assert.equal(room.view(p[7]).partner, null);
  assert.equal(pick(p[0], p[7]), false); // als Verliebter wach, nicht als Werwolf
  wake('cupid');
  assert.equal(pick(p[5], p[0]), false);
  tell('phase'); tell('alive', { id: p[0].id });
  assert.deepEqual([p[0].alive, p[4].alive], [false, false]);
  assert.equal(room.view(p[4]).task.duty, 'hunter');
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
