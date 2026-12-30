import { Mesh } from './rtc.js';
import { frameSvg, iconArt, roleArt, ICON_NAMES, itemSvg, ITEMS, ROLE_NAMES, SIGNS, fxArt, catFront, painted } from './frames.js';
import { playVerdict } from './verdict.js';
import { SCENE, title } from './finster.js';
import { FLYING, SOARING } from './figures.js';
import { playStrike } from './strike.js';
import { tr, fix, fixText, fixPage, setLang, ownLang, lang, LANGS } from './i18n.js';

setLang(ownLang());
fixPage();

const $ = (id) => document.getElementById(id);
const ROLE_HELP = {
  villager: 'Du hast nachts nichts zu tun. Finde tagsüber heraus, wer die Werwölfe sind, und stimme mit ab.',
  werewolf: 'Nachts wählst du mit deinem Rudel ein Opfer. Tagsüber lässt du dir nichts anmerken.',
  seer: 'Jede Nacht erfährst du von einer Person, ob sie gut, böse oder neutral ist.',
  witch: 'Dein Heiltrank rettet das Opfer der Nacht, dein Gifttrank tötet eine Person. Jeder Trank reicht nur einmal.',
  hunter: 'Wenn du ausscheidest, reisst du noch eine Person mit.',
  cupid: 'In der ersten Nacht verkuppelst du zwei Personen. Stirbt eine davon, stirbt auch die andere.',
  custom1: 'Deine Aufgabe erklärt dir der Erzähler.',
  custom2: 'Deine Aufgabe erklärt dir der Erzähler.',
  fool: 'Du gewinnst allein, wenn dich das Dorf nach der ersten Abstimmung hinrichtet. Danach zählst du als gewöhnlicher Dorfbewohner.',
  goethe: 'Jede Nacht verzauberst du eine Person. Sie soll am folgenden Tag in Reimen sprechen.',
  dove: 'Jede Nacht bekackst du eine Person. Sind alle anderen Lebenden getroffen, gewinnst du allein. Sonst zählst du als gewöhnlicher Dorfbewohner.',
  gull: 'Jede Nacht bekackst du eine Person. Sind alle anderen Lebenden von dir getroffen, gewinnst du allein. Sonst zählst du als gewöhnlicher Dorfbewohner.',
  zombie: 'Jede Nacht steckst du eine Person an. Stirbt sie, steht sie als Zombie wieder auf. Ihr gewinnt, sobald ihr mindestens die Hälfte der Lebenden seid.',
  digger: 'Jede Nacht kannst du eine tote Person ausgraben und erfährst ihre Rolle.',
  escort: 'Jede Nacht darfst du bei jemandem schlafen. Dann treffen dich weder Werwölfe noch Gift. Schläfst du bei einem Werwolf, stirbst du.',
  pawn: 'Du bist ein gewöhnlicher Dorfbewohner. Endet aber auch die Stichwahl mit Gleichstand, wirst du an Stelle der anderen hingerichtet.',
  doctor: 'Jede Nacht schützt du eine Person vor den Werwölfen, aber nie zweimal nacheinander dieselbe.',
  mayor: 'Du bist ein gewöhnlicher Dorfbewohner, bis du tagsüber deine Rolle öffentlich machst. Danach zählt deine Stimme doppelt.',
  croc: 'Du bist ein gewöhnlicher Dorfbewohner. Fressen dich die Werwölfe, stirbt einer von ihnen, und du wirst selbst zum Werwolf.',
  carrier: 'Du bist ein gewöhnlicher Dorfbewohner. Scheidest du aus, kannst du mit deinen zwei Kampfjets einen Luftschlag auslösen und zwei Personen mitreissen.',
};
// Im Zombie-Modus gelten für diese Rollen andere Texte.
const ZOMBIE_HELP = {
  villager: 'Du hast nachts nichts zu tun. Finde tagsüber heraus, wer die Zombies sind, und stimme mit ab.',
  witch: 'Du siehst, wen die Zombies in der Nacht anstecken. Dein Heiltrank heilt eine Person davon, dein Gifttrank tötet eine Person. Jeder Trank reicht nur einmal.',
  doctor: 'Jede Nacht schützt du eine Person davor, angesteckt zu werden, aber nie zweimal nacheinander dieselbe.',
  escort: 'Jede Nacht darfst du bei jemandem schlafen. Dann treffen dich weder Zombies noch Gift. Ist die besuchte Person ein Zombie oder angesteckt, steckst du dich an. Bist du selbst angesteckt, gibst du es bei jedem Besuch weiter. Beides erfährst du nicht.',
  croc: 'Du bist ein gewöhnlicher Dorfbewohner. Stecken dich die Zombies an, stirbt einer von ihnen, und du wirst sofort selbst zum Zombie.',
};
const ZOMBIE_GUIDE = {
  villager: 'Hat nachts nichts zu tun. Findet tagsüber heraus, wer die Zombies sind, und stimmt mit ab.',
  witch: 'Sieht, wen die Zombies in der Nacht anstecken. Ihr Heiltrank heilt eine Person davon, ihr Gifttrank tötet eine Person. Jeder reicht nur einmal.',
  doctor: 'Schützt jede Nacht eine Person davor, angesteckt zu werden, aber nie zweimal nacheinander dieselbe.',
  escort: 'Darf jede Nacht bei jemandem schlafen. Auswärts treffen sie weder Zombies noch Gift. Ist die besuchte Person ein Zombie oder angesteckt, steckt sie sich an. Ist sie selbst angesteckt, gibt sie es bei jedem Besuch weiter.',
  croc: 'Ist ein gewöhnlicher Dorfbewohner. Stecken ihn die Zombies an, stirbt zufällig einer von ihnen, und das Krokodil wird sofort selbst zum Zombie.',
};
const listed = (names) => new Intl.ListFormat(lang).format(names);
const helpOf = (role) => tr((room.mode === 'zombie' && ZOMBIE_HELP[role]) || ROLE_HELP[role]);
const CAT_HELP = 'Bis zum nächsten Morgen kannst du nichts tun: nicht abstimmen, keine Fähigkeit einsetzen und nicht sprechen. Versuchst du es, miaut die Katze. Danach zieht sie weiter, und du hast deine Rolle wieder. Wirst du hingerichtet, darfst du sie jemandem übergeben oder mitnehmen.';
// Erklärungen für die Rollenübersicht
const GUIDE = {
  villager: 'Hat nachts nichts zu tun. Findet tagsüber heraus, wer die Werwölfe sind, und stimmt mit ab.',
  werewolf: 'Wählt nachts mit dem Rudel ein Opfer. Die Mehrheit zählt, bei Gleichstand stirbt niemand.',
  seer: 'Erfährt jede Nacht von einer Person, ob sie gut, böse oder neutral ist.',
  witch: 'Hat einen Heiltrank, der das Opfer der Nacht rettet, und einen Gifttrank, der eine Person tötet. Jeder reicht nur einmal.',
  hunter: 'Reisst beim Ausscheiden noch eine Person mit.',
  cupid: 'Verkuppelt in der ersten Nacht zwei Personen. Stirbt eine davon, stirbt auch die andere.',
  doctor: 'Schützt jede Nacht eine Person vor den Werwölfen, aber nie zweimal nacheinander dieselbe.',
  fool: 'Gewinnt allein, wenn ihn das Dorf nach der ersten Abstimmung hinrichtet. Danach zählt er als gewöhnlicher Dorfbewohner.',
  dove: 'Bekackt jede Nacht eine Person. Sind alle anderen Lebenden getroffen, gewinnt sie allein.',
  gull: 'Bekackt jede Nacht eine Person. Sind alle anderen Lebenden von ihr getroffen, gewinnt sie allein.',
  zombie: 'Steckt jede Nacht eine Person an, die davon nichts erfährt. Stirbt die angesteckte Person, bleibt sie als Zombie im Spiel. Zombies gewinnen, sobald sie mindestens die Hälfte der Lebenden sind.',
  digger: 'Gräbt jede Nacht eine tote Person aus und erfährt ihre Rolle.',
  escort: 'Darf jede Nacht bei jemandem schlafen. Auswärts treffen sie weder Werwölfe noch Gift. Schläft sie bei einem Werwolf, stirbt sie.',
  pawn: 'Ist ein gewöhnlicher Dorfbewohner. Endet auch die Stichwahl mit Gleichstand, wird das Bauernopfer an Stelle der anderen hingerichtet.',
  goethe: 'Verzaubert jede Nacht eine Person, die am folgenden Tag in Reimen sprechen soll.',
  mayor: 'Ist ein gewöhnlicher Dorfbewohner, bis er tagsüber seine Rolle öffentlich macht. Danach zählt seine Stimme doppelt.',
  croc: 'Ist ein gewöhnlicher Dorfbewohner. Fressen ihn die Werwölfe, stirbt zufällig einer von ihnen, und das Krokodil wird selbst zum Werwolf.',
  carrier: 'Ist ein gewöhnlicher Dorfbewohner. Scheidet er aus, kann er mit seinen zwei Kampfjets einen Luftschlag auslösen und zwei Personen mitreissen.',
  cat: 'Gehört niemandem. Ab dem ersten Morgen sitzt sie jeden Tag bei jemand anderem. Wer sie hat, kann bis zum nächsten Morgen weder abstimmen noch sprechen noch eine Fähigkeit einsetzen. Stirbt die Person oder wird sie hingerichtet, wirkt ihre Fähigkeit nicht: Sie scheidet allein aus, und die Katze mit ihr. Nur wer hingerichtet wird, darf die Katze als letzte Handlung jemandem übergeben. Nur wer mit ihr verliebt ist, stirbt trotzdem mit. Arzt und Heiltrank können sie retten.',
};
const SIDES = { good: 'Gut', evil: 'Böse', neutral: 'Neutral' };
const CUSTOM = ['custom1', 'custom2'];
const SPECIALS = ['seer', 'witch', 'hunter', 'cupid', 'doctor', 'digger', 'escort', 'fool', 'pawn', 'gull', 'dove', 'goethe', 'mayor', 'croc', 'carrier', ...CUSTOM];
const PACKS = { zombie: 'zombie', wolf: 'werewolf' }; // Gegner des Dorfs je Spielmodus
// Eigene Rollen haben einen Namen vom Erzähler. Spieler kennen bis zum Aufdecken nur den der eigenen Rolle.
const roleName = (role) => (CUSTOM.includes(role) ? room?.settings?.custom[role].name || room?.customNames?.[role] || room?.guide.custom[role]?.name : tr(ROLE_NAMES[role]));
const PICK = { werewolf: 'Opfer', seer: 'Prüfen', witch: 'Vergiften', doctor: 'Schützen', cupid: 'Verlieben', gull: 'Bekacken', dove: 'Bekacken', zombie: 'Anstecken', digger: 'Ausgraben', escort: 'Besuchen', goethe: 'Verzaubern', custom: 'Auswählen', cat: 'Katze geben', drag: 'Mitreissen', strike: 'Anvisieren', vote: 'Hinrichten', banish: 'Hinrichten' };
// Zeichen auf den Auswahlknöpfen. Tränke und Zielscheibe sind dieselben Bilder wie am Rahmen.
const PICK_ICON = { werewolf: 'claw', seer: 'eye', witch: 'poison', doctor: 'shield', cupid: 'heart', gull: 'bird', dove: 'bird', zombie: 'germ', digger: 'spade', escort: 'bed', goethe: 'quill', custom: 'tick', cat: 'paw', drag: 'shot', strike: 'aim', vote: 'gavel', banish: 'gavel' };
const WON = {
  fool: ['Der Narr gewinnt', 'Das Dorf hat ihn nach der ersten Abstimmung hingerichtet.'],
  gull: ['Die Möwe gewinnt', 'Sie hat alle Verbliebenen getroffen.'],
  dove: ['Die Taube gewinnt', 'Sie hat alle Verbliebenen getroffen.'],
  zombies: ['Die Zombies gewinnen', 'Das Dorf ist überrannt.'],
  get village() { return ['Das Dorf gewinnt', room.mode === 'zombie' ? 'Alle Zombies sind ausgeschieden.' : 'Alle Werwölfe sind ausgeschieden.']; },
  wolves: ['Die Werwölfe gewinnen', 'Das Dorf kann sie nicht mehr überstimmen.'],
  lovers: ['Das Liebespaar gewinnt', 'Nur diese beiden haben überlebt.'],
  none: ['Niemand gewinnt', 'Alle sind ausgeschieden.'],
};
const MIC_OFF = '<svg viewBox="0 0 24 24"><path d="M9 9V6a3 3 0 0 1 6 0v5M15 14.500A3 3 0 0 1 9 12M5.500 11.500a6.500 6.500 0 0 0 11 4.500M12 18.500V22M3 3l18 18"/></svg>';
const SOUND_OFF = '<svg viewBox="0 0 24 24"><path d="M3 9.500v5h4l5 4.500V5L7 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>';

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
const wakeButtons = [['cupid', 'Amor'], ['lovers', 'Liebespaar'], ['seer', 'Seherin'], ['doctor', 'Arzt'], ['goethe', 'Göthe'], ['digger', 'Buddler'], ['escort', 'Prostituierte'], ['custom1', ''], ['custom2', ''], ['werewolf', 'Werwölfe'], ['zombie', 'Zombies'], ['witch', 'Hexe'], ['gull', 'Möwe'], ['dove', 'Taube']].map(([role, label]) => {
  const btn = make('button', '', $('wakeBar'));
  btn.type = 'button';
  if (label) fix(btn, 'textContent', label);
  btn.dataset.wake = role;
  btn.onclick = () => act('wake', { role: btn.getAttribute('aria-pressed') === 'true' ? null : role });
  return btn;
});

// ---------- Himmel ----------

$('scene').innerHTML = SCENE;
$('title').innerHTML = title();
document.querySelector('.stars').innerHTML = Array.from({ length: 90 }, () =>
  `<circle cx="${Math.random() * 1600}" cy="${Math.random() * 620}" r="${0.8 + Math.random() * 1.8}" opacity="${0.4 + Math.random() * 0.6}"/>`).join('');
$('rays').innerHTML = Array.from({ length: 16 }, (_, i) =>
  `<path d="M44 14L50 1L56 14z" transform="rotate(${i * 22.5} 50 50)"/>`).join('');

// Tagsüber entstehen ab und zu Wolken, ziehen vorbei und lösen sich auf: [Start, Ziel, Höhe in %, Breite in px, Dauer, Vorlauf in s]
document.querySelector('.drift').innerHTML = [[-10, 45, 4, 260, 95, 10], [20, 80, 16, 190, 120, 75], [48, 108, 7, 230, 110, 40], [-14, 50, 32, 330, 140, 100], [35, 105, 27, 280, 130, 5]].map(([a, b, top, w, s, ahead]) =>
  `<svg viewBox="0 0 330 130" style="--a:${a}vw;--b:${b}vw;top:${top}%;width:${w}px;animation-duration:${s}s;animation-delay:-${ahead}s">${$('cloud').innerHTML}</svg>`).join('');

