import { Mesh } from './rtc.js';
import { frameSvg, ROLE_NAMES } from './frames.js';

const $ = (id) => document.getElementById(id);
const ROLE_HELP = {
  werewolf: 'Nachts wählt ihr Wölfe gemeinsam ein Opfer. Tagsüber lässt du dir nichts anmerken.',
  seer: 'Jede Nacht zeigt dir der Erzähler, ob eine Person zu den Werwölfen gehört.',
  doctor: 'Jede Nacht darfst du eine Person vor den Werwölfen schützen.',
  villager: 'Finde tagsüber heraus, wer die Werwölfe sind, und überzeuge das Dorf.',
};

let ws = null;
let mesh = null;
let myId = null;
let shareBase = location.origin;
let room = null;
let mic = null;           // eigene Audiospur
let cam = null;           // eigene Videospur
let micOn = false;
let audioCtx = null;
const seats = new Map();  // id -> Platz mit Video, Ton und Pegelmessung
const empties = [];
const wakeButtons = [['werewolf', 'Werwölfe'], ['seer', 'Seher'], ['doctor', 'Arzt']].map(([role, label]) => {
  const btn = make('button', '', $('wakeBar'));
  btn.type = 'button';
  btn.textContent = label;
  btn.dataset.wake = role;
  btn.onclick = () => act('wake', { role: btn.getAttribute('aria-pressed') === 'true' ? null : role });
  return btn;
});

// ---------- Himmel ----------

document.querySelector('.stars').innerHTML = Array.from({ length: 90 }, () =>
  `<circle cx="${Math.random() * 1600}" cy="${Math.random() * 620}" r="${0.8 + Math.random() * 1.8}" opacity="${0.4 + Math.random() * 0.6}"/>`).join('');
$('rays').innerHTML = Array.from({ length: 16 }, (_, i) =>
  `<path d="M44 14L50 1L56 14z" transform="rotate(${i * 22.5} 50 50)"/>`).join('');

// ---------- Eintritt ----------

const params = new URLSearchParams(location.search);
$('room').value = (params.get('raum') || randomCode()).toUpperCase();
$('name').value = localStorage.getItem('name') ?? '';
// Erkennt dich nach einem Neuladen wieder, damit du Platz und Rolle behältst.
const token = sessionStorage.getItem('token') ?? crypto.randomUUID();
sessionStorage.setItem('token', token);

function randomCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => letters[n % 24]).join('');
}

const VIDEO = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 20, max: 24 }, facingMode: 'user' };
const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

async function capture(constraints) {
  if (!navigator.mediaDevices) throw new Error('unsupported');
  const stream = await navigator.mediaDevices.getUserMedia(constraints);
  for (const track of stream.getTracks()) {
    if (track.kind === 'audio') { mic = track; micOn = true; } else cam = track;
    track.onended = () => { // Gerät ausgesteckt oder Freigabe entzogen
      if (track === mic) { mic = null; micOn = false; mesh?.setTrack('audio', null); }
      if (track === cam) { cam = null; mesh?.setTrack('video', null); }
      mediaChanged();
    };
  }
}

function mediaError(err, what) {
  if (err.message === 'unsupported') return 'Dieser Browser gibt Kamera und Mikrofon nur über https:// frei.';
  if (err.name === 'NotAllowedError') return `${what}: Zugriff blockiert. Erlaube ihn über das Symbol in der Adresszeile.`;
  if (err.name === 'NotFoundError') return `${what}: kein Gerät gefunden.`;
  if (err.name === 'NotReadableError') return `${what}: wird schon von einem anderen Programm benutzt.`;
  return `${what}: konnte nicht gestartet werden.`;
}

$('mediaBtn').onclick = async () => {
  $('mediaBtn').disabled = true;
  $('mediaNote').textContent = '';
  try {
    await capture({ video: VIDEO, audio: AUDIO });
  } catch {
    // Zusammen ging es nicht: einzeln versuchen, damit eines von beiden reicht.
    const notes = [];
    await capture({ audio: AUDIO }).catch((e) => notes.push(mediaError(e, 'Mikrofon')));
    await capture({ video: VIDEO }).catch((e) => notes.push(mediaError(e, 'Kamera')));
    $('mediaNote').textContent = [...new Set(notes)].join(' ');
  }
  $('mediaBtn').disabled = false;
  if (cam) {
    $('preview').srcObject = new MediaStream([cam]);
    $('preview').hidden = false;
    $('mediaBtn').hidden = true;
  } else if (mic) {
    $('mediaBtn').textContent = 'Mikrofon ist an. Kamera nochmals versuchen';
  }
};

