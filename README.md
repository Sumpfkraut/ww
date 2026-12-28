# Werwolf Lounge

Werwolf im Browser für bis zu 12 Personen mit Webcam und Sprachchat. Eine Person erzählt, die anderen spielen.

## Ablauf

1. Wer den Raum zuerst betritt, ist Erzähler und sitzt in der Mitte. In der Lobby lässt sich das Amt weitergeben (Maus auf eine Person, «Erzählen lassen»).
2. Ab 7 Personen (mit Erzähler) kann der Erzähler die Rollen verteilen: Werwolf, Seher, Arzt und Dorfbewohner.
3. Der Erzähler wechselt zwischen Tag und Nacht, lässt Personen ausscheiden und kann Rollen ändern.

Sitzordnung: 9 Personen füllen ein Raster von 3 × 3. Bei 8 bleibt der Platz unten in der Mitte leer, bei 7 auch der oben in der Mitte. Ab 10 Personen wird das Raster 4 × 3.

Jeder sieht nur die Rollen, die er kennen darf: die eigene, als Werwolf die anderen Wölfe, als Erzähler alle. Wer ausscheidet, wird aufgedeckt. Der Server verschickt geheime Rollen gar nicht erst an andere.

Bricht eine Verbindung während der Partie ab, bleibt der Platz eine Minute frei. Neu laden und wieder beitreten genügt.

Nachtaktionen, Abstimmungen und die Siegprüfung führt der Erzähler von Hand, sie sind noch nicht eingebaut.

## Betrieb

- **Hoster:** `render.yaml` für Render, `Dockerfile` für andere. Nötig sind HTTPS und WebSockets, und es darf nur eine Instanz laufen, weil die Räume im Arbeitsspeicher liegen. Umgebungsvariablen: `HOSTED=1`, `PORT`.
- **Lokal zum Entwickeln:** `npm install`, `npm start`, dann http://localhost:3000. Tests: `npm test`.
- **Strenge Netze:** Kommt kein Bild oder Ton an, hilft ein TURN-Server über `ICE_SERVERS`, z. B. `[{"urls":"turn:turn.example.com:3478","username":"…","credential":"…"}]`.

Bild und Ton laufen direkt zwischen den Browsern. Mitspieler können dadurch gegenseitig ihre IP-Adresse sehen. Für den Verbindungsaufbau wird ein STUN-Server von Google gefragt.

## Aufbau

- `game.js`: Raum, Rollen, wer was sehen darf
- `server.js`: Webserver und Nachrichten
- `public/client.js`: Oberfläche, `public/frames.js`: Rahmen pro Rolle, `public/rtc.js`: Webcam und Sprachchat
- `public/fonts`: Lilita One und Fredoka (SIL Open Font License, Lizenztexte liegen bei)