// Sonne und Mond gehen auf und unter. Danach gelten wieder die festen Plätze aus dem Stylesheet.
let turnTimer = 0;
function turn() {
  document.body.classList.remove('turn');
  void document.body.offsetWidth; // Animation neu beginnen
  document.body.classList.add('turn');
  clearTimeout(turnTimer);
  turnTimer = setTimeout(() => document.body.classList.remove('turn'), 5200);
}

// Fledermäuse verlassen nachts ab und zu ein Gebäude, bleiben eine Weile weg und kehren dorthin zurück.
const ROOSTS = [[475, 230], [443, 287], [512, 307], [305, 302], [694, 328], [1239, 646], [1146, 720], [1050, 731]];
const between = (a, b) => a + Math.random() * (b - a);
let batTimer = 0;
function bats(first) {
  clearTimeout(batTimer);
  if (room.phase === 'night' && !calm.matches) batTimer = setTimeout(batFlight, first ? between(5000, 10000) : between(20000, 40000));
}
function batFlight() {
  if (document.hidden || document.body.dataset.design !== 'finster') { bats(); return; }
  // Sichtbarer Ausschnitt der Szene (1600 x 900, unten bündig)
  const k = Math.max(innerWidth / 1600, innerHeight / 900), half = innerWidth / k / 2, top = 900 - innerHeight / k;
  const homes = ROOSTS.filter(([x]) => Math.abs(x - 800) < half * 0.72);
  const home = homes[Math.floor(Math.random() * homes.length)];
  const orb = $('orb').getBoundingClientRect();
  const moon = [800 - half + (orb.x + orb.width / 2) / k, top + (orb.y + orb.height / 2) / k];
  const gone = (y) => [Math.random() < 0.5 ? 800 - half - 80 : 800 + half + 80, top + y];
  const away = gone(between(60, 220)), back = gone(between(120, 300)), OUT = 7, PAUSE = between(10, 18), T = 2 * OUT + PAUSE;
  const turnIn = [between(700, 900), top + between(150, 260)];
  const curve = ([a, b, c, z], t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * z[i]);
  const SIZE = 0.5;
  for (let n = 0, count = 4 + Math.floor(Math.random() * 4); n < count; n++) {
    const jitter = ([x, y], r) => [x + between(-r, r), y + between(-r, r) * 0.6];
    const paths = [[home, jitter([home[0], home[1] - 200], 90), jitter(moon, 70), jitter(away, 50)], [jitter(back, 50), jitter(turnIn, 90), jitter([home[0], home[1] - 160], 60), home]];
    const beat = between(9, 14), frames = [];
    paths.forEach((path, leg) => {
      for (let i = 0; i <= 30; i++) {
        const t = i / 30, [x, y] = curve(path, t), near = leg ? 1 - t : t; // 0 = am Gebäude, dort klein
        frames.push({ offset: (leg ? OUT + PAUSE + t * OUT : t * OUT) / T, opacity: Math.min(1, near * 12), transform: `translate(${x}px, ${y + Math.sin(t * beat) * 9 * near}px) scale(${SIZE * (0.22 + Math.min(1, near * 1.6) * 0.78)})` });
      }
    });
    const bat = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    bat.innerHTML = `<path style="animation-delay:-${between(0, 0.3)}s" d="M0 9Q-5 3 -13 5Q-17 0 -23 4Q-23 -4 -30 -8Q-14 -13 -5 -3L-4 -8L-1 -5H1L4 -8L5 -3Q14 -13 30 -8Q23 -4 23 4Q17 0 13 5Q5 3 0 9z"/>`;
    $('scene').querySelector('.bats').append(bat);
    bat.animate(frames, { duration: T * 1000, delay: n * 260 + between(0, 200), fill: 'both' }).finished.then(() => bat.remove(), () => {});
  }
  batTimer = setTimeout(bats, T * 1000);
}

// ---------- Eintritt ----------

const params = new URLSearchParams(location.search);
$('room').value = (params.get('raum') || randomCode()).toUpperCase();
$('name').value = localStorage.getItem('name') ?? '';
// Erkennt dich nach einem Neuladen wieder, damit du Platz und Rolle behältst.
const token = sessionStorage.getItem('token') ?? crypto.randomUUID();
sessionStorage.setItem('token', token);

// Wer den Zuschauer-Link öffnet, braucht weder Namen noch Kamera.
const WATCH = params.get('zuschauer');
if (WATCH) {
  document.querySelector('.preview').hidden = document.querySelector('.fields').hidden = true;
  $('name').required = $('room').required = false;
  $('watchText').hidden = false;
  fix($('watchText'), 'textContent', () => tr`Du schaust im Raum ${$('room').value} zu. Kamera und Mikrofon brauchst du nicht.`);
  fix($('joinBtn'), 'textContent', 'Zuschauen');
  $('foot').hidden = true; // weder Knöpfe noch Hinweise
  fix($('lostText'), 'textContent', 'Die Verbindung zum Raum ist abgebrochen.');
}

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
  if (err.message === 'unsupported') return tr('Dieser Browser gibt Kamera und Mikrofon nur über https:// frei.');
  if (err.name === 'NotAllowedError') return tr`${what}: Zugriff blockiert. Erlaube ihn über das Symbol in der Adresszeile.`;
  if (err.name === 'NotFoundError') return tr`${what}: kein Gerät gefunden.`;
  if (err.name === 'NotReadableError') return tr`${what}: wird schon von einem anderen Programm benutzt.`;
  return tr`${what}: konnte nicht gestartet werden.`;
}

// Flaggen beim Eintritt: Sie gelten für die eigene Seite und für einen neuen Raum. Einen bestehenden Raum ändern sie nicht.
const FLAGS = {
  de: '<path d="M0 0h60v40H0z"/><path fill="#d00" d="M0 13.3h60V40H0z"/><path fill="#ffce00" d="M0 26.7h60V40H0z"/>',
  en: '<path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="m0 0 60 40M60 0 0 40"/><path stroke="#c8102e" stroke-width="3" d="m0 0 60 40M60 0 0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>',
  fr: '<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#000091" d="M0 0h20v40H0z"/><path fill="#e1000f" d="M40 0h20v40H40z"/>',
  it: '<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#009246" d="M0 0h20v40H0z"/><path fill="#ce2b37" d="M40 0h20v40H40z"/>',
};
for (const [key, name] of Object.entries(LANGS)) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.lang = key;
  btn.title = btn.ariaLabel = name;
  btn.innerHTML = `<svg viewBox="0 0 60 40" aria-hidden="true">${FLAGS[key]}</svg>`;
  btn.onclick = () => {
    localStorage.setItem('lang', key);
    $('joinError').textContent = '';
    setLang(key);
  };
  fix(btn, 'ariaPressed', () => String(lang === key));
  $('flags').append(btn);
}

let mediaNotes = [];
fix($('mediaNote'), 'textContent', () => [...new Set(mediaNotes.map((note) => note()))].join(' '));
$('mediaBtn').onclick = async () => {
  $('mediaBtn').disabled = true;
  mediaNotes = [];
  $('mediaNote').textContent = '';
  try {
    await capture({ video: VIDEO, audio: AUDIO });
  } catch {
    // Zusammen ging es nicht: einzeln versuchen, damit eines von beiden reicht.
    mediaNotes = [];
    await capture({ audio: AUDIO }).catch((e) => mediaNotes.push(() => mediaError(e, tr('Mikrofon'))));
    await capture({ video: VIDEO }).catch((e) => mediaNotes.push(() => mediaError(e, tr('Kamera'))));
    setLang(lang); // Hinweise anzeigen
  }
  $('mediaBtn').disabled = false;
  if (cam) {
    $('preview').srcObject = new MediaStream([cam]);
    $('preview').hidden = false;
    $('mediaBtn').hidden = true;
  } else if (mic) {
    fix($('mediaBtn'), 'textContent', 'Mikrofon ist an. Kamera nochmals versuchen');
  }
};

$('joinForm').onsubmit = (e) => {
  e.preventDefault();
  $('joinError').textContent = '';
  const name = $('name').value.trim();
  if (!name && !WATCH) { $('joinError').textContent = tr('Gib einen Namen ein.'); return; }
  if (!WATCH) localStorage.setItem('name', name);
  // Der Klick erlaubt dem Browser die Tonausgabe.
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  connect(name, $('room').value.toUpperCase());
};

// ---------- Verbindung ----------

function connect(name, code) {
  ws?.close();
  const socket = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  socket.onopen = () => send(WATCH ? { t: 'join', room: code, token, watch: WATCH } : { t: 'join', name, room: code, token, mic: micOn, cam: !!cam, lang });
  socket.onmessage = (e) => { if (socket === ws) handle(JSON.parse(e.data)); };
  socket.onclose = () => {
    if (socket !== ws) return;
    if (myId === null) {
      $('joinError').textContent ||= tr('Der Spielserver ist nicht erreichbar.');
    } else {
      unguard();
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
      $('joinError').textContent = tr({
        locked: 'Dieser Raum ist bereit gemeldet und nimmt niemanden mehr auf. Der Erzähler kann ihn wieder öffnen.',
        full: 'Dieser Raum ist voll. Wähle einen anderen Raum.',
        watchfull: 'Es schauen schon zwei Personen zu, mehr sind nicht möglich.',
        watchlink: 'Dieser Zuschauer-Link gilt nicht mehr. Lass dir vom Erzähler einen neuen schicken.',
      }[msg.why]);
      break;
    case 'welcome': enter(msg); break;
    case 'room': updateRoom(msg); break;
    case 'kicked': kicked(); break;
    case 'gone': mesh.close(msg.id); break; // Zuschauer ist weg
    case 'sig': mesh.receive(msg.from, msg.data); break;
  }
}

function enter(msg) {
  myId = msg.id;
  shareBase = msg.share ?? location.origin;
  guard(`?raum=${msg.room}${WATCH ? `&zuschauer=${WATCH}` : ''}`);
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
      seat.link = state === 'connected' ? '' : state === 'failed' ? tr('kein Bild/Ton') : tr('verbindet');
      showState(id);
    },
  });
  mesh.tracks = { audio: mic, video: cam };
  msg.peers.forEach((id) => mesh.connect(id));
  mediaChanged();
}

// Vom Erzähler entfernt: Bild und Ton sofort aus, zurück geht es nur über die Startseite.
function kicked() {
  ws = null;
  unguard();
  for (const [id, seat] of seats) { mesh.close(id); seat.audio.srcObject = null; }
  mic?.stop();
  cam?.stop();
  $('lostText').textContent = tr('Der Erzähler hat dich aus dem Raum entfernt.');
  $('reloadBtn').textContent = tr('Zur Startseite');
  $('lost').hidden = false;
  $('reloadBtn').focus();
}

$('reloadBtn').onclick = () => location.reload();

// Schutz vor versehentlichem Verlassen, solange man im Raum ist. Bei Favorit, neuer Adresse, Neuladen und
// Schliessen fragt der Browser mit seinem eigenen Text. Für «Zurück» liegt ein zweiter Eintrag im Verlauf:
// Der erste Schritt zurück bleibt auf der Seite, geht gleich wieder vor und zeigt die eigene Rückfrage.
let guarded = false;
const askFirst = (e) => { e.preventDefault(); e.returnValue = true; };
function guard(url) {
  if (!history.state?.inside) { // nach dem Neuladen gibt es den zweiten Eintrag schon
    history.replaceState(null, '', url);
    history.pushState({ inside: true }, '', url);
  }
  guarded = true;
  addEventListener('beforeunload', askFirst);
}
function unguard() {
  guarded = false;
  removeEventListener('beforeunload', askFirst);
  if ($('leave').open) $('leave').close();
}
addEventListener('popstate', () => {
  if (history.state?.inside) return;
  if (!guarded) { history.back(); return; }
  history.forward();
  if ($('leave').open) return;
  $('leaveText').textContent = WATCH ? tr('Mit dem Zuschauer-Link kannst du wieder zuschauen.')
    : room?.phase === 'lobby' ? tr('Dein Platz wird dann frei.')
      : tr('Dein Platz bleibt während einer Partie eine Minute frei.');
  $('leave').showModal();
});
$('leaveBtn').onclick = () => {
  unguard();
  history.go(-2);
  setTimeout(() => location.reload(), 600); // keine Seite davor: zurück zum Eintritt
};

// ---------- Raum ----------

const player = (id) => room?.players.find((p) => p.id === id);