$('joinForm').onsubmit = (e) => {
  e.preventDefault();
  $('joinError').textContent = '';
  const name = $('name').value.trim();
  if (!name) { $('joinError').textContent = 'Gib einen Namen ein.'; return; }
  localStorage.setItem('name', name);
  // Der Klick erlaubt dem Browser die Tonausgabe.
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  connect(name, $('room').value.toUpperCase());
};

// ---------- Verbindung ----------

function connect(name, code) {
  ws?.close();
  const socket = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  socket.onopen = () => send({ t: 'join', name, room: code, token, mic: micOn, cam: !!cam });
  socket.onmessage = (e) => { if (socket === ws) handle(JSON.parse(e.data)); };
  socket.onclose = () => {
    if (socket !== ws) return;
    if (myId === null) {
      $('joinError').textContent ||= 'Der Spielserver ist nicht erreichbar.';
    } else {
      $('lost').hidden = false;
      $('reloadBtn').focus();
    }
  };
}

function send(msg) {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}
const act = (what, extra) => send({ t: 'act', do: what, ...extra });

// Ohne Nachrichten der Spieler würde ein Gratis-Hoster den Server mitten in der Partie schlafen legen.
setInterval(() => send({ t: 'ping' }), 60_000);

function handle(msg) {
  switch (msg.t) {
    case 'refused':
      $('joinError').textContent = msg.why === 'locked'
        ? 'Dieser Raum ist bereit gemeldet und nimmt niemanden mehr auf. Der Erzähler kann ihn wieder öffnen.'
        : 'Dieser Raum ist voll. Wähle einen anderen Raum.';
      break;
    case 'welcome': enter(msg); break;
    case 'room': updateRoom(msg); break;
    case 'sig': mesh.receive(msg.from, msg.data); break;
  }
}

function enter(msg) {
  myId = msg.id;
  shareBase = msg.share ?? location.origin;
  history.replaceState(null, '', `?raum=${msg.room}`);
  $('preview').srcObject = null;
  $('landing').hidden = true;
  $('game').hidden = false;
  mesh = new Mesh({
    ice: msg.ice,
    signal: (to, data) => send({ t: 'sig', to, data }),
    onTrack: attachTrack,
    onState: (id, state) => {
      const seat = seats.get(id);
      if (!seat) return;
      seat.link = state === 'connected' ? '' : state === 'failed' ? 'kein Bild/Ton' : 'verbindet';
      showState(id);
    },
  });
  mesh.tracks = { audio: mic, video: cam };
  msg.peers.forEach((id) => mesh.connect(id));
  mediaChanged();
}

$('reloadBtn').onclick = () => location.reload();

// ---------- Raum ----------

const player = (id) => room?.players.find((p) => p.id === id);

