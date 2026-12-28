import test from 'node:test';
import assert from 'node:assert/strict';
import { Room, deck, MAX_PLAYERS } from '../game.js';

const fill = (n) => {
  const room = new Room('T');
  const players = Array.from({ length: n }, (_, i) => room.add({ name: `S${i}`, token: `tok${i}` }));
  return { room, players };
};
const roleSeen = (room, viewer, p) => room.view(viewer).players.find((x) => x.id === p.id).role;

test('höchstens 11 Personen im Raum, der erste ist Erzähler', () => {
  const { room, players } = fill(MAX_PLAYERS);
  assert.equal(room.add({ name: 'zu viel', token: 'x' }), 'full');
  assert.equal(room.narratorId, players[0].id);
});

test('Kartenstapel passt immer zur Spielerzahl', () => {
  for (let n = 6; n <= 10; n++) {
    const d = deck(n);
    assert.equal(d.length, n);
    const wolves = d.filter((r) => r === 'werewolf').length;
    assert.ok(wolves >= 1 && wolves < n / 2);
    assert.equal(d.filter((r) => r === 'seer').length, 1);
  }
});

test('nur der Erzähler steuert, und erst ab 7 Personen im bereiten Raum', () => {
  const { room, players: [n, a] } = fill(6);
  assert.equal(room.act(n.id, { do: 'ready' }), false);
  room.add({ name: 'D', token: 'd' });
  assert.equal(room.act(a.id, { do: 'ready' }), false);
  assert.equal(room.act(n.id, { do: 'start' }), false);
  assert.equal(room.act(n.id, { do: 'ready' }), true);
  assert.equal(room.act(n.id, { do: 'start' }), true);
  assert.equal(room.phase, 'night');
});

test('geheime Rollen bleiben geheim', () => {
  const { room, players: [n, w1, w2, s, v] } = fill(7);
  room.act(n.id, { do: 'ready' });
  room.act(n.id, { do: 'start' });
  w1.role = w2.role = 'werewolf'; s.role = 'seer'; v.role = 'villager';
  assert.equal(roleSeen(room, w1, w2), 'werewolf');
  assert.equal(roleSeen(room, w1, s), null);
  assert.equal(roleSeen(room, v, w1), null);
  assert.equal(roleSeen(room, s, s), 'seer');
  assert.equal(roleSeen(room, n, w1), 'werewolf');
  assert.equal(roleSeen(room, v, n), 'narrator');
  room.act(n.id, { do: 'alive', id: w1.id });
  assert.equal(roleSeen(room, v, w1), 'werewolf');
  assert.ok(!JSON.stringify(room.view(v)).includes('tok'));
});

test('Tag und Nacht wechseln, Runde zählt pro Nacht', () => {
  const { room, players: [n] } = fill(7);
  room.act(n.id, { do: 'ready' });
  room.act(n.id, { do: 'start' });
  room.act(n.id, { do: 'phase' });
  assert.deepEqual([room.phase, room.round], ['day', 1]);
  room.act(n.id, { do: 'phase' });
  assert.deepEqual([room.phase, room.round], ['night', 2]);
});

test('Rückkehrer behalten Platz, Rolle und Erzähleramt, auch im vollen Raum', () => {
  const { room, players } = fill(11);
  room.act(players[0].id, { do: 'ready' });
  room.act(players[0].id, { do: 'start' });
  const role = players[3].role;
  players[3].online = false;
  const back = room.add({ name: 'S3', token: 'tok3' });
  assert.equal(back.role, role);
  assert.equal(room.players.indexOf(back), 3);
  const n = room.add({ name: 'S0', token: 'tok0' });
  assert.equal(room.narratorId, n.id);
  assert.equal(room.players.length, 11);
});

test('verlorener Erzähler führt zurück in die Lobby', () => {
  const { room, players: [n, a] } = fill(7);
  room.act(n.id, { do: 'ready' });
  room.act(n.id, { do: 'start' });
  room.remove(n.id);
  assert.equal(room.phase, 'lobby');
  assert.equal(room.narratorId, a.id);
  assert.equal(a.role, null);
});

test('bereiter Raum ist zu, bis er wieder geöffnet wird', () => {
  const { room, players: [n] } = fill(7);
  room.act(n.id, { do: 'ready' });
  assert.equal(room.add({ name: 'neu', token: 'z' }), 'locked');
  assert.equal(typeof room.add({ name: 'S3', token: 'tok3' }), 'object');
  room.act(n.id, { do: 'ready' });
  assert.equal(typeof room.add({ name: 'neu', token: 'z' }), 'object');
});

test('sinkt die Zahl unter 7, öffnet sich der Raum von selbst', () => {
  const { room, players: [n, a] } = fill(7);
  room.act(n.id, { do: 'ready' });
  room.remove(a.id);
  assert.equal(room.ready, false);
});

test('Wecken: nur eine Rolle zugleich, Schlafende erfahren nichts, der Tag beendet alles', () => {
  const { room, players: [n, w1, w2, s, v, x] } = fill(7);
  room.act(n.id, { do: 'ready' });
  room.act(n.id, { do: 'start' });
  for (const p of room.players.slice(1)) p.role = 'villager';
  w1.role = w2.role = 'werewolf'; s.role = 'seer';
  const awake = (viewer) => room.view(viewer).players.filter((p) => p.awake).map((p) => p.id);
  room.act(n.id, { do: 'wake', role: 'werewolf' });
  assert.deepEqual(awake(n), [w1.id, w2.id]);
  assert.deepEqual(awake(w1), [w1.id, w2.id]);
  assert.deepEqual(awake(v), []);
  assert.equal(room.act(w1.id, { do: 'wake', id: v.id }), false);
  room.act(n.id, { do: 'wake', role: 'seer' });
  assert.deepEqual(awake(n), [s.id]);
  room.act(n.id, { do: 'wake', id: x.id });
  assert.deepEqual(awake(n), [s.id, x.id]);
  room.act(n.id, { do: 'alive', id: s.id });
  assert.deepEqual(awake(n), [x.id]);
  assert.equal(room.act(n.id, { do: 'wake', id: s.id }), false);
  room.act(n.id, { do: 'phase' });
  assert.deepEqual(awake(n), []);
  assert.equal(room.act(n.id, { do: 'wake', role: 'seer' }), false);
});