function updateRoom(msg) {
  if (msg.lang !== lang) setLang(msg.lang);
  const oldRole = player(myId)?.role;
  const oldSeen = room?.task?.seen, oldDug = room?.task?.dug;
  const oldMayor = room ? room.mayor : msg.mayor;
  const oldWon = room?.won, oldCat = room?.cat;
  const oldRhymer = room ? room.rhymer : msg.rhymer;
  // Neue Treffer: Der Fleck erscheint erst, wenn Möwe oder Taube darüber geflogen ist.
  fetchCat(msg);
  const hits = room && room.phase !== 'lobby' && !calm.matches ? Object.entries(BIRDS).flatMap(([bird, { mark }]) => msg.players.filter((p) => p[mark] && player(p.id) && !player(p.id)[mark]).map((p) => [p.id, bird])) : [];
  hits.forEach((hit) => flying.add(hit.join()));
  const scenes = room && msg.phase !== 'lobby' && !calm.matches ? msg.players.map((p) => [p.id, sceneOf(player(p.id), p, room.phase === 'night' && msg.phase === 'day', msg.poll?.out === p.id, room.poll?.stage !== 'done')]).filter(([, kind]) => kind) : [];
  // Neu Verliebte: Die Herzen erscheinen erst, wenn Amors Pfeil trifft.
  const loved = room && chosen(room) && !calm.matches ? (chosen(msg) ?? []).filter((id) => !chosen(room).includes(id)) : [];
  loved.forEach((id) => aimed.love.add(id));
  const dosed = room?.phase === 'night' && msg.phase === 'night' && !calm.matches ? msg.players.filter((p) => p.ward && player(p.id) && !player(p.id).ward).map((p) => p.id) : [];
  dosed.forEach((id) => aimed.ward.add(id));
  const pen = planQuill(msg), attack = planRaid(msg, scenes);
  const joined = !room, wasNight = room?.phase === 'night';
  room = msg;
  const me = player(myId);
  const isNarrator = msg.narrator === myId;
  const inGame = msg.phase !== 'lobby';
  const night = msg.phase === 'night';
  document.body.dataset.phase = msg.phase;
  document.body.classList.toggle('redmoon', msg.redMoon);
  document.body.classList.toggle('boss', isNarrator && inGame);
  if (night !== wasNight) { bats(true); if (!joined) turn(); }
  if (document.body.dataset.scene !== msg.design) {
    document.body.dataset.scene = msg.design;
    document.body.dataset.design = painted(msg.design) ? 'finster' : 'maerchen';
    for (const el of empties) el.querySelector('.frame').innerHTML = frameSvg('unknown', msg.design);
  }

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

  const count = msg.players.length;
  const missing = msg.min - count;
  $('narratorBar').hidden = !isNarrator;
  if (isNarrator) drawWatchers();
  // Während der Partie stehen «Zuschauer» und «Partie beenden» oben rechts, weg von den Spielknöpfen.
  if (isNarrator && inGame) $('endBtn').before($('watchBtn'));
  else $('wakeBar').after($('watchBtn'));
  $('readyBtn').hidden = inGame;
  $('readyBtn').disabled = !msg.ready && missing > 0;
  $('readyBtn').textContent = msg.ready ? tr('Raum wieder öffnen') : tr('Raum bereit melden');
  $('readyBtn').classList.toggle('primary', !msg.ready);
  $('setBtn').hidden = inGame;
  const bots = msg.players.some((p) => p.bot);
  $('botBtn').hidden = inGame || msg.ready;
  $('botBtn').disabled = !bots && count >= msg.max;
  $('botBtn').textContent = bots ? tr('Bots entfernen') : tr('Mit Bots füllen');
  $('dealBtn').hidden = $('startBtn').hidden = true;
  if (isNarrator && !inGame) {
    const { extra } = drawSettings(msg);
    $('dealBtn').hidden = !msg.ready;
    $('dealBtn').disabled = extra > 0;
    $('dealBtn').textContent = msg.dealt ? tr('Neu mischen') : tr('Zufällig verteilen');
    $('dealBtn').classList.toggle('primary', !msg.dealt);
    $('startBtn').hidden = !msg.dealt;
  } else for (const id of ['rules', 'settings']) if ($(id).open) $(id).close();
  $('publicBtn').hidden = !msg.canGoPublic;
  drawGuide();
  $('phaseBtn').hidden = !inGame;
  $('endBtn').hidden = !inGame || !isNarrator;
  $('phaseBtn').textContent = night ? tr('Tag anbrechen') : tr('Nacht einläuten');
  const { report, poll } = msg;
  if (isNarrator && inGame) {
    $('phaseBtn').disabled = !night && !report.canDusk;
    $('phaseBtn').classList.toggle('primary', night ? !report.next : report.canDusk);
  }
  // Steht ein Sieg zur Entscheidung, geht es erst danach weiter.
  if (msg.won || report?.win) $('phaseBtn').hidden = true;
  $('endBtn').classList.toggle('primary', !!msg.won);
  if (!$('endBtn').classList.contains('sure')) $('endBtn').textContent = msg.won ? tr('Zurück in den Raum') : tr('Partie beenden');
  const voting = !msg.won && !report?.win && isNarrator && inGame && !night && msg.round > 0 && poll?.stage !== 'done';
  $('voteBtn').hidden = !voting;
  $('recountBtn').hidden = !voting || poll?.stage !== 'count';
  if (voting) {
    $('voteBtn').textContent = !poll ? tr('Abstimmung starten') : poll.stage === 'open' ? tr('Abstimmung beenden') : poll.stage === 'count' ? tr('Resultat zeigen') : poll.tie ? tr('Stichwahl starten') : tr('Todesurteil vollstrecken');
    $('voteBtn').disabled = poll ? poll.stage === 'count' && poll.mustChoose && !poll.choice : report.drags.length > 0;
  }
  // Nach der Abstimmung: Stimmen für alle ausblenden und wieder zeigen, bis die Nacht anbricht.
  $('resultBtn').hidden = !isNarrator || night || !poll?.cast;
  $('resultBtn').textContent = poll?.hidden ? tr('Resultate einblenden') : tr('Resultate ausblenden');
  $('resultBtn').classList.toggle('primary', !!poll?.cast && !poll.hidden && !msg.won && !report?.win);
  if (poll?.cast && !poll.hidden) $('phaseBtn').classList.remove('primary');
  $('linkBtn').hidden = msg.ready;
  $('wakeBar').hidden = !night;
  for (const btn of wakeButtons) {
    const role = btn.dataset.wake;
    const on = report?.current === role;
    btn.hidden = !report?.steps.includes(role);
    btn.disabled = !on && report?.next !== role; // nur, wer an der Reihe ist
    btn.setAttribute('aria-pressed', on);
    if (CUSTOM.includes(role)) btn.textContent = roleName(role) ?? '';
  }

  const names = (ids) => listed(ids.map((id) => player(id)?.name ?? '?'));
  const boss = player(msg.narrator)?.name;
  const awake = msg.players.filter((p) => p.awake).map((p) => p.name);
  let text;
  if (night) {
    text = tr`Nacht ${msg.round}: ${isNarrator || WATCH
      ? (awake.length ? tr`Wach: ${awake.join(', ')}` : tr('Das Dorf schläft'))
      : tr(!me?.alive ? 'Du bist ausgeschieden' : me.awake ? 'Du bist wach' : 'Du schläfst')}`;
  } else if (msg.won) text = tr`${tr(WON[msg.won][0])}. Die Partie ist zu Ende.`;
  else if (inGame && msg.round === 0) text = tr(isNarrator ? 'Das Spiel beginnt. Läute die Nacht ein, sobald alle ihre Rolle kennen.' : WATCH ? 'Das Spiel beginnt.' : 'Das Spiel beginnt. Merk dir deine Rolle.');
  else if (inGame) text = dayText(msg, names);
  else if (msg.dealt) text = tr('Rollen verteilt, nur du siehst sie. Klicke auf ein Rollenschild, um es zu ändern.');
  else if (msg.ready) text = tr`Raum bereit mit ${count - 1} Bewohnern. Die Rollen werden verteilt.`;
  else if (!isNarrator) text = tr`${count} von ${msg.max} im Raum. ${boss} erzählt.`;
  else if (missing > 0) text = tr`Du erzählst. ${lacking(missing)}.`;
  else text = tr`${count} von ${msg.max} im Raum. Melde den Raum bereit, sobald alle da sind.`;
  $('status').textContent = text;

  const seen = msg.task?.seen, dug = msg.task?.dug;
  if (!inGame || (isNarrator && cardKind !== 'won') || (cardKind === 'seen' && !seen) || (cardKind === 'dug' && !dug) || (cardKind === 'rhyme' && msg.rhymer !== myId) || (cardKind === 'cat' && msg.cat !== myId)) hideCard();
  if (oldRole === 'croc' && me?.role === 'werewolf' && inGame && !msg.won) {
    if (me.alive) showCard('role', tr('Die Werwölfe wollten dich fressen. Jetzt bist du'), tr('Werwolf'), tr('Einer von ihnen hat das nicht überlebt. Ab der nächsten Nacht jagst du mit dem Rudel.'), 'werewolf');
  } else if (oldRole === 'croc' && me?.role === 'zombie' && msg.turned && inGame && !msg.won) {
    if (me.alive) showCard('role', tr('Die Zombies haben dich angesteckt. Jetzt bist du'), tr('Zombie'), tr('Einer von ihnen hat das nicht überlebt. Ab der nächsten Nacht steckst du mit ihnen das Dorf an.'), 'zombie');
  } else if (oldRole && oldRole !== 'zombie' && me?.role === 'zombie' && inGame && !msg.won) {
    showCard('role', tr('Du bist gestorben und wieder aufgestanden. Jetzt bist du'), tr('Zombie'), tr('Ab der nächsten Nacht steckst du mit den anderen Zombies das Dorf an. Stirbst du nochmals, bist du ausgeschieden.'), 'zombie');
  } else if (inGame && !isNarrator && me?.role !== oldRole && helpOf(me?.role)) showRole();
  if (me?.alive && !msg.won && (msg.cat === myId) !== (oldCat === myId)) {
    if (msg.cat === myId) showCat(); else showRole(tr('Die Katze ist weitergezogen. Du bist wieder'));
  }
  if (msg.mayor && !oldMayor && msg.mayor !== myId && !isNarrator && !WATCH && !cardKind) showCard('mayor', tr`${player(msg.mayor)?.name} ist`, tr('Bürgermeister'), tr('Diese Stimme zählt ab jetzt doppelt.'), 'mayor');
  if (dug && !oldDug) showCard('dug', tr`${player(dug.id)?.name} war`, roleName(dug.role), '', dug.role);
  if (seen && !oldSeen) showCard('seen', tr`${player(seen.id)?.name} ist`, tr(SIDES[seen.side]), '');
  if (msg.rhymer === myId && oldRhymer !== myId) showCard('rhyme', tr('Göthe hat dich verzaubert'), tr('Sprich in Reimen'), tr('So gut du kannst, bis zur nächsten Nacht.'), 'goethe');
  if (msg.won && !oldWon && !WATCH) { // Zuschauer lesen es in der Zeile oben
    const [big, why] = WON[msg.won];
    showCard('won', tr('Die Partie ist zu Ende'), tr(big), tr(why) + (msg.pair ? ` ${tr('Alle Rollen sind jetzt aufgedeckt.')}` : ''));
  }
  if (!WATCH) showTask(msg, isNarrator, me);
  arrange(); // zuletzt, weil die Höhe der Fussleiste zählt
  hits.forEach(([id, bird], i) => setTimeout(fly, i * 500, id, bird));
  // Bei der ersten Wahl gleitet die Kachel des Amor oft noch in die Mitte.
  loved.forEach((id, i) => setTimeout(shoot, i * 350, id, 'love'));
  dosed.forEach((id) => shoot(id, 'ward'));
  if (pen) setTimeout(flyQuill, wasNight !== night ? 1150 : 0, pen); // zuerst gleiten die Kacheln an ihren Platz
  if (attack) startRaid(attack);
  // Am Morgen gleiten die Kacheln zuerst an ihren Platz.
  if (scenes.length) setTimeout(() => scenes.forEach(([id, kind]) => playScene(id, kind)), wasNight && !night ? 1000 : 0);
}

// ---------- Rettung und Tod ----------

// Was seit dem letzten Stand geschah. Wodurch jemand gestorben ist, erfährt niemand.
function sceneOf(old, now, morning, banished, justNow) {
  if (!old) return null;
  if (banished && justNow && old.alive) return room.sentence; // auch wer danach als Zombie wieder aufsteht
  if (old.alive && !now.alive) return banished ? room.sentence : 'skull';
  if (morning) return now.alive ? { healed: 'heal', guarded: 'ward' }[now.fate] : null;
  return now.aura && now.aura !== old.aura ? now.aura : null;
}

// Stellung der Eckzähne in Prozent der Kachelbreite, ganz zu treffen sich die Reihen in der Mitte.
const JAWS = { 0: 0, 20: 15, 50: 23 };
const setJaws = (seat, to) => seat.jaws.style.setProperty('--b', to);

function burst(seat, kind) {
  const el = make('div', 'burst', seat.fx), art = fxArt(room.design);
  el.dataset.kind = kind;
  if (kind === 'burn' || kind === 'hang') return playVerdict(el, kind, painted(room.design));
  if (kind === 'heal') el.innerHTML = Array.from({ length: 12 }, (_, i) => `<b style="left:${6 + ((i * 37) % 88)}%;animation-delay:${(i % 6) * 0.13}s"></b>`).join('');
  else if (art[kind] && kind !== 'love') el.innerHTML = art[kind];
  setTimeout(() => el.remove(), 2400);
}
const playScene = (id, kind) => { if (seats.has(id)) burst(seats.get(id), kind); };

// ---------- Möwe und Taube ----------

const BIRDS = { gull: { mark: 'gullSplat', art: SOARING }, dove: { mark: 'splat', art: FLYING } };

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const flying = new Set(); // «id,Vogel», solange der Vogel noch unterwegs ist
const spot = (el) => { // Zielplatz, auch wenn die Kachel noch gleitet
  const [x, y] = el.style.transform.match(/-?[\d.]+/g).map(Number);
  return { x, y, w: parseFloat(el.style.width) };
};

// Nachts startet sie bei ihrer Person. Am Morgen kommt sie für die anderen von ausserhalb, das verrät niemanden.
function fly(id, kind) {
  const { mark, art } = BIRDS[kind];
  if (!seats.has(id)) { flying.delete(`${id},${kind}`); return; }
  const target = seats.get(id).el, from = room.phase === 'night' && room.players.find((p) => p.role === kind);
  const to = spot(target), size = Math.max(54, Math.min(110, to.w * 0.45));
  const end = [to.x + to.w * 0.78 - size / 2, to.y - size * 0.95];
  let start = [-size * 1.5, end[1] - 60];
  if (from) { const s = spot(seats.get(from.id).el); start = [s.x + s.w / 2 - size / 2, s.y]; }
  const right = end[0] >= start[0], out = [right ? $('grid').clientWidth + size : -size * 2, end[1] - 120];
  const bird = make('div', 'bird', $('grid'));
  bird.innerHTML = art;
  bird.style.width = bird.style.height = `${size}px`;
  bird.classList.toggle('left', !right);
  const step = ([x, y], offset, easing) => ({ transform: `translate(${x}px, ${y}px)`, offset, easing });
  const T = 2600;
  bird.animate([step(start, 0, 'ease-out'), step([(start[0] + end[0]) / 2, Math.min(start[1], end[1]) - 50], 0.3, 'ease-in'), step(end, 0.55, 'ease-in-out'), step(out, 1)], { duration: T, fill: 'forwards' });
  setTimeout(() => {
    flying.delete(`${id},${kind}`);
    const seat = seats.get(id);
    if (seat) { seat[mark].hidden = !player(id)?.[mark]; seat[mark].classList.add('fresh'); }
  }, T * 0.58);
  setTimeout(() => bird.remove(), T);
}

// ---------- Amor und Arzt ----------

const aimed = { love: new Set(), ward: new Set() }; // Ziele, zu denen Pfeil oder Pillen noch unterwegs sind
// Wen Amor diese Nacht gewählt hat, soweit man es sehen darf
const chosen = (msg) => (msg.phase !== 'night' ? null : msg.report?.lovers ?? (msg.task?.duty === 'cupid' ? msg.task.picked : null));
const inLove = (id) => !!(room.report?.lovers ?? room.pair ?? chosen(room) ?? [room.partner]).includes(id);

// Amor schickt einen Pfeil, der Arzt ein paar Pillen. Beim Treffer leuchtet der Rahmen, und Herzen oder Schild erscheinen.
const FLIGHT = {
  love: { from: 'cupid', light: '#ff4fa0', glow: 'love', shown: inLove, send: sendArrow },
  ward: { from: 'doctor', light: '#27d8bd', glow: 'dose', shown: (id) => !!player(id)?.ward, send: sendPills },
};
function shoot(id, kind) {
  const { from: role, light, glow, shown, send } = FLIGHT[kind];
  const from = room.players.find((p) => p.role === role), target = seats.get(id);
  const land = () => {
    aimed[kind].delete(id);
    const seat = seats.get(id);
    if (!seat) return;
    seat[kind].hidden = !shown(id);
    if (seat[kind].hidden) return;
    seat[kind].classList.add('fresh');
    const shine = (power, size) => ({ filter: `brightness(${power}) drop-shadow(0 0 ${size}px ${light}) drop-shadow(0 0 ${size}px ${light})` });
    seat.frame.animate([shine(1, 0), { ...shine(1.7, 16), offset: 0.2 }, { ...shine(1.4, 12), offset: 0.6 }, shine(1, 0)], 1300);
    burst(seat, glow);
  };
  if (!target || !from || from.id === id) { land(); return; } // zu sich selbst fliegt nichts
  const mid = (el) => { const s = spot(el); return [s.x + s.w / 2, s.y + (s.w * 9) / 32, s.w]; };
  setTimeout(land, send(mid(seats.get(from.id).el), mid(target.el)));
}

