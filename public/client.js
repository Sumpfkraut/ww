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
    case 'full':
      $('joinError').textContent = 'Dieser Raum ist mit 12 Personen voll. Wähle einen anderen Raum.';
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

  const count = msg.players.length;
  const { cols, middle, places } = seating(count);
  $('grid').style.setProperty('--cols', cols);
  const free = [...places];
  for (const p of msg.players) {
    updateSeat(p, isNarrator, inGame);
    sit(seats.get(p.id).el, p.id === msg.narrator ? middle : free.shift(), cols);
  }
  while (empties.length < free.length) empties.push(makeEmpty());
  empties.forEach((el, i) => {
    el.hidden = i >= free.length;
    if (i < free.length) sit(el, free[i], cols);
  });

  const missing = msg.min - count;
  $('narratorBar').hidden = !isNarrator;
  $('startBtn').hidden = inGame;
  $('startBtn').disabled = missing > 0;
  $('phaseBtn').hidden = $('endBtn').hidden = !inGame;
  $('phaseBtn').textContent = msg.phase === 'night' ? 'Tag anbrechen' : 'Nacht einläuten';
  const boss = player(msg.narrator)?.name;
  $('status').textContent = msg.phase === 'night' ? `Nacht ${msg.round}: Das Dorf schläft`
    : msg.phase === 'day' ? `Tag ${msg.round}: Das Dorf berät sich`
      : isNarrator
        ? (missing > 0 ? `Du erzählst. ${missing === 1 ? 'Es fehlt noch 1 Person' : `Es fehlen noch ${missing} Personen`}.` : `${msg.players.length} von 12 im Raum. Du kannst die Rollen verteilen.`)
        : `${msg.players.length} von 12 im Raum. ${boss} erzählt und verteilt die Rollen.`;

  if (!inGame || isNarrator) $('card').hidden = true;
  else if (me?.role !== oldRole && ROLE_HELP[me?.role]) showCard(me.role);
}

// Plätze im Raster, von links oben gezählt. Der Erzähler sitzt immer in der Mitte.
// 9 Personen füllen 3 x 3. Bei 8 bleibt unten Mitte leer, bei 7 auch oben Mitte.
// Die Reihenfolge sorgt dafür, dass niemand umziehen muss, wenn die 8. oder 9. Person kommt.
function seating(count) {
  if (count <= 9) return { cols: 3, middle: 4, places: [0, 2, 3, 5, 6, 8, 1, 7].slice(0, Math.max(count, 7) - 1) };
  return { cols: 4, middle: 5, places: [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11] };
}

function sit(el, place, cols) {
  el.style.order = place;
  el.style.setProperty('--row', Math.floor(place / cols) + 1);
  el.style.setProperty('--col', (place % cols) + 1);
}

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
  const aliveBtn = make('button', '', tools);
  aliveBtn.onclick = () => act('alive', { id });
  const narratorBtn = make('button', '', tools);
  narratorBtn.textContent = 'Erzählen lassen';
  narratorBtn.onclick = () => act('narrator', { id });
  const muteBtn = make('button', '', tools);
  muteBtn.textContent = 'Ton aus';
  muteBtn.onclick = () => {
    audio.muted = !audio.muted;
    muteBtn.classList.toggle('on', audio.muted);
    muteBtn.textContent = audio.muted ? 'Ton an' : 'Ton aus';
  };
  for (const b of [aliveBtn, narratorBtn, muteBtn]) b.type = 'button';

  seat = { el, initial, video, audio, frame, role, name, state, roleSelect, aliveBtn, narratorBtn, muteBtn, link: '', shown: null, analyser: null, source: null, talkUntil: 0 };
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
  seat.aliveBtn.hidden = !plays || p.role === 'spectator';
  seat.aliveBtn.textContent = p.alive ? 'Ausscheiden' : 'Zurückholen';
  seat.narratorBtn.hidden = inGame || !isNarrator || !other;
  seat.muteBtn.hidden = !other;
  showState(p.id);
}

function showState(id) {
  const p = player(id), seat = seats.get(id);
  if (p && seat) seat.state.textContent = !p.online ? 'getrennt' : seat.link || (p.mic ? '' : 'stumm');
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
    seat.el.classList.toggle('talk', now < seat.talkUntil);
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