function updateRoom(msg) {
  const oldRole = player(myId)?.role;
  room = msg;
  const me = player(myId);
  const isNarrator = msg.narrator === myId;
  const inGame = msg.phase !== 'lobby';
  const night = msg.phase === 'night';
  document.body.dataset.phase = msg.phase;

  const ids = new Set(msg.players.map((p) => p.id));
  for (const [id, seat] of seats) {
    if (ids.has(id)) continue;
    mesh.close(id);
    seat.audio.srcObject = null;
    seat.source?.disconnect();
    seat.el.remove();
    seats.delete(id);
  }
  for (const p of msg.players) updateSeat(p, isNarrator, inGame);
  arrange();

  const count = msg.players.length;
  const missing = msg.min - count;
  $('narratorBar').hidden = !isNarrator;
  $('readyBtn').hidden = inGame;
  $('readyBtn').disabled = !msg.ready && missing > 0;
  $('readyBtn').textContent = msg.ready ? 'Raum wieder öffnen' : 'Raum bereit melden';
  $('readyBtn').classList.toggle('primary', !msg.ready);
  $('startBtn').hidden = inGame || !msg.ready;
  $('phaseBtn').hidden = $('endBtn').hidden = !inGame;
  $('phaseBtn').textContent = night ? 'Tag anbrechen' : 'Nacht einläuten';
  $('linkBtn').hidden = msg.ready;
  $('wakeBar').hidden = !night;
  for (const btn of wakeButtons) {
    const group = msg.players.filter((p) => p.role === btn.dataset.wake && p.alive);
    btn.disabled = group.length === 0;
    btn.setAttribute('aria-pressed', group.length > 0 && group.every((p) => p.awake));
  }

  const boss = player(msg.narrator)?.name;
  const awake = msg.players.filter((p) => p.awake).map((p) => p.name);
  let text;
  if (night) {
    text = `Nacht ${msg.round}: ` + (isNarrator
      ? (awake.length ? `Wach: ${awake.join(', ')}` : 'Das Dorf schläft')
      : me?.awake ? 'Du bist wach' : 'Du schläfst');
  } else if (inGame) text = `Tag ${msg.round}: Das Dorf berät sich`;
  else if (msg.ready) text = `Raum bereit mit ${count} Personen. ` + (isNarrator ? 'Du kannst die Rollen verteilen.' : `${boss} verteilt gleich die Rollen.`);
  else if (!isNarrator) text = `${count} von ${msg.max} im Raum. ${boss} erzählt.`;
  else if (missing > 0) text = `Du erzählst. ${missing === 1 ? 'Es fehlt noch 1 Person' : `Es fehlen noch ${missing} Personen`}.`;
  else text = `${count} von ${msg.max} im Raum. Melde den Raum bereit, sobald alle da sind.`;
  $('status').textContent = text;

  if (!inGame || isNarrator) $('card').hidden = true;
  else if (me?.role !== oldRole && ROLE_HELP[me?.role]) showCard(me.role);
}

// Nachts sieht und hört man nur den Erzähler und, wenn man selbst wach ist, die anderen Wachen.
function hiddenFromMe(p) {
  if (room.phase !== 'night' || p.id === myId || p.id === room.narrator || myId === room.narrator) return false;
  return !(player(myId)?.awake && p.awake);
}

// ---------- Sitzordnung ----------

const RATIO = 16 / 9;

// Tagesplätze als [Spalte, Zeile]. Der Erzähler sitzt immer in der Mitte.
function daySeats(others) {
  const mid = [1.5, 1];
  const top = [[0, 0], [1, 0], [2, 0], [3, 0]], sides = [[0, 1], [3, 1]];
  if (others >= 10) return { cols: 4, mid, spots: [...top, ...sides, [0, 2], [1, 2], [2, 2], [3, 2]] };
  if (others === 9) return { cols: 4, mid, spots: [...top, ...sides, [0.5, 2], [1.5, 2], [2.5, 2]] };
  // 8 Spieler: volles 3 x 3. Bei 7 bleibt unten Mitte leer, bei 6 auch oben Mitte.
  return { cols: 3, mid: [1, 1], spots: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2], [1, 0], [1, 2]].slice(0, others) };
}

function put(el, x, y, w) {
  el.style.width = `${w}px`;
  el.style.height = `${w / RATIO}px`;
  el.style.transform = `translate(${x}px, ${y}px)`;
}

function arrange() {
  if (!room) return;
  const grid = $('grid');
  const phone = innerWidth <= 700;
  const W = grid.clientWidth, view = grid.parentElement.clientHeight - $('foot').offsetHeight;
  const gap = phone ? 22 : Math.min(38, Math.max(20, innerHeight * 0.036));
  const others = room.players.filter((p) => p.id !== room.narrator);
  const narrator = seats.get(room.narrator)?.el;
  // Solange der Raum offen ist, stehen alle Plätze da. Bereit gemeldet, bleiben nur die besetzten.
  const total = room.ready ? others.length : room.max - 1;
  while (empties.length < total - others.length) empties.push(makeEmpty());
  empties.forEach((el, i) => { el.hidden = phone || i >= total - others.length; });

  const { cols, mid, spots } = daySeats(total);
  const pad = 16;
  let H = view - 2 * pad;
  const w = Math.min((W - 60 - (cols - 1) * gap) / cols, ((H - 2 * gap) / 3) * RATIO);
  const h = w / RATIO;
  const place = ([c, r]) => [(W - cols * w - (cols - 1) * gap) / 2 + c * (w + gap), pad + (H - 3 * h - 2 * gap) / 2 + r * (h + gap)];

  if (room.phase === 'night') {
    grid.style.height = '';
    nightSeats({ W, H, pad, gap: phone ? 14 : gap, others, narrator, mid, spots, dayWidth: phone ? W * 0.4 : w, phone });
    return;
  }
  if (phone) { // Hochformat: Erzähler oben, darunter immer zwei nebeneinander
    const pw = (W - 28 - gap) / 2, ph = pw / RATIO;
    if (narrator) put(narrator, (W - pw) / 2, pad, pw);
    others.forEach((p, i) => put(seats.get(p.id).el, 14 + (i % 2) * (pw + gap), pad + (1 + Math.floor(i / 2)) * (ph + gap), pw));
    grid.style.height = `${pad * 2 + (1 + Math.ceil(others.length / 2)) * (ph + gap)}px`;
    return;
  }
  grid.style.height = '';
  if (narrator) put(narrator, ...place(mid), w);
  others.forEach((p, i) => put(seats.get(p.id).el, ...place(spots[i]), w));
  empties.slice(0, total - others.length).forEach((el, i) => put(el, ...place(spots[others.length + i]), w));
}