// Beide liefern, nach wie vielen Millisekunden sie treffen.
function sendArrow([x0, y0], [x1, y1, w]) {
  const long = Math.max(56, Math.min(110, w * 0.36)), wide = long / 5, T = 1000;
  const turn = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 90;
  const el = make('div', 'shaft', $('grid'));
  el.innerHTML = itemSvg('arrow', true, room.design);
  el.style.width = `${wide}px`;
  el.style.height = `${long}px`;
  const step = (x, y, size, opacity, offset, easing) => ({ transform: `translate(${x - wide / 2}px, ${y - long / 2}px) rotate(${turn}deg) scale(${size})`, opacity, offset, easing });
  el.animate([step(x0, y0, 0.6, 0, 0), step(x0, y0, 1, 1, 0.15, 'cubic-bezier(.5, 0, .9, .6)'), step(x1, y1, 1, 1, 0.7), step(x1, y1, 1, 1, 0.85), step(x1, y1, 0.8, 0, 1)], { duration: T, fill: 'forwards' });
  setTimeout(() => el.remove(), T);
  return T * 0.7;
}

function sendPills([x0, y0, w0], [x1, y1, w1]) {
  const art = fxArt(room.design).pills, size = Math.max(18, Math.min(34, w1 * 0.13)), T = 900, GAP = 80, N = 7;
  for (let i = 0; i < N; i++) {
    const el = make('div', 'pill', $('grid')), spin = between(-540, 540);
    el.innerHTML = art[i % art.length];
    el.style.width = el.style.height = `${size}px`;
    const a = [x0 + between(-0.12, 0.12) * w0, y0 + between(-0.08, 0.08) * w0], z = [x1 + between(-0.22, 0.22) * w1, y1 + between(-0.12, 0.12) * w1];
    const top = [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - between(40, 130)]; // im Bogen
    const at = (t, k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * top[k] + t * t * z[k];
    const steps = Array.from({ length: 13 }, (_, n) => { const t = n / 12; return { transform: `translate(${at(t, 0) - size / 2}px, ${at(t, 1) - size / 2}px) rotate(${spin * t}deg)`, opacity: t === 0 || t === 1 ? 0 : 1 }; });
    el.animate(steps, { duration: T, delay: i * GAP, fill: 'both', easing: 'ease-in-out' }).finished.then(() => el.remove(), () => {});
  }
  return T + 3 * GAP;
}

// ---------- Göthes Feder ----------

// Sie steckt im Tintenfass rechts unten an Göthes Rahmen oder am Namensschild der verzauberten Person.
let quillTrip = null; // solange sie unterwegs ist

function planQuill(msg) {
  if (msg.guide.roles.includes('goethe')) fetchQuill(msg.design);
  if (!room || msg.phase === 'lobby') { quillTrip = null; return null; }
  if (room.quill === msg.quill) return null;
  const trip = { from: room.quill, to: msg.quill };
  quillTrip = calm.matches ? null : trip;
  return quillTrip;
}
let quillArt = false;
function fetchQuill(design) {
  if (quillArt || !painted(design)) return;
  quillArt = true;
  for (const name of ['federkiel', 'tintenfass']) new Image().src = `finster/${name}.webp`;
}

// Zuhause ist sie nur, wenn sie niemand hat und sie nicht mehr fliegt.
function drawQuill(id) {
  const seat = seats.get(id), p = player(id);
  if (!seat || !p) return;
  seat.quill.hidden = room.quill !== id || !!quillTrip;
  drawFrame(seat, p);
}
function drawFrame(seat, p) {
  const role = seat.el.dataset.role, icon = room.guide.custom[p.role]?.icon;
  const ready = role === 'goethe' ? !room.quill && !quillTrip : !!p.items?.arrow; // Feder im Fass, Pfeil am Bogen
  const look = `${role} ${room.design} ${ready} ${icon}`;
  if (seat.shown === look) return;
  seat.shown = look;
  seat.frame.innerHTML = frameSvg(role, room.design, ready, icon);
}

// Wer nicht weiss, wer Göthe ist, sieht sie am Morgen von oben kommen und am Abend nach oben verschwinden.
function flyQuill(trip) {
  if (quillTrip !== trip) return;
  const land = () => {
    if (quillTrip !== trip) return;
    quillTrip = null;
    for (const id of seats.keys()) drawQuill(id);
    if (room.quill) seats.get(room.quill)?.quill.animate([{ rotate: '-14deg' }, { rotate: '10deg' }, { rotate: '-5deg' }, { rotate: '0deg' }], 520);
  };
  const home = room.players.find((p) => p.role === 'goethe' && !isCat(p.id))?.id;
  // Federspitze und Höhe der Feder am jeweiligen Platz
  const at = (id) => {
    if (!seats.has(id)) return null;
    const { el, tag } = seats.get(id), s = spot(el);
    if (id === home && id !== trip.to && id !== trip.from) return { x: s.x + s.w * 0.943, y: s.y + s.w * 0.522, h: s.w * 0.132 };
    const box = el.getBoundingClientRect(), t = tag.getBoundingClientRect(), k = s.w / box.width;
    return { x: s.x + (t.right - box.left) * k - s.w * 0.012, y: s.y + (t.top + t.height / 2 - box.top) * k, h: s.w * 0.21 };
  };
  const a0 = at(trip.from ?? home), z0 = at(trip.to ?? home);
  if (!a0 && !z0) { land(); return; }
  const a = a0 ?? { ...z0, x: z0.x + z0.h, y: -z0.h }, z = z0 ?? { ...a0, x: a0.x + a0.h, y: -a0.h };
  const T = 1500, N = 24, size = Math.max(a.h, z.h), top = [(a.x + z.x) / 2, Math.max(size, Math.min(a.y, z.y) - 70)];
  const el = make('div', 'pen', $('grid'));
  el.innerHTML = fxArt(room.design).quill;
  el.style.height = `${size}px`;
  const mix = (t, p, q, r) => (1 - t) ** 2 * p + 2 * (1 - t) * t * q + t * t * r;
  el.animate(Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, sway = Math.sin(t * Math.PI * 4) * 16 * Math.sin(t * Math.PI); // schwingt, als ob sie schreibt
    return { transform: `translate(${mix(t, a.x, top[0], z.x)}px, ${mix(t, a.y, top[1], z.y) - size}px) rotate(${sway}deg) scale(${(a.h + (z.h - a.h) * t) / size})` };
  }), { duration: T, easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(() => { el.remove(); land(); }, T);
}

// ---------- Luftschlag ----------

// Bis die Bomben fallen, sehen die Ziele noch lebendig aus, und die Jets stehen am Rahmen.
let raid = null; // { from, to, held: Set, docked, scenes }

// Nimmt die Todeszeichen der Getroffenen aus scenes heraus, sie kommen erst nach dem Einschlag.
function planRaid(msg, scenes) {
  if (painted(msg.design) && msg.guide.roles.includes('carrier')) fetchRaid();
  if (msg.phase === 'lobby') raid = null;
  if (!room || calm.matches || !msg.strike || room.strike) return null;
  const { from, to, also } = msg.strike, held = new Set([...to, ...also]);
  raid = { from, to, held, docked: true, scenes: new Map() };
  for (let i = scenes.length - 1; i >= 0; i--) if (held.has(scenes[i][0])) raid.scenes.set(...scenes.splice(i, 1)[0]);
  return raid;
}
let raidArt = false;
function fetchRaid() {
  if (raidArt) return;
  raidArt = true;
  for (const name of ['icon-jet', 'bombe', 'explosion']) new Image().src = `finster/${name}.webp`;
}
function startRaid(now) {
  const free = (id) => {
    const seat = seats.get(id), p = player(id);
    if (!now.held.delete(id) || raid !== now || !seat || !p) return;
    seat.el.classList.toggle('dead', !p.alive);
    if (now.scenes.has(id)) setTimeout(playScene, 1000, id, now.scenes.get(id));
  };
  const home = seats.get(now.from), art = fxArt(room.design);
  playStrike({
    grid: $('grid'), art: { ...art, jet: itemSvg('jet1', true, room.design) },
    from: home && { ...spot(home.el), docks: [...home.items.children].map((el) => el.offsetTop + home.items.offsetTop + el.offsetHeight / 2) },
    targets: now.to.filter((id) => seats.has(id)).map((id) => ({ ...spot(seats.get(id).el), el: seats.get(id).el, id })),
    off() { now.docked = false; const p = player(now.from); if (home && p) drawItems(home, p); },
    hit(id) { if (seats.has(id)) burst(seats.get(id), 'blast'); free(id); },
    end() { for (const id of [...now.held]) free(id); if (raid === now) raid = null; },
  });
}

// ---------- Katze ----------

const showCat = () => showCard('cat', tr('Heute sitzt bei dir'), tr('Die Katze'), tr(CAT_HELP), 'cat');
const isCat = (id) => !!room && room.cat === id;
const hush = (seat, id) => { seat.audio.muted = seat.muted || seat.hidden || isCat(id); };

// Ein Schrittzyklus dauert 0,85 s und trägt sie 7,9 % der Kachelbreite weit. So rutschen die Pfoten nicht.
const CAT_PACE = 850 / 7.9;
const CAT_POSE = { side: 0, half: 1, narrow: 2, front: 3, sit: 4, mew: 5, crouch: 6, lie: 7 };

// Sie läuft auf dem Rahmen vor der Kamera durch, bleibt stehen, setzt oder legt sich hin und verschwindet auch mal kurz.
async function prowl(seat) {
  const ledge = make('div', 'ledge', seat.den), el = seat.cat = make('div', 'cat', ledge), nap = (ms) => new Promise((done) => setTimeout(done, ms));
  seat.den.insertAdjacentHTML('beforeend', catFront(room.design));
  for (const layer of ['gang', 'steht', 'posen']) make('i', layer, el);
  const here = () => seat.cat === el; // sonst ist sie inzwischen weitergezogen
  const pose = async (name, ms) => {
    el.dataset.pose = name in CAT_POSE ? 'posen' : name;
    if (name in CAT_POSE) el.style.setProperty('--p', CAT_POSE[name]);
    await nap(ms);
  };
  let x = -20;
  const place = (to) => { el.style.left = `${x = to}%`; };
  if (calm.matches) { place(35); pose('lie', 0); return; }
  const turn = async (back) => {
    if (el.classList.contains('back') === back) return;
    for (const p of ['side', 'half', 'narrow']) await pose(p, 75);
    await pose('front', 130);
    el.classList.toggle('back', back);
    for (const p of ['narrow', 'half', 'side']) await pose(p, 75);
  };
  const walk = async (to) => {
    if (x > 0 && x < 100) await turn(to < x); else el.classList.toggle('back', to < x);
    if (!here()) return;
    pose('gang', 0);
    seat.stroll = el.animate([{ left: `${x}%` }, { left: `${to}%` }], { duration: Math.abs(to - x) * CAT_PACE, fill: 'forwards' });
    if (el.classList.contains('mew')) seat.stroll.pause();
    await seat.stroll.finished.catch(() => {});
    place(to);
    seat.stroll.cancel();
    seat.stroll = null;
  };
  while (here()) {
    // Ausruhen neben dem Namensschild, damit es die Pfoten nicht verdeckt
    const left = x < 0 || x > 100 ? Math.random() < 0.5 : x > 50;
    await walk(left ? between(19, 25) : between(75, 81));
    await pose('steht', between(1200, 3400));
    const mood = Math.random();
    if (mood < 0.45) { await pose('crouch', 220); await pose('lie', between(6000, 12000)); await pose('crouch', 260); await pose('steht', between(400, 1200)); }
    else if (mood < 0.65) { await pose('half', 120); await pose('sit', between(3000, 6000)); await pose('half', 140); await pose('steht', between(300, 900)); }
    if (Math.random() < 0.45) {
      await walk(x < 50 ? -20 : 120);
      await nap(between(800, 3000));
      place(Math.random() < 0.5 ? -20 : 120);
    }
  }
}

function drawCat(seat, on) {
  if (on === !!seat.cat) return;
  if (on) { prowl(seat); return; }
  const old = seat.cat, ledge = old.parentElement;
  seat.cat = null;
  ledge.nextElementSibling.remove();
  old.animate({ opacity: 0 }, { duration: 500, fill: 'forwards' });
  setTimeout(() => { seat.stroll?.finish(); ledge.remove(); }, 500);
}

// Die Bilder früh laden, damit sie beim ersten Auftritt da ist.
const catArt = new Set();
function fetchCat({ design, guide }) {
  if (!guide?.roles.includes('cat') || catArt.has(design)) return;
  catArt.add(design);
  for (const part of ['gang', 'steht', 'posen']) new Image().src = `finster/nackt${painted(design) ? '' : '-m'}-${part}.webp`;
}

// Will die Person sprechen, miaut die Katze einmal. Erst nach einer Pause wieder.
function speakAsCat(seat, now) {
  const fresh = now - seat.heardAt > 1200 && now - seat.mewAt > 2500;
  seat.heardAt = now;
  if (!fresh || !seat.cat) return;
  seat.mewAt = now;
  const el = seat.cat;
  const mouth = (p) => el.style.setProperty('--mew', CAT_POSE[p]); // hinsetzen, Maul auf, Maul zu, weiter
  mouth('sit');
  el.classList.add('mew');
  seat.stroll?.pause();
  setTimeout(mouth, 140, 'mew');
  setTimeout(mouth, 1000, 'sit');
  setTimeout(() => { el.classList.remove('mew'); if (seat.stroll?.playState === 'paused') seat.stroll.play(); }, 1250);
  if (!seat.muted) meow();
}

// Aus Tönen gebaut, ohne Tondatei: Die Stimme steigt und fällt, zwei Filter formen «i-a-u».
function meow() {
  const t = audioCtx.currentTime, T = between(0.7, 0.95), base = between(430, 560);
  const voice = audioCtx.createOscillator(), out = audioCtx.createGain();
  const slide = (param, ...points) => { param.setValueAtTime(points[0], t); points.slice(1).forEach((v, i) => param.exponentialRampToValueAtTime(v, t + (T * (i + 1)) / (points.length - 1))); };
  voice.type = 'sawtooth';
  slide(voice.frequency, base * 0.8, base * 1.35, base * 1.3, base * 1.05, base * 0.7);
  for (const [q, level, ...path] of [[4, 1, 500, 900, 1100, 800, 450], [7, 0.7, 2300, 2100, 1500, 1200, 850]]) {
    const filter = audioCtx.createBiquadFilter(), gain = audioCtx.createGain();
    filter.type = 'bandpass';
    filter.Q.value = q;
    gain.gain.value = level;
    slide(filter.frequency, ...path);
    voice.connect(filter).connect(gain).connect(out);
  }
  slide(out.gain, 0.001, 0.5, 0.55, 0.35, 0.001);
  out.connect(audioCtx.destination);
  voice.start(t);
  voice.stop(t + T);
}

// Was heute geschehen ist. Rollen werden dabei nie genannt.
function dayText({ round, died, risen, poll, dragLog, strike, rhymer, cat, catLeft, catGift, catGiven }, names) {
  const parts = [], dieToo = (ids) => (ids.length > 1 ? tr`${names(ids)} sterben ebenfalls` : tr`${names(ids)} stirbt ebenfalls`);
  if (poll?.stage === 'count') parts.push(tr('Die Stimmen werden ausgezählt'));
  else if (poll?.tie) parts.push(tr`Gleichstand zwischen ${names(poll.tie)}. Gleich folgt die Stichwahl`);
  else if (poll?.stage === 'shown') parts.push(tr('Das Resultat steht fest. Gleich folgt das Todesurteil'));
  else if (poll?.stage === 'open') parts.push(poll.round === 2 ? tr`Stichwahl zwischen ${names(poll.among)}` : tr('Wer soll hingerichtet werden? Stimmt ab'));
  else if (poll) {
    parts.push(poll.goat ? tr`Wieder Gleichstand. ${names([poll.out])} wird als Bauernopfer hingerichtet` : tr`${names([poll.out])} wird hingerichtet`);
    if (poll.also.length) parts.push(dieToo(poll.also));
  } else parts.push(died.length > 1 ? tr`${names(died)} haben die Nacht nicht überlebt` : died.length ? tr`${names(died)} hat die Nacht nicht überlebt` : tr('Alle haben die Nacht überlebt'));
  if (rhymer && !poll) parts.push(tr`${names([rhymer])} ist verzaubert und spricht in Reimen`);
  for (const { from, to, also } of dragLog) {
    parts.push(tr`${names([from])} reisst ${names([to])} mit`);
    if (also.length) parts.push(dieToo(also));
  }
  if (strike?.from) {
    parts.push(tr`${names([strike.from])} löst einen Luftschlag auf ${names(strike.to)} aus`);
    if (strike.also.length) parts.push(dieToo(strike.also));
  }
  if (risen.length) parts.push(risen.length > 1 ? tr`${names(risen)} stehen als Zombie wieder auf` : tr`${names(risen)} steht als Zombie wieder auf`);
  if (catGift) parts.push(tr`${names([catGift])} entscheidet, was mit der Katze geschieht`);
  if (catGiven?.every(player)) parts.push(tr`${names([catGiven[0]])} übergibt die Katze an ${names([catGiven[1]])}`);
  if (cat && !poll) parts.push(tr`Die Katze sitzt bei ${names([cat])}`);
  if (catLeft) parts.push(tr('Die Katze ist nicht mehr im Spiel'));
  return tr`Tag ${round}: ${parts.join('. ')}`;
}

// ---------- Fähigkeiten ----------

function showTask(msg, isNarrator, me) {
  const nameOf = (id) => player(id)?.name, all = (ids) => listed(ids.map((id) => nameOf(id) ?? '?'));
  const { task, report, poll } = msg;
  let text = '';
  if (report?.win) text = tr`${tr(WON[report.win][0])}. ${tr(WON[report.win][1])} Das siehst erst du.`;
  else if (msg.won) text = '';
  else if (task) {
    text = {
      werewolf: () => (task.victim ? tr`Euer Opfer: ${nameOf(task.victim)}` : task.votes.length ? tr('Ihr seid euch noch nicht einig.') : tr('Wählt gemeinsam ein Opfer.')),
      seer: () => (task.seen ? { good: tr`${nameOf(task.seen.id)} ist gut.`, evil: tr`${nameOf(task.seen.id)} ist böse.`, neutral: tr`${nameOf(task.seen.id)} ist neutral.` }[task.seen.side] : tr('Wen möchtest du prüfen? Du hast eine Wahl pro Nacht.')),
      witch: () => [
        ...(msg.mode !== 'zombie' ? [task.prey.length ? tr`Opfer der Werwölfe: ${nameOf(task.prey[0])}.` : tr('Die Werwölfe haben diese Nacht kein Opfer.')]
          : !task.prey.length ? [tr('Die Zombies stecken diese Nacht niemanden an.')]
          : [tr`Diese Nacht angesteckt: ${all(task.prey)}.`, !task.healUsed && (task.heal ? tr`Du heilst ${nameOf(task.heal)}.` : task.prey.length > 1 && tr('Eine Person davon kannst du heilen.'))]),
        task.healUsed && tr('Dein Heiltrank ist verbraucht.'),
        task.poisonUsed ? tr('Dein Gifttrank ist verbraucht.') : tr('Vergiften kannst du, musst aber nicht.'),
      ].filter(Boolean).join(' '),
      doctor: () => (task.picked.length ? tr`Du schützt ${nameOf(task.picked[0])}.` : tr('Wen möchtest du heute Nacht schützen?')),
      cupid: () => (task.picked.length === 2 ? tr`Verliebt: ${all(task.picked)}` : tr(task.picked.length ? 'Wähle noch eine Person, die sich verliebt.' : 'Wähle zwei Personen, die sich verlieben.')),
      digger: () => (task.dug ? tr`${nameOf(task.dug.id)} war ${roleName(task.dug.role)}.` : tr('Wen möchtest du ausgraben? Du hast eine Wahl pro Nacht.')),
      escort: () => (task.picked.length ? tr`Du schläfst bei ${nameOf(task.picked[0])}. Du kannst das noch ändern.` : tr('Bei wem möchtest du schlafen? Du kannst auch zu Hause bleiben.')),
      zombie: () => (task.picked.length ? tr`Du steckst ${nameOf(task.picked[0])} an. Du kannst das noch ändern.` : tr('Wen möchtest du anstecken?')),
      [task.duty === 'gull' ? 'gull' : 'dove']: () => (task.picked.length ? tr`${nameOf(task.picked[0])} ist getroffen. ${task.left ? lacking(task.left) : tr('Damit hast du alle')}.` : tr('Wen möchtest du bekacken? Deine Wahl gilt sofort.')),
      goethe: () => (task.picked.length ? tr`${nameOf(task.picked[0])} spricht morgen in Reimen.` : tr('Wen möchtest du verzaubern?')),
      custom: () => (task.picked.length ? task.max > 1 ? tr`Gewählt (${task.picked.length} von ${task.max}): ${task.picked.map(nameOf).join(', ')}. Du kannst das noch ändern.` : tr`Gewählt: ${nameOf(task.picked[0])}. Du kannst das noch ändern.` : tr`Du kannst ${people(task.max)} auswählen, musst aber nicht.`),
      drag: () => (task.left > 1 ? tr`Du scheidest aus. Du kannst noch ${task.left} Personen mitreissen.` : tr('Du scheidest aus. Wen reisst du mit?')),
      strike: () => (!task.picked.length ? tr(task.need === 1 ? 'Du scheidest aus. Wähle ein Ziel für deinen Luftschlag.' : 'Du scheidest aus. Wähle zwei Ziele für deinen Luftschlag.')
        : task.picked.length < task.need ? tr`Ziel: ${nameOf(task.picked[0])}. Wähle noch eine Person.`
        : task.need > 1 ? tr`Ziele: ${all(task.picked)}. Die Jets sind startklar.` : tr`Ziel: ${nameOf(task.picked[0])}. Die Jets sind startklar.`),
      cat: () => tr('Du wirst hingerichtet. Wem übergibst du die Katze? Du darfst sie auch mitnehmen, dann ist sie aus dem Spiel.'),
      vote: () => (task.picked.length ? tr`Deine Stimme: ${nameOf(task.picked[0])}. Du kannst sie noch ändern.` : tr('Wer soll hingerichtet werden? Deine Stimme sieht vorerst nur der Erzähler.')),
      banish: () => `${tr(poll.leaders.length ? 'Wieder Gleichstand.' : 'Niemand hat abgestimmt.')} ${poll.choice ? tr`Hingerichtet wird ${nameOf(poll.choice)}.` : tr('Bestimme, wer hingerichtet wird.')}`,
    }[task.duty]();
  } else if (me?.alive && msg.cat === myId) {
    text = tr('Die Katze sitzt bei dir. Bis zum nächsten Morgen kannst du nichts tun.');
  } else if (me?.awake && msg.custom) {
    text = tr('Der Erzähler sagt dir, was du tun kannst.');
  } else if (msg.partner && (me.awake || msg.phase === 'day') && me.alive) {
    text = tr`Du bist verliebt in ${nameOf(msg.partner)}. Stirbt eine Person von euch, stirbt auch die andere.`;
  } else if (isNarrator && msg.phase === 'day' && report.drags.length) {
    text = report.drags.map((id) => {
      const who = `${nameOf(id)} (${roleName(player(id).role)})`;
      if (player(id).role !== 'carrier') return tr`${who} darf noch jemanden mitreissen`;
      return report.aims.length ? tr`${who} kann noch einen Luftschlag auslösen, Ziel: ${all(report.aims)}` : tr`${who} kann noch einen Luftschlag auslösen`;
    }).join('. ') + '.';
  } else if (isNarrator && msg.catGift) {
    text = tr`${nameOf(msg.catGift)} darf die Katze noch jemandem übergeben oder mitnehmen.`;
  } else if (isNarrator && poll?.stage === 'open') {
    text = poll.missing.length ? tr`Noch keine Stimme: ${poll.missing.map(nameOf).join(', ')}` : tr('Alle haben abgestimmt.');
  } else if (isNarrator && poll?.stage === 'count') {
    const n = tally(poll, poll.now.filter(([, to]) => to === poll.leaders[0]));
    text = poll.scapegoat
      ? tr`Wieder Gleichstand. ${nameOf(poll.scapegoat)} ist das Bauernopfer und wird hingerichtet. Das siehst erst du.`
      : poll.leaders.length > 1
      ? tr`Gleichstand mit je ${voices(n)}: ${poll.leaders.map(nameOf).join(', ')}`
      : tr`Hingerichtet wird ${nameOf(poll.leaders[0])} mit ${voices(n)}. Das siehst erst du.`;
  } else if (isNarrator && poll?.tie) {
    text = tr('Alle sehen die Stimmen. Mit der Stichwahl verschwinden sie wieder.');
  } else if (isNarrator && poll?.stage === 'shown') {
    text = poll.scapegoat ? tr`Alle sehen die Stimmen. Hingerichtet wird ${nameOf(poll.verdict)} als Bauernopfer, sobald du das Todesurteil vollstreckst.` : tr`Alle sehen die Stimmen. Hingerichtet wird ${nameOf(poll.verdict)}, sobald du das Todesurteil vollstreckst.`;
  } else if (isNarrator && msg.phase === 'day' && !poll && report.marks.length) {
    text = tr`Auswahl der Nacht: ${report.marks.map(marked).join('. ')}`;
  } else if (isNarrator && msg.phase === 'night') {
    const dying = report.doomed.filter((id) => !report.rising.includes(id));
    const parts = [];
    if (dying.length) parts.push(tr`Stirbt nach jetzigem Stand: ${all(dying)}`);
    else if (!report.bitten && !report.rising.length) parts.push(tr('Nach jetzigem Stand stirbt niemand'));
    if (report.rising.length) parts.push(tr`Wird zum Zombie: ${all(report.rising)}`);
    if (report.catching.length) parts.push(tr`Wird angesteckt: ${all(report.catching)}`);
    if (report.bitten) parts.push(msg.mode === 'zombie' ? tr`${nameOf(report.bitten)} ist das Krokodil und wird zum Zombie, dafür stirbt ein zufälliger Zombie` : tr`${nameOf(report.bitten)} ist das Krokodil und wird zum Werwolf, dafür stirbt ein zufälliger Werwolf`);
    text = `${parts.join('. ')}.`;
    // Sitzt die Katze bei der aufgerufenen Rolle, wacht niemand auf.
    const called = msg.players.filter((p) => p.alive && p.role && p.role === report.current);
    if (called.length && called.every((p) => p.id === msg.cat)) text = tr`${nameOf(msg.cat)} hat die Katze und schläft weiter. Rufe die Rolle nur zum Schein auf.`;
    const own = msg.settings.custom[report.current];
    if (own?.wakes && own.picks && called.some((p) => p.id !== msg.cat)) {
      const mine = report.marks.find(([from]) => from === called[0].id);
      text = mine ? marked(mine) : tr`${own.name} hat noch niemanden ausgewählt.`;
    }
    if (report.thinking.length) text = report.thinking.length > 1 ? tr`${all(report.thinking)} überlegen noch.` : tr`${nameOf(report.thinking[0])} überlegt noch.`;
  }
  $('taskText').textContent = text;
  $('task').hidden = !text;
  $('healBtn').hidden = !(task?.duty === 'witch' && msg.mode !== 'zombie' && task.prey.length && !task.healUsed);
  face($('healBtn'), 'heal', tr(task?.heal ? 'Heiltrank gegeben' : 'Heiltrank geben'));
  $('healBtn').setAttribute('aria-pressed', !!task?.heal);
  const drags = isNarrator && msg.phase === 'day' && report?.drags.length > 0, stop = drags || (isNarrator && !!msg.catGift);
  $('doneBtn').hidden = !(task?.mayStop || stop);
  $('winBtn').hidden = $('goonBtn').hidden = !isNarrator || !report?.win;
  $('launchBtn').hidden = task?.duty !== 'strike';
  $('launchBtn').disabled = task?.picked.length !== task?.need;
  $('doneBtn').textContent = tr(task?.duty === 'strike' ? 'Kein Luftschlag' : drags ? (report.drags.every((id) => player(id).role === 'carrier') ? 'Kein Luftschlag' : 'Mitreissen beenden') : stop ? 'Katze geht mit' : task?.duty === 'cat' ? 'Katze mitnehmen' : 'Fertig');
}
// Wen eine eigene Rolle nachts gewählt hat. Die Wirkung setzt der Erzähler selbst um.
const marked = ([from, to]) => tr`${roleName(player(from)?.role)} wählt ${to.map((id) => player(id)?.name).join(', ')}`;

$('healBtn').onclick = () => act('heal');
$('launchBtn').onclick = () => act('launch');
$('doneBtn').onclick = () => act('done');
$('winBtn').onclick = () => act('win');
$('goonBtn').onclick = () => act('goon');
$('voteBtn').onclick = (e) => e.detail < 2 && act( // ein Doppelklick auf «Resultat zeigen» soll niemanden hinrichten
  !room.poll ? 'vote' : { open: 'count', count: 'reveal', shown: room.poll.tie ? 'runoff' : 'execute' }[room.poll.stage]);
$('resultBtn').onclick = () => act('results');
$('recountBtn').onclick = () => act('count');

// Die Stimme des öffentlichen Bürgermeisters zählt doppelt.
const voices = (n) => (n === 1 ? tr('1 Stimme') : tr`${n} Stimmen`);
const lacking = (n) => (n === 1 ? tr('Es fehlt noch 1 Person') : tr`Es fehlen noch ${n} Personen`);
const tally = (poll, ballots) => ballots.length + ballots.filter(([from]) => from === poll.double).length;

// Kleiner Hinweis auf der Kachel: Stimmen des Rudels, für den Erzähler auch alles andere.
function markOf(id) {
  const { task, report } = room;
  const marks = [];
  if (room.mayor === id && room.phase === 'day' && player(id)?.alive && !isCat(id)) marks.push(tr('Stimme zählt doppelt'));
  const was = report?.former.find(([who]) => who === id);
  if (was) marks.push(tr`war ${roleName(was[1])}`);
  else if (report?.turned === id) marks.push(tr('war Krokodil'));
  if (report?.infected.includes(id)) marks.push(tr('angesteckt'));
  const votes = (report ?? task)?.votes?.filter(([, to]) => to === id).map(([from]) => player(from)?.name) ?? [];
  if (votes.length) marks.push(tr`Opfer von ${votes.join(', ')}`);
  const { poll } = room;
  if (poll) {
    const ballots = (poll.now ?? poll.votes).filter(([, to]) => to === id), n = tally(poll, ballots);
    if (n) marks.push(`${voices(n)} (${ballots.map(([from]) => player(from)?.name + (from === poll.double ? ' ×2' : '')).join(', ')})`);
  }
  if (report) {
    for (const [from, to] of report.marks) if (to.includes(id)) marks.push(tr`gewählt von ${roleName(player(from)?.role)}`);
    if (room.phase === 'day') return marks.join(' · ');
    if (report.seen?.id === id) marks.push(tr`geprüft: ${tr(SIDES[report.seen.side])}`);
    if (report.guard === id) marks.push(tr('geschützt'));
    if (report.heal && player(id)?.aura === 'heal') marks.push(tr('geheilt'));
    if (report.catching.includes(id)) marks.push(tr('wird angesteckt'));
    if (report.poison === id) marks.push(tr('vergiftet'));
    if (report.visit === id) marks.push(tr('hat Besuch'));
    if (report.dug === id) marks.push(tr('ausgegraben'));
  }
  return marks.join(' · ');
}

// ---------- Einstellungen ----------

// Zuoberst die Dorfbewohner, darunter klappt jede Gruppe auf.
const GROUPS = [
  ['', ['villager']],
  ['Aktive Rollen', ['werewolf', 'zombie', 'seer', 'witch', 'doctor', 'cupid', 'goethe', 'digger', 'escort', 'gull', 'dove']], // handeln nachts
  ['Passive Rollen', ['hunter', 'carrier', 'fool', 'mayor', 'croc', 'pawn']],
  ['Spezial-Rollen', [...CUSTOM, 'cat']],
];
const ROLE_NOTE = { seer: 'Erfährt nur die Gesinnung einer Person, nie die Rolle.' };

// Beschreibung der Rolle: Maus über dem Icon, antippen oder mit der Tastatur anwählen
const ownRole = (role) => tr`Eigene Rolle ${role.at(-1)}`;
const titleOf = (role) => tr(ROLE_NAMES[role]) ?? ownRole(role);
const roleTip = make('div', '', $('settings'));
roleTip.id = 'roleTip';
roleTip.role = 'tooltip';
roleTip.popover = 'manual';
const hideTip = () => { if (roleTip.matches(':popover-open')) roleTip.hidePopover(); };
function showTip(art, role) {
  const c = room.settings?.custom[role];
  const name = c?.name || titleOf(role);
  roleTip.replaceChildren();
  make('div', 'roleart', roleTip).innerHTML = roleArt(role, room.design, c?.icon);
  make('h3', '', roleTip).textContent = name;
  make('p', '', roleTip).textContent = describe(role, c);
  if (!roleTip.matches(':popover-open')) roleTip.showPopover();
  // Unter dem Icon, sonst darüber, immer ganz im Bild
  const b = art.getBoundingClientRect(), w = roleTip.offsetWidth, h = roleTip.offsetHeight;
  const y = b.bottom + 6 + h <= innerHeight - 8 ? b.bottom + 6 : b.top - 6 - h;
  roleTip.style.left = `${Math.max(8, Math.min(b.left, innerWidth - w - 8))}px`;
  roleTip.style.top = `${Math.max(8, y)}px`;
}
function explain(art, role) {
  art.tabIndex = 0;
  art.role = 'button';
  fix(art, 'ariaLabel', () => tr`Beschreibung ${titleOf(role)}`);
  art.setAttribute('aria-describedby', 'roleTip');
  const show = () => showTip(art, role);
  art.onpointerenter = (e) => { if (e.pointerType === 'mouse') show(); };
  art.onpointerleave = (e) => { if (e.pointerType === 'mouse') hideTip(); };
  art.onclick = show;
  art.onfocus = () => { if (art.matches(':focus-visible')) show(); };
  art.onblur = hideTip;
}
$('settings').addEventListener('pointerdown', (e) => { if (!e.target.closest('.roleart')) hideTip(); });
$('settings').addEventListener('close', hideTip);
$('settings').addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !roleTip.matches(':popover-open')) return;
  e.preventDefault(); // schliesst nur die Beschreibung, nicht die Einstellungen
  hideTip();
});
const setRows = new Map();
const setGroups = [];
for (const [title, roles] of GROUPS) {
  let box = $('setRows');
  if (title) {
    box = make('details', '', box);
    box.open = !setGroups.length;
    const head = make('summary', '', box);
    fixText(head, title);
    setGroups.push({ roles, count: make('span', '', head) });
  }
  for (const role of roles) addRole(role, box);
}
function addRole(role, box) {
  const line = make('div', 'line', box);
  line.dataset.role = role;
  const art = make('div', 'roleart', line);
  explain(art, role);
  const label = make('div', 'who', line);
  const own = CUSTOM.includes(role);
  let nameField = null, rulesBtn = null;
  if (own) { // freier Name, daneben die Regeln
    const cell = make('div', 'own', label);
    line.classList.add('wide');
    nameField = make('input', '', cell);
    rulesBtn = make('button', '', cell);
    rulesBtn.type = 'button';
    fix(rulesBtn, 'textContent', 'Regeln');
    rulesBtn.onclick = () => openRules(role);
    nameField.maxLength = 16;
    fix(nameField, 'placeholder', () => ownRole(role));
    fix(nameField, 'ariaLabel', () => tr`Name der eigenen Rolle ${role.at(-1)}`);
    nameField.onchange = () => act('config', { role, name: nameField.value });
  } else fixText(label, ROLE_NAMES[role]);
  if (ROLE_NOTE[role]) fix(make('small', '', label), 'textContent', ROLE_NOTE[role]);
  const td = make('div', 'count', line);
  let field;
  if (role === 'werewolf' || role === 'zombie') {
    field = make('select', '', td);
    for (const n of [1, 2, 3, 4]) field.add(new Option(n, n));
    fix(field, 'ariaLabel', role === 'zombie' ? 'Anzahl Zombies' : 'Anzahl Werwölfe');
    field.onchange = () => act('config', { [role === 'zombie' ? 'zombies' : 'wolves']: Number(field.value) });
  } else if (role === 'villager') field = make('span', '', td);
  else {
    const label = make('label', '', td);
    field = make('input', '', label);
    field.type = 'checkbox';
    fixText(label, 'dabei');
    fix(field, 'ariaLabel', () => tr`${titleOf(role)} dabei`);
    field.onchange = () => {
      if (own && field.checked && !nameField.value.trim()) {
        field.checked = false;
        $('setNote').textContent = tr('Gib der eigenen Rolle zuerst einen Namen.');
        nameField.focus();
        return;
      }
      act('config', { role, on: field.checked });
    };
  }
  const sideCell = make('div', 'sides', line);
  setRows.set(role, { art, field });
  if (role === 'cat') { fix(sideCell, 'textContent', 'wie die Person'); return; }
  if (['werewolf', 'zombie', 'digger', 'escort', 'pawn', 'doctor', 'fool', 'goethe', 'mayor', 'croc', 'villager'].includes(role)) { // fest, nicht wählbar
    fix(sideCell, 'textContent', SIDES[['werewolf', 'zombie'].includes(role) ? 'evil' : 'good']);
    return;
  }
  const side = make('select', '', sideCell);
  for (const [key, label] of Object.entries(SIDES)) { const one = new Option('', key); side.add(one); fix(one, 'textContent', label); }
  fix(side, 'ariaLabel', () => tr`Gesinnung ${titleOf(role)}`);
  side.onchange = () => act('config', { role, side: side.value });
  setRows.set(role, { art, field, side });
  if (!own) return;
  const iconBtn = make('button', 'iconpick', sideCell);
  iconBtn.type = 'button';
  iconBtn.onclick = () => openIcons(role, iconBtn);
  const sub = make('div', 'sub', box); // Unteroptionen, nur sichtbar, wenn die Rolle dabei ist
  const option = (text, el, key, value) => {
    const label = make('label', '', sub);
    fixText(label, text);
    label.append(el);
    el.onchange = () => act('config', { role, [key]: value(el) });
    return el;
  };
  const wakes = make('input');
  wakes.type = 'checkbox';
  const number = () => { const el = make('select'); for (const n of [0, 1, 2, 3]) el.add(new Option(n, n)); return el; };
  setRows.set(role, { art, field, side, iconBtn, nameField, rulesBtn, sub,
    wakes: option('Erwacht nachts', wakes, 'wakes', (el) => el.checked),
    picks: option('Wählt nachts höchstens', number(), 'picks', (el) => Number(el.value)),
    voted: option('Reisst mit, wenn hingerichtet', number(), 'voted', (el) => Number(el.value)),
    other: option('Reisst mit bei anderem Tod', number(), 'other', (el) => Number(el.value)) });
}

