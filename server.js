import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Room } from './game.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const HTTP_PORT = Number(process.env.PORT ?? 3000);
// Beim Hoster kümmert sich dessen Proxy um HTTPS.
const HOSTED = process.env.HOSTED === '1';
const HTTPS_PORT = Number(process.env.HTTPS_PORT ?? 3443);
// Für strenge Firmennetze: ICE_SERVERS='[{"urls":"turn:...","username":"...","credential":"..."}]'
const ICE_SERVERS = process.env.ICE_SERVERS
  ? JSON.parse(process.env.ICE_SERVERS)
  : [{ urls: 'stun:stun.l.google.com:19302' }];
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
};

const lanIp = Object.values(os.networkInterfaces()).flat()
  .filter((i) => i.family === 'IPv4' && !i.internal && !i.address.startsWith('169.254.'))
  .map((i) => i.address)
  .sort((a, b) => Number(b.startsWith('192.168.')) - Number(a.startsWith('192.168.')))[0];

const isLocal = (host = '') => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);

// ---------- Webseite ----------

function serve(req, res) {
  const host = req.headers.host ?? '';
  const proto = req.headers['x-forwarded-proto'];
  // Browser geben Kamera und Mikrofon nur über HTTPS (oder localhost) frei.
  if (HOSTED ? proto === 'http' : !req.socket.encrypted && proto !== 'https' && !isLocal(host)) {
    const target = proto ? host : `${host.replace(/:\d+$/, '')}:${HTTPS_PORT}`;
    res.writeHead(302, { Location: `https://${target}${req.url}` }).end();
    return;
  }
  let name;
  try {
    name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const file = path.join(PUBLIC, name === '/' ? 'index.html' : name);
  const type = MIME[path.extname(file)];
  if (!type || !file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(404).end('Nicht gefunden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) res.writeHead(404).end('Nicht gefunden');
    else res.writeHead(200, { 'Content-Type': type, 'Cache-Control': type.startsWith('image/') ? 'public, max-age=86400' : 'no-cache' }).end(data);
  });
}

async function loadCert() {
  const dir = path.join(ROOT, '.cert');
  const keyFile = path.join(dir, 'key.pem');
  const certFile = path.join(dir, 'cert.pem');
  if (!fs.existsSync(keyFile) || !fs.existsSync(certFile)) {
    const { generate } = await import('selfsigned');
    const altNames = [{ type: 2, value: 'localhost' }, { type: 7, ip: '127.0.0.1' }];
    if (lanIp) altNames.push({ type: 7, ip: lanIp });
    const notAfterDate = new Date(Date.now() + 365 * 864e5);
    const pems = await generate([{ name: 'commonName', value: 'Werwolf' }], {
      keySize: 2048, algorithm: 'sha256', notAfterDate,
      extensions: [{ name: 'subjectAltName', altNames }],
    });
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(keyFile, pems.private);
    fs.writeFileSync(certFile, pems.cert);
  }
  return { key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) };
}

// ---------- Räume und Nachrichten ----------

const GRACE = 60_000; // so lange bleibt der Platz nach einem Abbruch im Spiel frei
const rooms = new Map();
const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });

function onUpgrade(req, socket, head) {
  // Nur die eigene Seite darf sich verbinden.
  let originHost = null;
  try { originHost = new URL(req.headers.origin).host; } catch { /* kein Origin */ }
  const hosts = [req.headers.host, HOSTED && req.headers['x-forwarded-host']];
  if (originHost !== null && !hosts.includes(originHost)) {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
}

// Neuen Stand an alle schicken. Wartet das Spiel auf Bots, zieht nach kurzer Bedenkzeit einer nach dem anderen.
const BOTS_PLAY = process.env.BOTS !== 'aus';
function show(room) {
  room.broadcast();
  if (room.botTimer || !room.busyBots().length) return;
  const wait = room.phase === 'night' ? 800 + Math.random() * 1200 : 250 + Math.random() * 600;
  room.botTimer = setTimeout(() => {
    room.botTimer = null;
    if (rooms.get(room.code) !== room) return; // inzwischen geschlossen
    room.botMove();
    show(room);
  }, wait);
}

function drop(room, id) {
  if (!room.get(id)) return; // inzwischen zurückgekehrt
  room.remove(id);
  if (room.players.length === 0) {
    rooms.delete(room.code);
    for (const w of room.watchers) w.close();
  }
  else show(room);
}

// Den Spielern sagen, dass sie die Leitung zu diesem Zuschauer schliessen können.
function dropWatcher(room, id) {
  room.unwatch(id);
  for (const p of room.online) p.send(JSON.stringify({ t: 'gone', id }));
}

wss.on('connection', (ws, req) => {
  let room = null;
  let me = null;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('error', () => {});

  const send = (text) => { if (ws.readyState === ws.OPEN) ws.send(text); };

  function welcome(peers) {
    send(JSON.stringify({
      t: 'welcome', id: me.id, room: room.code, ice: ICE_SERVERS, peers: peers.map((p) => p.id),
      share: isLocal(req.headers.host) && lanIp ? `https://${lanIp}:${HTTPS_PORT}` : null,
    }));
    show(room);
  }

  function watch(target, msg, token) {
    const before = target?.watchers.find((w) => w.token === token);
    const watcher = target ? target.watch({ code: String(msg.watch), token, send }) : 'watchlink';
    if (typeof watcher === 'string') {
      send(JSON.stringify({ t: 'refused', why: watcher }));
      return;
    }
    if (before) {
      before.close();
      dropWatcher(target, before.id);
    }
    watcher.close = () => ws.close();
    room = target;
    me = watcher;
    welcome(room.online);
  }

  function join(msg) {
    const code = String(msg.room ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    const name = String(msg.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);
    const token = String(msg.token ?? '').slice(0, 64);
    if (!code || !token) return;
    if (msg.watch) { watch(rooms.get(code), msg, token); return; }
    if (!name) return;
    const target = rooms.get(code) ?? new Room(code, msg.lang);
    const before = target.players.find((p) => p.token === token);
    const player = target.add({ name, token, send });
    if (typeof player === 'string') {
      send(JSON.stringify({ t: 'refused', why: player }));
      return;
    }
    before?.close?.(); // derselbe Spieler hängt noch in einer alten Verbindung
    player.close = () => ws.close();
    rooms.set(code, target);
    target.botsPlay = BOTS_PLAY;
    room = target;
    me = player;
    me.mic = !!msg.mic;
    me.cam = !!msg.cam;
    welcome([...room.online.filter((p) => p !== me), ...room.watchers]);
  }

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    if (!me) {
      if (msg.t === 'join') join(msg);
      return;
    }
    if (!room.players.includes(me) && !room.watchers.includes(me)) return; // durch neue Verbindung ersetzt
    if (me.watcher && msg.t !== 'sig') return; // Zuschauer können nichts auslösen
    switch (msg.t) {
      case 'media':
        me.mic = !!msg.mic;
        me.cam = !!msg.cam;
        room.broadcast();
        break;
      case 'sig': // WebRTC-Verbindungsaufbau zwischen zwei Personen weiterreichen
        (room.get(msg.to) ?? room.watchers.find((w) => w.id === msg.to))?.send?.(JSON.stringify({ t: 'sig', from: me.id, data: msg.data }));
        break;
      case 'act': {
        const out = msg.do === 'kick' && room.get(msg.id);
        if (!room.act(me.id, msg)) break;
        if (out) { // Bots haben keine Verbindung
          out.send(JSON.stringify({ t: 'kicked' }));
          out.close?.();
        }
        show(room);
        break;
      }
    }
  });

  ws.on('close', () => {
    if (me && room.watchers.includes(me)) {
      dropWatcher(room, me.id);
      room.broadcast();
      return;
    }
    if (!me || !room.players.includes(me)) return;
    if (room.phase === 'lobby' && !room.ready) {
      drop(room, me.id);
      return;
    }
    me.online = me.mic = me.cam = false;
    show(room);
    setTimeout(drop, GRACE, room, me.id);
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 10_000);

// ---------- Start ----------

function listen(server, port) {
  server.on('upgrade', onUpgrade);
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE'
      ? `Port ${port} ist bereits belegt. Läuft das Spiel schon?` : err.message);
    process.exit(1);
  });
  return new Promise((resolve) => server.listen(port, resolve));
}

await listen(http.createServer(serve), HTTP_PORT);
if (!HOSTED) await listen(https.createServer(await loadCert(), serve), HTTPS_PORT);
console.log('\n  WERWOLF läuft\n');
if (HOSTED) console.log(`  Hosting-Betrieb auf Port ${HTTP_PORT}`);
else {
  console.log(`  Dieser PC:       http://localhost:${HTTP_PORT}`);
  if (lanIp) console.log(`  Gleiches Netz:   https://${lanIp}:${HTTPS_PORT}  (Zertifikatswarnung einmal bestätigen)`);
  console.log('  Übers Internet:  siehe README.md\n');
}