// Nachts rücken alle an den linken oder rechten Rand, Wache kommen in die Mitte.
function nightSeats({ W, H, pad, gap, others, narrator, mid, spots, dayWidth, phone }) {
  const sides = [[], []];
  const byRow = others.map((p, i) => ({ p, c: spots[i][0], r: spots[i][1] })).sort((a, b) => a.r - b.r || a.c - b.c);
  for (const s of byRow) if (s.c !== mid[0]) sides[s.c < mid[0] ? 0 : 1].push(s);
  for (const s of byRow) if (s.c === mid[0]) sides[sides[0].length <= sides[1].length ? 0 : 1].push(s);
  const rows = Math.max(sides[0].length, sides[1].length, 1);
  const edge = phone ? 8 : 26;
  const ew = Math.min(W * (phone ? 0.27 : 0.18), ((H - (rows - 1) * gap) / rows) * RATIO), eh = ew / RATIO;
  sides.forEach((list, side) => {
    list.sort((a, b) => a.r - b.r);
    const y0 = pad + (H - list.length * eh - (list.length - 1) * gap) / 2;
    // Der Platz einer wachen Person bleibt frei, damit sich niemand sonst bewegt.
    list.forEach((s, i) => { if (!s.p.awake) put(seats.get(s.p.id).el, side ? W - edge - ew : edge, y0 + i * (eh + gap), ew); });
  });

  const awake = others.filter((p) => p.awake);
  const x0 = edge + ew + gap, room4 = W - 2 * x0;
  if (!awake.length) {
    const nw = Math.min(dayWidth, room4);
    if (narrator) put(narrator, (W - nw) / 2, pad + (H - nw / RATIO) / 2, nw);
    return;
  }
  const nw = Math.min(dayWidth * 0.62, room4), nh = nw / RATIO;
  if (narrator) put(narrator, (W - nw) / 2, pad + H - nh, nw);
  const free = H - nh - gap * 1.4;
  let best = { w: 0 };
  for (let cols = 1; cols <= awake.length; cols++) {
    const lines = Math.ceil(awake.length / cols);
    const w = Math.min((room4 - (cols - 1) * gap) / cols, ((free - (lines - 1) * gap) / lines) * RATIO, phone ? W : dayWidth * 1.35);
    if (w > best.w) best = { w, cols, lines };
  }
  const { w, cols, lines } = best, h = w / RATIO;
  awake.forEach((p, i) => {
    const line = Math.floor(i / cols);
    const inLine = line === lines - 1 ? awake.length - line * cols : cols;
    put(seats.get(p.id).el,
      (W - inLine * w - (inLine - 1) * gap) / 2 + (i % cols) * (w + gap),
      pad + (free - lines * h - (lines - 1) * gap) / 2 + line * (h + gap), w);
  });
}

// Beim Ändern der Fenstergrösse sofort umsetzen statt gleiten.
let still = 0;
addEventListener('resize', () => {
  $('grid').classList.add('still');
  arrange();
  clearTimeout(still);
  still = setTimeout(() => $('grid').classList.remove('still'), 150);
});

function showCard(role) {
  const name = document.createElement('b');
  name.textContent = ROLE_NAMES[role];
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'primary';
  ok.textContent = 'Verstanden';
  ok.onclick = () => { $('card').hidden = true; };
  $('card').replaceChildren('Du bist', name, ROLE_HELP[role], document.createElement('br'), ok);
  $('card').hidden = false;
}