// Auswahl der Zeichen, klappt unter dem Knopf auf
const iconList = make('div', '', $('settings'));
iconList.id = 'iconList';
iconList.popover = 'auto';
let iconRole = null;
iconList.ontoggle = (e) => { if (e.newState === 'closed') setRows.get(iconRole)?.iconBtn.setAttribute('aria-expanded', 'false'); };
function openIcons(role, btn) {
  if (iconList.matches(':popover-open')) { iconList.hidePopover(); if (iconRole === role) return; }
  iconRole = role;
  const now = room.settings.custom[role].icon;
  iconList.replaceChildren(...Object.entries(ICON_NAMES).map(([key, label]) => {
    const one = make('button');
    one.type = 'button';
    one.innerHTML = iconArt(key, room.design);
    make('span', '', one).textContent = tr(label);
    one.setAttribute('aria-pressed', key === now);
    one.onclick = () => { act('config', { role, icon: key }); iconList.hidePopover(); btn.focus(); };
    return one;
  }));
  iconList.showPopover();
  btn.setAttribute('aria-expanded', 'true');
  // Unter dem Knopf, sonst darüber, immer ganz im Bild
  const b = btn.getBoundingClientRect(), w = iconList.offsetWidth, h = iconList.offsetHeight;
  const y = b.bottom + 6 + h <= innerHeight - 8 ? b.bottom + 6 : b.top - 6 - h;
  iconList.style.left = `${Math.max(8, Math.min(b.right - w, innerWidth - w - 8))}px`;
  iconList.style.top = `${Math.max(8, Math.min(y, innerHeight - h - 8))}px`;
  iconList.querySelector('[aria-pressed="true"]')?.focus();
}
$('setRows').closest('.body').addEventListener('scroll', () => { iconList.hidePopover(); hideTip(); }, { passive: true });

