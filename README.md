# Werwolf Lounge

Werwolf im Browser für bis zu 11 Personen (10 Spieler und Erzähler) mit Webcam und Sprachchat. Eine Person erzählt, die anderen spielen.

## Ablauf

1. Wer den Raum zuerst betritt, ist Erzähler und sitzt in der Mitte. In der Lobby lässt sich das Amt weitergeben (Maus auf eine Person, «Erzählen lassen»).
2. Ab 7 Personen (mit Erzähler) meldet der Erzähler den Raum bereit. Dann kommt niemand Neues mehr herein, bis er ihn wieder öffnet. Im bereiten Raum verteilt er die Rollen: Werwolf, Seher, Arzt und Dorfbewohner.
3. Der Erzähler wechselt zwischen Tag und Nacht, weckt nachts eine Rolle oder einzelne Personen, lässt Personen ausscheiden und kann Rollen ändern.

Sitzordnung am Tag: Der offene Raum zeigt 4 Plätze oben, 4 unten, je einen links und rechts und den Erzähler in der Mitte. Bereit gemeldet, bleiben nur besetzte Plätze: 10 Personen sitzen mit 3 statt 4 unten, 9 im Raster 3 × 3, bei 8 fehlt unten Mitte, bei 7 auch oben Mitte.

Nachts rücken alle an den Rand. Wer geweckt wird, kommt in die Mitte, und der Erzähler rückt kleiner nach unten. Schlafende sehen und hören nur den Erzähler und erfahren nicht, wer wach ist. Bild und Ton blendet dabei der Browser aus, technisch kommen die Datenströme weiter an.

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