// ---------- Plätze ----------

function make(tag, cls, parent) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  parent?.append(el);
  return el;
}

function makeEmpty() {
  const el = make('div', 'seat empty', $('grid'));
  make('div', 'screen', el);
  make('div', 'frame', el).innerHTML = frameSvg('unknown');
  make('div', 'name', el).textContent = 'Freier Platz';
  return el;
}

function getSeat(id) {
  let seat = seats.get(id);
  if (seat) return seat;
  const el = make('div', 'seat', $('grid'));
  const screen = make('div', 'screen', el);
  const initial = make('div', 'initial', screen);
  const video = make('video', '', screen);
  Object.assign(video, { muted: true, autoplay: true, playsInline: true });
  const audio = make('audio', '', el);
  audio.autoplay = true;
  const frame = make('div', 'frame', el);
  const role = make('div', 'role', el);
  const name = make('div', 'name', el);
  const state = make('div', 'state', el);
  const tools = make('div', 'tools', el);

  const roleSelect = make('select', '', tools);
  for (const key of ['villager', 'werewolf', 'seer', 'doctor']) roleSelect.add(new Option(ROLE_NAMES[key], key));
  roleSelect.onchange = () => act('role', { id, role: roleSelect.value });
  const wakeBtn = make('button', '', tools);
  wakeBtn.onclick = () => act('wake', { id });
  const aliveBtn = make('button', '', tools);
  aliveBtn.onclick = () => act('alive', { id });
  const narratorBtn = make('button', '', tools);
  narratorBtn.textContent = 'Erzählen lassen';
  narratorBtn.onclick = () => act('narrator', { id });
  const muteBtn = make('button', '', tools);
  muteBtn.textContent = 'Ton aus';
  muteBtn.onclick = () => {
    seat.muted = !seat.muted;
    muteBtn.classList.toggle('on', seat.muted);
    muteBtn.textContent = seat.muted ? 'Ton an' : 'Ton aus';
    audio.muted = seat.muted || seat.hidden;
  };
  for (const b of [wakeBtn, aliveBtn, narratorBtn, muteBtn]) b.type = 'button';

  seat = { el, initial, video, audio, frame, role, name, state, roleSelect, wakeBtn, aliveBtn, narratorBtn, muteBtn, link: '', muted: false, hidden: false, shown: null, analyser: null, source: null, talkUntil: 0 };
  seats.set(id, seat);
  return seat;
}

function updateSeat(p, isNarrator, inGame) {
  const seat = getSeat(p.id);
  const { el } = seat;
  el.dataset.role = p.role ?? 'unknown';
  el.classList.toggle('me', p.id === myId);
  el.classList.toggle('cam', p.cam);
  el.classList.toggle('dead', !p.alive);
  el.classList.toggle('offline', !p.online);
  el.classList.toggle('awake', p.awake);
  seat.hidden = hiddenFromMe(p);
  el.classList.toggle('asleep', seat.hidden);
  seat.audio.muted = seat.muted || seat.hidden;
  if (seat.shown !== el.dataset.role) {
    seat.shown = el.dataset.role;
    seat.frame.innerHTML = frameSvg(seat.shown);
  }
  seat.role.textContent = ROLE_NAMES[p.role] ?? (inGame ? 'Unbekannt' : '');
  seat.name.textContent = p.name;
  seat.initial.textContent = p.name[0].toUpperCase();
  const other = p.id !== myId;
  const plays = inGame && isNarrator && other;
  seat.roleSelect.hidden = !plays;
  seat.roleSelect.ariaLabel = `Rolle von ${p.name}`;
  if (p.role in ROLE_NAMES) seat.roleSelect.value = p.role;
  seat.wakeBtn.hidden = !plays || room.phase !== 'night' || !p.alive;
  seat.wakeBtn.textContent = p.awake ? 'Einschlafen' : 'Wecken';
  seat.aliveBtn.hidden = !plays;
  seat.aliveBtn.textContent = p.alive ? 'Ausscheiden' : 'Zurückholen';
  seat.narratorBtn.hidden = inGame || !isNarrator || !other;
  seat.muteBtn.hidden = !other || seat.hidden;
  showState(p.id);
}

function showState(id) {
  const p = player(id), seat = seats.get(id);
  if (p && seat) seat.state.textContent = !p.online ? 'getrennt' : seat.hidden ? 'schläft' : seat.link || (p.mic ? '' : 'stumm');
}