for (const n of [10, 9, 8, 7, 6]) $('setSeats').add(new Option(n, n));
for (const [key, name] of Object.entries(LANGS)) $('setLang').add(new Option(name, key));
$('setLang').onchange = () => { localStorage.setItem('lang', $('setLang').value); act('config', { lang: $('setLang').value }); };
$('setSeats').onchange = () => act('config', { seats: Number($('setSeats').value) });
$('setDesign').onchange = () => act('config', { design: $('setDesign').value });
$('setWatch').onchange = () => act('config', { watch: $('setWatch').value });
$('setMode').onchange = () => act('config', { mode: $('setMode').value });
$('setSentence').onchange = () => act('config', { sentence: $('setSentence').value });
$('setReveal').onchange = () => act('config', { reveal: $('setReveal').checked });

function drawSettings({ settings: s, players, ready, dealt }) {
  // Weniger Plätze als Leute im Raum gehen nicht, Bots weichen.
  const people = players.filter((p) => !p.bot).length - 1;
  $('setLang').value = lang;
  $('setSeats').value = s.seats;
  $('setSeats').disabled = ready;
  for (const o of $('setSeats').options) o.disabled = Number(o.value) < people;
  $('seatsText').textContent = tr(ready ? 'Höchstens so viele Spieler (ohne Erzähler), nur bei offenem Raum änderbar' : 'Höchstens so viele Spieler (ohne Erzähler)');
  $('setDesign').value = s.design;
  $('setReveal').checked = s.reveal;
  $('setWatch').value = s.watch;
  $('setSentence').value = s.sentence;
  $('setMode').value = s.mode;
  drawPresets(s);
  const village = players.length - 1;
  const zombies = s.mode === 'zombie', pack = PACKS[s.mode], size = zombies ? s.zombies : s.wolves, foes = tr(zombies ? 'Zombies' : 'Werwölfe');
  const chosen = size + SPECIALS.filter((r) => s.on[r]).length;
  const extra = chosen - village;
  for (const { roles, count } of setGroups) count.textContent = tr`${roles.reduce((n, r) => n + (r === pack ? size : Number(s.on[r] ?? 0)), 0)} dabei`;
  for (const [role, { art, field, side, iconBtn, nameField, rulesBtn, sub, wakes, picks, voted, other }] of setRows) {
    const c = s.custom[role], face = `${c?.icon} ${s.design}`;
    if (art.dataset.look !== face) {
      art.dataset.look = face;
      art.innerHTML = roleArt(role, s.design, c?.icon);
    }
    if (sub) {
      if (document.activeElement !== nameField) nameField.value = c.name; // nicht beim Tippen stören
      rulesBtn.classList.toggle('filled', !!c.rules);
      rulesBtn.title = tr(c.rules ? 'Regeln ändern' : 'Regeln eingeben');
      sub.hidden = !s.on[role];
      const look = `${c.icon} ${s.design} ${lang}`;
      if (iconBtn.dataset.look !== look) {
        iconBtn.dataset.look = look;
        iconBtn.innerHTML = iconArt(c.icon, s.design);
        iconBtn.title = iconBtn.ariaLabel = tr`Icon: ${tr(ICON_NAMES[c.icon])}`;
        iconBtn.ariaHasPopup = 'true';
      }
      wakes.checked = c.wakes;
      picks.value = c.picks;
      picks.closest('label').hidden = !c.wakes;
      voted.value = c.voted;
      other.value = c.other;
    }
    if (side) side.value = s.side[role];
    if (role === 'werewolf' || role === 'zombie') {
      field.value = role === 'zombie' ? s.zombies : s.wolves;
      field.closest('.line').hidden = role !== pack;
    }
    else if (role === 'villager') field.textContent = Math.max(0, -extra);
    else field.checked = s.on[role];
  }
  const note = $('setNote');
  const short = players.length < room.min;
  const over = chosen - s.seats, tooMany = (n) => (n === 1 ? tr('Eine Rolle') : tr`${n} Rollen`);
  note.classList.toggle('bad', over > 0 || (extra > 0 && !short));
  if (over > 0) note.textContent = tr`${tooMany(over)} zu viel für höchstens ${s.seats} Spieler. Schalte Rollen aus oder verringere die ${foes}.`;
  else if (short) {
    const need = Math.max(chosen, room.min - 1);
    note.textContent = village === 1 ? tr`Gewählt sind ${chosen} Rollen, dafür braucht es ${need} Spieler und den Erzähler. Zurzeit ist 1 Spieler da.` : tr`Gewählt sind ${chosen} Rollen, dafür braucht es ${need} Spieler und den Erzähler. Zurzeit sind ${village} Spieler da.`;
  }
  else if (extra > 0) note.textContent = tr`${tooMany(extra)} zu viel für ${village} Spieler. Schalte Rollen aus oder verringere die ${foes}.`;
  else if (size * 2 >= village) note.textContent = tr`Achtung: Die ${foes} sind von Anfang an mindestens die Hälfte der Spieler.`;
  else if (!ready) note.textContent = tr('Verteilen kannst du, sobald der Raum bereit gemeldet ist.');
  else note.textContent = dealt ? tr('Änderst du eine Anzahl, musst du neu verteilen.') : '';
  $('setDeal').disabled = !ready || extra > 0;
  $('setDeal').textContent = dealt ? tr('Neu mischen') : tr('Zufällig verteilen');
  return { extra };
}
$('setBtn').onclick = () => $('settings').showModal();
for (const btn of document.querySelectorAll('[data-close]')) btn.onclick = () => btn.closest('dialog').close();

// Regeln einer eigenen Rolle
let rulesFor = null;
function openRules(role) {
  rulesFor = role;
  const { name, rules } = room.settings.custom[role];
  $('rulesTitle').textContent = tr`Regeln: ${setRows.get(role).nameField.value.trim() || name || ownRole(role)}`;
  $('rulesText').value = rules;
  $('rules').showModal();
  $('rulesText').focus();
}
$('rulesSave').onclick = () => { act('config', { role: rulesFor, rules: $('rulesText').value }); $('rules').close(); };

// ---------- Voreinstellungen ----------

// Sie liegen im Browser des Erzählers, der Server vergisst Räume nach dem Spiel.
const STANDARD = '*';
let preset = { value: '', json: null }; // zuletzt geladen oder gesichert, gilt bis zur nächsten Änderung
let presetKeys = null;
function savedPresets() {
  try { return new Map(Object.entries(JSON.parse(localStorage.getItem('presets')) ?? {})); } catch { return new Map(); }
}
function storePresets(map) {
  try { localStorage.setItem('presets', JSON.stringify(Object.fromEntries(map))); return true; } catch { return false; }
}
function drawPresets(s) {
  const json = JSON.stringify(s), names = [...savedPresets().keys()].sort((a, b) => a.localeCompare(b, lang));
  if (preset.wait) preset = { value: preset.value, json };
  const keys = JSON.stringify([lang, names]), pick = $('presetPick');
  if (keys !== presetKeys) {
    presetKeys = keys;
    pick.replaceChildren(new Option(tr('Auswählen'), ''), new Option(tr('Standard'), STANDARD), ...names.map((n) => new Option(n, `=${n}`)));
  }
  pick.value = preset.json === json ? preset.value : '';
  $('presetDel').hidden = !pick.value.startsWith('=');
}
$('presetPick').onchange = () => {
  const { value } = $('presetPick');
  if (!value) { drawPresets(room.settings); return; }
  $('presetNote').textContent = '';
  preset = { value, wait: true };
  act('config', { preset: value === STANDARD ? null : savedPresets().get(value.slice(1)) });
};
$('presetForm').onsubmit = (e) => {
  e.preventDefault();
  const name = $('presetName').value.trim(), map = savedPresets(), old = map.has(name);
  if (!name) { $('presetNote').textContent = tr('Gib einen Namen ein.'); $('presetName').focus(); return; }
  map.set(name, room.settings);
  const done = storePresets(map);
  $('presetNote').textContent = !done ? tr('Dieser Browser lässt das Sichern nicht zu.') : old ? tr`«${name}» ist überschrieben.` : tr`«${name}» ist gesichert.`;
  if (!done) return;
  $('presetName').value = '';
  preset = { value: `=${name}`, json: JSON.stringify(room.settings) };
  drawPresets(room.settings);
};
sure($('presetDel'), 'Wirklich?', () => {
  const name = $('presetPick').value.slice(1), map = savedPresets();
  map.delete(name);
  storePresets(map);
  $('presetNote').textContent = tr`«${name}» ist gelöscht.`;
  drawPresets(room.settings);
});

// ---------- Rollenübersicht ----------

const people = (n) => (n === 1 ? tr('1 Person') : tr`bis zu ${n} Personen`);
function describe(role, c) {
  if (!c) return tr((room.mode === 'zombie' && ZOMBIE_GUIDE[role]) || GUIDE[role]);
  const drag = [c.wakes && c.picks && tr`Wählt nachts ${people(c.picks)} aus.`, c.voted && tr`Reisst ${people(c.voted)} mit, wenn hingerichtet.`, c.other && tr`Reisst bei anderem Tod ${people(c.other)} mit.`];
  return [c.rules || tr('Die Regeln erklärt der Erzähler.'), ...drag].filter(Boolean).join('\n');
}
function drawGuide() {
  if (!$('guide').open) return;
  const { roles, pack, custom } = room.guide;
  $('guideList').replaceChildren(...roles.map((role) => {
    const el = make('section'), c = custom[role];
    make('div', 'roleart', el).innerHTML = roleArt(role, room.design, c?.icon);
    make('h3', '', el).textContent = (c?.name || tr(ROLE_NAMES[role])) + (role === PACKS[room.mode] && pack > 1 ? ` (${pack})` : '');
    make('p', '', el).textContent = describe(role, c);
    return el;
  }));
}
$('guideBtn').onclick = () => { $('guide').showModal(); drawGuide(); };

// Knopf, den ein zweiter Klick bestätigt
function sure(btn, question, run) {
  let timer = 0, label = '';
  const off = () => { btn.classList.remove('sure'); btn.textContent = label; };
  btn.onclick = () => {
    clearTimeout(timer);
    if (btn.classList.contains('sure')) { off(); run(); return; }
    label = btn.textContent;
    btn.classList.add('sure');
    btn.textContent = tr(question);
    timer = setTimeout(off, 3000);
  };
}
sure($('publicBtn'), 'Wirklich? Alle sehen es', () => act('public'));

$('setDeal').onclick = () => { act('deal'); $('settings').close(); };
$('dealBtn').onclick = () => act('deal');

// Nachts sieht und hört man nur den Erzähler und, wenn man selbst wach ist, die anderen Wachen.
function hiddenFromMe(p) {
  if (room.phase !== 'night' || p.id === myId || p.id === room.narrator || room.report) return false;
  return !(player(myId)?.awake && p.awake);
}

// ---------- Sitzordnung ----------