function attachTrack(id, track) {
  const seat = getSeat(id);
  const stream = new MediaStream([track]);
  if (track.kind === 'video') {
    seat.video.srcObject = stream;
    seat.video.play().catch(() => {});
  } else {
    seat.audio.srcObject = stream;
    seat.audio.play().catch(() => {
      $('hint').textContent = 'Tippe irgendwo, um den Ton einzuschalten.';
    });
    measure(seat, stream);
  }
}

// Am Handy gibt es kein Darüberfahren: Antippen öffnet die Knöpfe einer Kachel.
addEventListener('click', (e) => {
  const hit = e.target.closest('.seat');
  for (const { el } of seats.values()) el.classList.toggle('open', el === hit);
});

addEventListener('pointerdown', () => {
  if (myId === null) return;
  audioCtx?.resume();
  for (const { audio } of seats.values()) if (audio.srcObject && audio.paused) audio.play().catch(() => {});
  if ($('hint').textContent.startsWith('Tippe')) $('hint').textContent = '';
});

function measure(seat, stream) {
  seat.source?.disconnect();
  seat.source = audioCtx.createMediaStreamSource(stream);
  seat.analyser = audioCtx.createAnalyser();
  seat.analyser.fftSize = 512;
  seat.source.connect(seat.analyser);
}

const samples = new Uint8Array(512);
setInterval(() => {
  const now = performance.now();
  for (const [id, seat] of seats) {
    if (!seat.analyser) continue;
    seat.analyser.getByteTimeDomainData(samples);
    let sum = 0;
    for (const s of samples) sum += (s - 128) ** 2;
    if (Math.sqrt(sum / samples.length) > 4 && player(id)?.mic) seat.talkUntil = now + 350;
    seat.el.classList.toggle('talk', now < seat.talkUntil && !seat.hidden);
  }
}, 100);

// ---------- Knöpfe ----------

function mediaChanged() {
  if (myId === null) return;
  const seat = getSeat(myId);
  seat.video.srcObject = cam ? new MediaStream([cam]) : null;
  if (mic && seat.micTrack !== mic) { seat.micTrack = mic; measure(seat, new MediaStream([mic])); }
  $('micBtn').setAttribute('aria-pressed', micOn);
  $('camBtn').setAttribute('aria-pressed', !!cam);
  send({ t: 'media', mic: micOn, cam: !!cam });
}

$('micBtn').onclick = async () => {
  $('hint').textContent = '';
  if (mic) {
    micOn = !micOn;
    mic.enabled = micOn;
  } else {
    $('micBtn').disabled = true;
    try {
      await capture({ audio: AUDIO });
      mesh.setTrack('audio', mic);
    } catch (e) { $('hint').textContent = mediaError(e, 'Mikrofon'); }
    $('micBtn').disabled = false;
  }
  mediaChanged();
};

$('camBtn').onclick = async () => {
  $('hint').textContent = '';
  if (cam) {
    cam.stop(); // Kameralicht geht aus
    cam = null;
    mesh.setTrack('video', null);
  } else {
    $('camBtn').disabled = true;
    try {
      await capture({ video: VIDEO });
      mesh.setTrack('video', cam);
    } catch (e) { $('hint').textContent = mediaError(e, 'Kamera'); }
    $('camBtn').disabled = false;
  }
  mediaChanged();
};

$('linkBtn').onclick = async () => {
  const link = `${shareBase}/${location.search}`;
  try {
    await navigator.clipboard.writeText(link);
    $('linkBtn').textContent = 'Link kopiert';
    setTimeout(() => { $('linkBtn').textContent = 'Einladen'; }, 1500);
  } catch {
    $('hint').textContent = link;
  }
};
$('readyBtn').onclick = () => act('ready');
$('startBtn').onclick = () => act('start');
$('phaseBtn').onclick = () => act('phase');
let endTimer = 0;
$('endBtn').onclick = () => { // zweiter Klick bestätigt
  clearTimeout(endTimer);
  if ($('endBtn').classList.toggle('sure')) {
    $('endBtn').textContent = 'Wirklich beenden?';
    endTimer = setTimeout(resetEnd, 3000);
  } else {
    act('end');
    resetEnd();
  }
};
function resetEnd() {
  $('endBtn').classList.remove('sure');
  $('endBtn').textContent = 'Partie beenden';
}