const RATIO = 16 / 9;
const EDGE = 39; // Rand zum Fenster, seitlich und, wo keine Fussleiste steht, auch unten
// Abstand zwischen zwei Kacheln in Kachelbreiten. Der Rahmenschmuck ragt seitlich bis 8 %, oben bis 11 %
// und unten bis 5 % hinaus. Dazwischen bleibt etwa eine halbe Rahmenbreite frei.
const GAP_X = 0.18, GAP_Y = 0.165;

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
  // Am Handy liegt die Fussleiste über der Seite, darunter muss Platz bleiben.
  $('game').style.paddingBottom = phone ? `${$('foot').offsetHeight}px` : '';
  const pad = 16, foot = $('foot').offsetHeight;
  const W = grid.clientWidth, view = grid.parentElement.clientHeight - foot - (foot || phone ? 0 : EDGE - pad);
  const gap = phone ? 22 : Math.min(38, Math.max(20, innerHeight * 0.036));
  const others = room.players.filter((p) => p.id !== room.narrator);
  const narrator = seats.get(room.narrator)?.el;
  // Solange der Raum offen ist, stehen alle Plätze da. Bereit gemeldet, bleiben nur die besetzten.
  const total = room.ready ? others.length : room.max - 1;
  while (empties.length < total - others.length) empties.push(makeEmpty());
  empties.forEach((el, i) => { el.hidden = phone || i >= total - others.length; });

  const { cols, mid, spots } = daySeats(total);
  let H = view - 2 * pad;
  // Seitlich je 9 % Rand, damit auch aussen kein Schmuck abgeschnitten wird
  const w = Math.min((W - 12) / (cols + (cols - 1) * GAP_X + 0.18), (W - 2 * EDGE) / (cols + (cols - 1) * GAP_X), H / (3 / RATIO + 2 * GAP_Y));
  const h = w / RATIO, gx = w * GAP_X, gy = w * GAP_Y;
  const place = ([c, r]) => [(W - cols * w - (cols - 1) * gx) / 2 + c * (w + gx), pad + (H - 3 * h - 2 * gy) / 2 + r * (h + gy)];

  if (room.phase === 'night') {
    grid.style.height = '';
    nightSeats({ W, H, pad, gap: phone ? 14 : gap, others, narrator, mid, spots, dayWidth: phone ? W * 0.4 : w, phone });
    return;
  }
  if (phone) { // Hochformat: Erzähler oben, darunter immer zwei nebeneinander
    const pw = (W - 28) / (2 + GAP_X), ph = pw / RATIO, gx = pw * GAP_X, gy = pw * GAP_Y;
    if (narrator) put(narrator, (W - pw) / 2, pad, pw);
    others.forEach((p, i) => put(seats.get(p.id).el, 14 + (i % 2) * (pw + gx), pad + (1 + Math.floor(i / 2)) * (ph + gy), pw));
    grid.style.height = `${pad * 2 + (1 + Math.ceil(others.length / 2)) * (ph + gy)}px`;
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
  const ew = Math.min(W * (phone ? 0.27 : 0.18), H / (rows / RATIO + (rows - 1) * GAP_Y)), eh = ew / RATIO, ey = ew * GAP_Y;
  const edge = Math.max(phone ? 8 : EDGE, ew * 0.085);
  sides.forEach((list, side) => {
    list.sort((a, b) => a.r - b.r);
    const y0 = pad + (H - list.length * eh - (list.length - 1) * ey) / 2;
    // Der Platz einer wachen Person bleibt frei, damit sich niemand sonst bewegt.
    // Auswahlknöpfe stehen immer zur Spielfeldmitte hin.
    list.forEach((s) => seats.get(s.p.id).el.classList.toggle('right', side === 1 && !s.p.awake));
    list.forEach((s, i) => { if (!s.p.awake) put(seats.get(s.p.id).el, side ? W - edge - ew : edge, y0 + i * (eh + ey), ew); });
  });

  const awake = others.filter((p) => p.awake);
  const x0 = edge + ew + gap + (!room.task ? 0 : phone ? 16 : 120), room4 = W - 2 * x0;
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
    const w = Math.min(room4 / (cols + (cols - 1) * GAP_X), free / (lines / RATIO + (lines - 1) * GAP_Y), phone ? W : dayWidth * 1.35);
    if (w > best.w) best = { w, cols, lines };
  }
  const { w, cols, lines } = best, h = w / RATIO, gx = w * GAP_X, gy = w * GAP_Y;
  awake.forEach((p, i) => {
    const line = Math.floor(i / cols);
    const inLine = line === lines - 1 ? awake.length - line * cols : cols;
    put(seats.get(p.id).el,
      (W - inLine * w - (inLine - 1) * gx) / 2 + (i % cols) * (w + gx),
      pad + (free - lines * h - (lines - 1) * gy) / 2 + line * (h + gy), w);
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

// ---------- Karte ----------

let cardKind = null;
// role: Rolle, deren Icon über dem Text steht
function showCard(kind, before, big, after, role) {
  cardKind = kind;
  const art = make('div', 'roleart');
  art.innerHTML = role ? roleArt(role, room.design, room.guide.custom[role]?.icon) : '';
  const name = make('b');
  name.textContent = big;
  const ok = make('button', 'primary');
  ok.type = 'button';
  ok.textContent = tr('Verstanden');
  ok.onclick = hideCard;
  $('card').replaceChildren(...(role ? [art] : []), before, name, after, make('br'), ok);
  $('card').hidden = false;
}
function hideCard() { cardKind = null; $('card').hidden = true; }
function showRole(before = tr('Du bist')) {
  if (isCat(myId) && !room.won) { showCat(); return; }
  const { role } = player(myId);
  const { wakes, picks, voted = 0, other = 0, rules } = room.custom ?? {};
  const drag = [wakes && picks && tr`Nachts darfst du ${people(picks)} auswählen.`, voted && tr`Wirst du hingerichtet, darfst du ${people(voted)} mitreissen.`, other && tr`Stirbst du anders, darfst du ${people(other)} mitreissen.`].filter(Boolean);
  showCard('role', before, roleName(role), [rules || helpOf(role), ...drag].join(rules ? '\n' : ' '), role);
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
  make('div', 'frame', el).innerHTML = frameSvg('unknown', room.design);
  fix(make('div', 'name', el), 'textContent', 'Freier Platz');
  return el;
}

const hint = (el, text) => { fix(el, 'ariaLabel', text); fix(el, 'title', text); };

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
  const aura = make('div', 'aura', el);
  const jaws = make('div', 'jaws', el);
  const frame = make('div', 'frame', el);
  const den = make('div', 'den', el);
  const fx = make('div', 'fx', el);
  const items = make('div', 'items', el);
  const gullSplat = make('div', 'splat gull', el);
  gullSplat.hidden = true;
  const splat = make('div', 'splat', el); // nach dem der Möwe: sind beide da, liegt er versetzt darüber
  splat.hidden = true;
  const miasma = make('div', 'miasma', el); // grüner Nebel der Angesteckten
  miasma.innerHTML = '<i></i>'.repeat(2);
  miasma.role = 'img';
  hint(miasma, 'angesteckt');
  miasma.hidden = true;
  const role = make('button', 'role', el); // das eigene Schild öffnet die Rollenkarte
  role.onclick = () => showRole();
  // Vor dem Start ist das Schild für den Erzähler ein Dropdown.
  const drop = make('div', 'drop', el);
  const roleSelect = make('select', 'role', drop);
  for (const key of ['villager', 'werewolf', 'zombie', ...SPECIALS]) {
    const one = new Option('', key);
    roleSelect.add(one);
    if (ROLE_NAMES[key]) fix(one, 'textContent', ROLE_NAMES[key]);
  }
  roleSelect.onchange = () => act('role', { id, role: roleSelect.value });
  const plate = make('div', 'plate', el);
  const left = make('div', 'side', plate);
  const tag = make('div', 'tag', plate); // Namensschild mit Herzen links und Göthes Feder rechts
  const nameplate = make('div', 'name', tag);
  const right = make('div', 'side', plate);
  const name = make('span', '', nameplate);
  const muteIcons = make('i', 'mutes', nameplate); // Mikrofon aus, Ton für mich aus
  const state = make('div', 'state', el);
  const ward = make('div', 'ward', el);
  ward.role = 'img';
  hint(ward, 'vom Arzt geschützt');
  const love = make('div', 'love', tag);
  love.role = 'img';
  hint(love, 'verliebt');
  const quill = make('div', 'quill', tag);
  quill.role = 'img';
  hint(quill, 'von Göthe verzaubert');
  quill.hidden = true;
  const mark = make('div', 'mark', el);
  const pickBtn = make('button', 'pick', right);
  const pick = () => { if (!pickBtn.hidden) act('pick', { id }); };
  pickBtn.onclick = pick;
  screen.onclick = pick;
  const cureBtn = make('button', 'pick cure', el); // Heiltrank im Zombie-Modus
  cureBtn.onclick = () => act('heal', { id });
  const tools = make('div', 'tools', el);

  const wakeBtn = make('button', 'tool', right);
  wakeBtn.onclick = () => act('wake', { id });
  const aliveBtn = make('button', 'tool alive', left);
  aliveBtn.onclick = () => act('alive', { id });
  // Entfernen braucht einen zweiten Klick.
  const kickBtn = make('button', 'tool kick', left);
  let kickTimer = 0;
  const askKick = (on) => { kickBtn.classList.toggle('sure', on); face(kickBtn, 'out', tr(on ? 'Wirklich?' : 'Entfernen')); };
  kickBtn.onclick = () => {
    clearTimeout(kickTimer);
    if (kickBtn.classList.contains('sure')) act('kick', { id });
    else kickTimer = setTimeout(askKick, 3000, false);
    askKick(!kickBtn.classList.contains('sure'));
  };
  const narratorBtn = make('button', 'tool', right);
  fix(narratorBtn, 'textContent', 'Erzählen lassen');
  narratorBtn.onclick = () => act('narrator', { id });
  const muteBtn = make('button', '', tools);
  muteBtn.onclick = () => {
    seat.muted = !seat.muted;
    muteBtn.classList.toggle('on', seat.muted);
    muteBtn.textContent = tr(seat.muted ? 'Ton an' : 'Ton aus');
    hush(seat, id);
    showState(id);
  };
  for (const b of [role, pickBtn, cureBtn, wakeBtn, aliveBtn, kickBtn, narratorBtn, muteBtn]) b.type = 'button';

  seat = { el, aura, jaws, den, cat: null, stroll: null, heardAt: -1e9, mewAt: -1e9, fx, tag, ward, love, quill, initial, video, audio, frame, right, splat, gullSplat, miasma, items, itemsKey: '', role, name, muteIcons, state, drop, roleSelect, mark, pickBtn, cureBtn, wakeBtn, aliveBtn, kickBtn, askKick, narratorBtn, muteBtn, link: '', muted: false, hidden: false, shown: null, analyser: null, source: null, talkUntil: 0 };
  seats.set(id, seat);
  return seat;
}

// Knopf mit Zeichen. Auf kleinen Kacheln bleibt nur das Zeichen, darum der Tipp.
function face(btn, icon, label) {
  const key = `${icon} ${label} ${room.design}`;
  if (btn.dataset.face === key) return;
  btn.dataset.face = key;
  btn.title = label;
  btn.innerHTML = `<span class="icon">${SIGNS[icon] ?? itemSvg(icon, true, room.design)}</span>`;
  make('span', 'label', btn).textContent = label;
}

function updateSeat(p, isNarrator, inGame) {
  const seat = getSeat(p.id);
  const { el } = seat, cat = isCat(p.id);
  el.dataset.role = cat ? 'cat' : p.role ?? 'unknown';
  el.classList.toggle('me', p.id === myId);
  el.classList.toggle('cam', p.cam);
  el.classList.toggle('dead', !p.alive && !raid?.held.has(p.id));
  el.classList.toggle('offline', !p.online);
  el.classList.toggle('awake', p.awake);
  seat.hidden = hiddenFromMe(p);
  el.classList.toggle('asleep', seat.hidden);
  hush(seat, p.id);
  drawCat(seat, cat);
  if (seat.fxLook !== room.design) {
    const art = fxArt(seat.fxLook = room.design);
    seat.jaws.innerHTML = `<i>${art.up}</i><i>${art.down}</i>`;
    seat.ward.innerHTML = art.ward;
    seat.love.innerHTML = `<i>${art.love}</i>`.repeat(3);
    seat.quill.innerHTML = art.quill;
  }
  drawQuill(p.id);
  setJaws(seat, JAWS[p.bite ?? 0]);
  seat.aura.dataset.kind = p.aura ?? '';
  seat.ward.hidden = !p.ward || aimed.ward.has(p.id);
  if (!p.ward) seat.ward.classList.remove('fresh');
  seat.love.hidden = !inLove(p.id) || aimed.love.has(p.id);
  if (!inLove(p.id)) seat.love.classList.remove('fresh');
  drawItems(seat, p);
  for (const [bird, { mark }] of Object.entries(BIRDS)) seat[mark].hidden = !p[mark] || flying.has(`${p.id},${bird}`);
  seat.miasma.hidden = !p.fog;
  // Wer die Rolle dahinter kennt, liest sie nach der Katze.
  seat.role.textContent = cat ? tr(ROLE_NAMES.cat) + (p.role && p.id !== myId ? ` · ${roleName(p.role)}` : '') : roleName(p.role) ?? (inGame ? tr('Unbekannt') : '');
  seat.name.textContent = p.name;
  seat.initial.textContent = p.name[0].toUpperCase();
  const other = p.id !== myId;
  const plays = inGame && isNarrator && other;
  seat.role.disabled = !(p.id === myId && helpOf(p.role));
  seat.role.title = seat.role.disabled ? '' : tr('Rollenkarte ansehen');
  // Dropdown nur vor dem Start. Unmögliches (0 oder 5 Gegner) ist ausgegraut.
  const choose = !!room.dealt && !inGame && isNarrator && other;
  seat.drop.hidden = !choose;
  seat.role.hidden = choose;
  if (choose) {
    const pack = PACKS[room.mode], size = room.players.filter((q) => q.role === pack).length;
    const held = new Set(room.players.map((q) => q.role));
    seat.roleSelect.ariaLabel = tr`Rolle von ${p.name}`;
    for (const o of seat.roleSelect.options) {
      if (CUSTOM.includes(o.value)) { o.textContent = roleName(o.value) ?? ''; o.hidden = !o.textContent; }
      if (Object.values(PACKS).includes(o.value)) o.hidden = o.disabled = o.value !== pack;
      if (o.hidden) continue;
      const swap = SPECIALS.includes(o.value) && held.has(o.value);
      o.disabled = o.value !== p.role && !swap && (p.role === pack ? size === 1 : o.value === pack && size === 4);
    }
    seat.roleSelect.value = p.role;
  }
  const { task } = room;
  const can = !!task?.can.includes(p.id);
  const picked = !!task && (task.picked.includes(p.id) || !!task.votes?.some(([from, to]) => from === myId && to === p.id));
  el.classList.toggle('can', can);
  el.classList.toggle('picked', picked);
  seat.pickBtn.hidden = !can;
  // Tagsüber neben dem Namensschild, nachts ausserhalb des Rahmens.
  const home = room.phase === 'night' ? el : seat.right;
  if (seat.pickBtn.parentElement !== home) home.insertBefore(seat.pickBtn, home === el ? seat.cureBtn : null);
  if (can) face(seat.pickBtn, PICK_ICON[task.duty], tr(picked ? 'Gewählt' : PICK[task.duty]));
  seat.pickBtn.ariaLabel = can ? `${tr(PICK[task.duty])}: ${p.name}` : null;
  seat.pickBtn.setAttribute('aria-pressed', picked);
  const cure = task?.duty === 'witch' && room.mode === 'zombie' && !task.healUsed && task.prey.includes(p.id);
  seat.cureBtn.hidden = !cure;
  el.classList.toggle('curable', !!cure);
  if (cure) {
    const on = task.heal === p.id;
    face(seat.cureBtn, 'heal', tr(on ? 'Geheilt' : 'Heilen'));
    seat.cureBtn.ariaLabel = tr`Heilen: ${p.name}`;
    seat.cureBtn.setAttribute('aria-pressed', on);
  }
  seat.mark.textContent = markOf(p.id);
  // Wecken nur bei Rollen, die diese Nacht etwas zu tun haben
  const steps = room.report?.steps ?? [];
  const wakes = p.awake || steps.includes(p.role) || (steps.includes('lovers') && room.report.lovers.includes(p.id));
  seat.wakeBtn.hidden = !plays || room.phase !== 'night' || !p.alive || cat || !wakes;
  face(seat.wakeBtn, p.awake ? 'moon' : 'sun', tr(p.awake ? 'Einschlafen' : 'Wecken'));
  seat.aliveBtn.hidden = !plays;
  face(seat.aliveBtn, p.alive ? 'skull' : 'back', tr(p.alive ? 'Ausscheiden' : 'Zurückholen'));
  // Aus dem bereiten Raum entfernen, bis das Spiel startet
  seat.kickBtn.hidden = inGame || !isNarrator || !other || !room.ready;
  if (!seat.kickBtn.classList.contains('sure')) seat.askKick(false);
  seat.narratorBtn.hidden = inGame || !isNarrator || !other || p.bot;
  seat.muteBtn.textContent = tr(seat.muted ? 'Ton an' : 'Ton aus');
  seat.muteBtn.hidden = !!WATCH || !other || seat.hidden || p.bot;
  showState(p.id);
}

// Volle oder leere Gegenstände am linken Rand. Den Tipp dazu bekommt nur, wem sie gehören.
function drawItems(seat, p) {
  const docked = raid?.docked && raid.from === p.id; // die Jets sind noch nicht gestartet
  const key = JSON.stringify([p.items, room.design, p.id === myId, docked, lang]);
  if (seat.itemsKey === key) return;
  seat.itemsKey = key;
  seat.items.replaceChildren(...Object.entries(p.items ?? {}).map(([item, left]) => {
    const full = left || docked;
    const el = make('div', 'item');
    el.dataset.item = item;
    el.classList.toggle('used', !full);
    el.innerHTML = itemSvg(item, full, room.design);
    el.role = 'img';
    el.ariaLabel = `${tr(ITEMS[item])} ${full ? '1/1' : '0/1'}`;
    if (p.id === myId) {
      el.tabIndex = 0;
      make('span', 'tip', el).textContent = el.ariaLabel;
    }
    return el;
  }));
}

const sign = (svg, text) => svg.replace('<svg', `<svg role="img" aria-label="${tr(text)}"`);
function showState(id) {
  const p = player(id), seat = seats.get(id);
  if (p && seat) seat.muteIcons.innerHTML = seat.hidden || p.bot ? '' : (p.online && !p.mic ? sign(MIC_OFF, 'Mikrofon aus') : '') + (seat.muted ? sign(SOUND_OFF, 'Ton für dich aus') : '');
  if (p && seat) seat.state.textContent = !p.online ? tr('getrennt') : seat.hidden && room.phase === 'night' ? (room.task?.can.includes(id) ? '' : tr('schläft')) : p.bot ? tr('Bot') : seat.link;
}

function attachTrack(id, track) {
  if (!player(id)) return; // Zuschauer senden nichts
  const seat = getSeat(id);
  const stream = new MediaStream([track]);
  if (track.kind === 'video') {
    seat.video.srcObject = stream;
    seat.video.play().catch(() => {});
  } else {
    seat.audio.srcObject = stream;
    seat.audio.play().catch(() => {
      $('hint').textContent = tr('Tippe irgendwo, um den Ton einzuschalten.');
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
  if ($('hint').textContent === tr('Tippe irgendwo, um den Ton einzuschalten.')) $('hint').textContent = '';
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
    if (Math.sqrt(sum / samples.length) > 4 && player(id)?.mic) { if (isCat(id)) speakAsCat(seat, now); else seat.talkUntil = now + 350; }
    seat.el.classList.toggle('talk', now < seat.talkUntil && !seat.hidden);
  }
}, 100);

// ---------- Knöpfe ----------

function mediaChanged() {
  if (myId === null || WATCH) return;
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
    } catch (e) { $('hint').textContent = mediaError(e, tr('Mikrofon')); }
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
    } catch (e) { $('hint').textContent = mediaError(e, tr('Kamera')); }
    $('camBtn').disabled = false;
  }
  mediaChanged();
};

async function copyLink(btn, link, done) {
  try {
    await navigator.clipboard.writeText(link);
    btn.textContent = tr('Link kopiert');
    setTimeout(done, 1500);
  } catch {
    $('hint').textContent = link;
  }
}
$('linkBtn').onclick = () => copyLink($('linkBtn'), `${shareBase}/${location.search}`, () => { fix($('linkBtn'), 'textContent', 'Einladen'); });
function drawWatchers() {
  $('watchBtn').textContent = tr`Zuschauer ${room.watchers}`;
  $('watchBtn').title = tr('Zuschauer-Link kopieren');
}
$('watchBtn').onclick = () => copyLink($('watchBtn'), `${shareBase}/${location.search}&zuschauer=${room.watchCode}`, drawWatchers);
$('botBtn').onclick = () => act('bots');
$('readyBtn').onclick = () => act('ready');
$('startBtn').onclick = () => act('start');
$('phaseBtn').onclick = () => act('phase');
let endTimer = 0;
$('endBtn').onclick = () => { // zweiter Klick bestätigt
  clearTimeout(endTimer);
  if (room.won) { act('end'); return; }
  if ($('endBtn').classList.toggle('sure')) {
    $('endBtn').textContent = tr('Wirklich beenden?');
    endTimer = setTimeout(resetEnd, 3000);
  } else {
    act('end');
    resetEnd();
  }
};
function resetEnd() {
  $('endBtn').classList.remove('sure');
  $('endBtn').textContent = tr('Partie beenden');
}
