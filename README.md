# Werwolf Lounge

Werwolf im Browser für bis zu 11 Personen (10 Spieler und Erzähler) mit Webcam und Sprachchat. Eine Person erzählt, die anderen spielen.
Spielbar ist es momentan hier: https://werwolf-lounge.onrender.com/

Es ist ein Free-Account, der Server wird nur bei Nutzung gestartet.
Neustarts: Render darf Gratis-Server laut eigener Doku jederzeit neu starten. Dann wäre auch eine laufende Partie verloren. Das lässt sich mit dem Lebenszeichen nicht verhindern.
Monatslimit: Gratis sind 750 Serverstunden pro Monat, gezählt wird nur die wache Zeit. Für Spielabende reicht das gut.

Es gibt 2 Plätze für Zuschauer. Diese sehen nur was der Erzähler erlaubt hat. Die Benutzeroberfläche sehen sie nie.
Der Zuschauer ist evtl. für eine Aufnahme beim Streamen geeignet.

## Sprachen

Das Spiel gibt es auf Deutsch, Englisch, Französisch und Italienisch. Der Erzähler wählt die Sprache bis zum Start in den Einstellungen, sie gilt sofort für alle im Raum, auch für Zuschauer. Auf der Eintrittsseite wählt jeder die Sprache mit einer der vier Flaggen, der Browser merkt sie sich. Ein neuer Raum beginnt in der Sprache der Person, die ihn eröffnet. Ohne eigene Wahl gilt die Sprache des Browsers. Wer einem bestehenden Raum beitritt, sieht ihn in dessen Sprache. Selbst geschriebene Namen und Regeln eigener Rollen werden nicht übersetzt. Eine Voreinstellung zu laden ändert die Sprache nicht.

Alle Texte stehen in `public/words.js`, je Zeile der deutsche Text und seine Übersetzungen. `npm test` meldet, wenn eine fehlt. Für eine weitere Sprache kommt dort eine Spalte dazu, dazu ein Eintrag in `public/i18n.js` (`LANGS` und `COLUMN`) und in `game.js` (`LANGS`).

## Ablauf

1. Wer den Raum zuerst betritt, ist Erzähler und sitzt in der Mitte. In der Lobby lässt sich das Amt weitergeben (Maus auf eine Person, «Erzählen lassen»).
2. Ab 7 Personen (mit Erzähler) meldet der Erzähler den Raum bereit. Dann kommt niemand Neues mehr herein, bis er ihn wieder öffnet. Bis zum Start kann er noch jemanden hinauswerfen (Maus auf die Person, «Entfernen», zweimal klicken). Die Rollen sind dann neu zu verteilen, und die Plätze ordnen sich neu. Bleiben weniger als 6 Spieler, öffnet sich der Raum von selbst wieder. Wie viele Spieler höchstens Platz haben, wählt er bei offenem Raum in den Einstellungen: 6 bis 10 ohne Erzähler, Standard 10.
3. In den Einstellungen wählt er über den Rollen den Spielmodus: «Werwolf» (Standard) oder «Zombie». Das Dorf spielt entweder gegen Werwölfe oder gegen Zombies, nie gegen beide. Dazu wählt er 1 bis 4 Zombies oder Werwölfe (Standard 2), welche Sonderrollen dabei sind und die Gesinnung von Seherin, Hexe, Jäger, Amor, Möwe, Taube und Flugzeugträger (bei allen anderen festen Rollen ist sie vorgegeben). Alle übrigen Spieler sind Dorfbewohner. Die Rollen stehen in einem Panel mit den aufklappbaren Gruppen «Aktive Rollen» (handeln nachts), «Passive Rollen» und «Spezial-Rollen» (eigene Rollen und Katze). Fährt man mit der Maus über das Icon einer Rolle oder tippt es an, erscheint ihre Beschreibung.
4. «Zufällig verteilen» mischt die Rollen. Nur der Erzähler sieht sie und kann sie per Klick auf ein Rollenschild ändern. Ist eine Sonderrolle schon vergeben, tauschen die beiden. Bis zum Start wählt er in den Einstellungen oben links auch das Design für alle: «Finsterwald» (Standard), «Rabennacht» oder «Märchendorf». Unter «Sprache» stellt er das Spiel für alle im Raum auf Deutsch, Englisch, Französisch oder Italienisch um. Ganz oben in den Einstellungen lassen sich die aktuellen Einstellungen unter einem Namen sichern und später wieder laden. Sie liegen im Browser des Erzählers, nicht auf dem Server.
5. «Spiel starten» zeigt jedem die eigene Rolle. Es bleibt Tag, bis der Erzähler die Nacht einläutet. Nachts weckt er eine Rolle nach der anderen. Klickbar ist immer nur der Knopf, der an der Reihe ist: Amor, Liebespaar, Seherin, Arzt, Göthe, Buddler, Prostituierte, eigene Rollen, Werwölfe oder Zombies, Hexe, Möwe, Taube. Wer nicht im Spiel oder ausgeschieden ist, wird übersprungen.
6. Ab Tag 1 wird vor jeder Nacht jemand per Abstimmung hingerichtet. Unter «Todesurteil» in den Einstellungen wählt der Erzähler die Animation dazu: Verbrennen (Standard) oder Hängen. Die Stimmen sieht zuerst nur der Erzähler, mit «Resultat zeigen» alle, auch die Zuschauer. Erst mit «Todesurteil vollstrecken» wird die Person hingerichtet. Mit «Resultate ausblenden» nimmt er sie wieder von den Kacheln, ein zweiter Klick zeigt sie erneut. In der Nacht sind sie weg. Bei Gleichstand folgt mit «Stichwahl starten» eine zweite Runde, die alten Stimmen sind dann bei allen weg. Danach entscheidet der Erzähler.
7. Hat jemand gewonnen, erfährt es zuerst nur der Erzähler. Er bestätigt den Sieg oder lässt weiterspielen. Danach sehen alle das Ergebnis und, wenn «Rollen am Ende aufdecken» eingeschaltet ist (Standard), alle Rollen.

«Rollen» in der Leiste erklärt allen Spielern die Rollen, die dabei sind. Wer welche hat, steht dort nicht.

Zum Testen füllt «Mit Bots füllen» alle freien Plätze. Bots spielen ihre Rolle selbst: Sie wählen nachts, stimmen am Tag ab und reissen jemanden mit, alles nach Zufall. Sind auch Menschen im Rudel, warten die Bot-Werwölfe und schliessen sich ihrer Wahl an. Geht der Erzähler weiter, bevor ein Bot gewählt hat, holt der Bot das sofort nach. Bots weichen echten Leuten und lassen sich mit einem Klick wieder entfernen.

## Zuschauer

«Zuschauer» beim Erzähler (vor dem Start unten in der Leiste, danach oben rechts neben «Partie beenden») kopiert einen eigenen, geheimen Link und zeigt, wie viele gerade zuschauen (höchstens 2). Zuschauer brauchen keinen Namen und keine Kamera, sehen weder Knöpfe noch Hinweise und können jederzeit dazukommen. Vor dem Start legt der Erzähler fest, ob sie alles sehen wie er selbst (Standard) oder so viel wie schlafende Spieler, also ohne Rollen.

## Rollen

| Rolle | Fähigkeit | Gesinnung (Standard) |
|---|---|---|
| Dorfbewohner | keine | gut |
| Werwolf (nur Modus Werwolf) | wählt mit dem Rudel ein Opfer, die Mehrheit zählt, bei Gleichstand stirbt niemand | böse |
| Zombie (nur Modus Zombie) | steckt jede Nacht eine Person an, die davon nichts erfährt. Stirbt die Person, bleibt sie als Zombie im Spiel | böse |
| Seherin | erfährt pro Nacht die Gesinnung einer Person, nie die Rolle | gut |
| Hexe | sieht das Opfer der Werwölfe oder wen die Zombies in dieser Nacht anstecken, hat Heiltrank und Gifttrank, je einmal pro Spiel | gut |
| Jäger | reisst beim Ausscheiden eine Person mit | gut |
| Amor | verkuppelt zwei Personen, die gemeinsam sterben | neutral |
| Arzt (anfangs aus) | schützt pro Nacht eine Person vor den Werwölfen oder vor Ansteckung, nicht zweimal nacheinander dieselbe | gut |
| Narr (anfangs aus) | gewinnt allein, wenn er nach der ersten Abstimmung hingerichtet wird, sonst wie ein Dorfbewohner | gut |
| Taube (anfangs aus) | bekackt jede Nacht eine Person, gewinnt allein, sobald alle anderen Lebenden getroffen sind | böse |
| Möwe (anfangs aus) | wie die Taube, aber mit eigenen Treffern | böse |
| Buddler (anfangs aus) | gräbt pro Nacht eine tote Person aus und kennt danach ihre Rolle | gut |
| Prostituierte (anfangs aus) | darf jede Nacht bei jemandem schlafen und ist dann vor Biss und Gift sicher. Schläft sie bei einem Werwolf, stirbt sie. Bei Zombies und Angesteckten steckt sie sich an | gut |
| Bauernopfer (anfangs aus) | wie ein Dorfbewohner. Endet auch die Stichwahl mit Gleichstand, wird es an Stelle der anderen hingerichtet | gut |
| Göthe (anfangs aus) | verzaubert jede Nacht eine Person, die am folgenden Tag in Reimen sprechen soll. Seine Feder steckt so lange an deren Namensschild | gut |
| Bürgermeister (anfangs aus) | wie ein Dorfbewohner, bis er tagsüber seine Rolle öffentlich macht (nicht während der Auszählung). Danach zählt seine Stimme doppelt | gut |
| Krokodil (anfangs aus) | wie ein Dorfbewohner. Fressen es die Werwölfe, stirbt zufällig einer von ihnen, und das Krokodil wird zum Werwolf. Stecken es die Zombies an, gilt sofort dasselbe mit ihnen. Arzt und Heiltrank verhindern das | gut |
| Flugzeugträger (anfangs aus) | wie ein Dorfbewohner, bis er ausscheidet, egal ob in der Nacht oder durch Abstimmung. Dann kann er zwei Personen anvisieren und mit «Luftschlag auslösen» seine beiden Kampfjets losschicken. Beide Ziele sterben gleichzeitig. Mit «Kein Luftschlag» verzichtet er. Den Angriff sehen alle | neutral |

**Zombies:** Jeder Zombie steckt pro Nacht eine andere Person an. Bis zum Morgen kann er seine Wahl ändern, dann gilt sie. Einen grünen Nebel oben rechts am Rahmen der Angesteckten sehen nur Zombies, Erzähler und Zuschauer mit voller Sicht, die wache Hexe sieht ihn bei den Personen dieser Nacht. Mit dem Heiltrank kann sie eine davon heilen, die anderen bleiben angesteckt. Wer schon in einer früheren Nacht angesteckt wurde, lässt sich nicht mehr heilen. Wen der Arzt schützt, der steckt sich in dieser Nacht nicht an. Stirbt eine angesteckte Person, scheidet sie nicht aus, sondern spielt als Zombie weiter: nachts unbemerkt, nach einer Hinrichtung oder einem anderen Tod am Tag steht es für alle in der Zeile oben. Ihre alte Fähigkeit ist weg, ein Jäger schiesst also nicht, und eine verliebte Person stirbt nicht mit. Ein angesteckter Narr gewinnt bei der ersten Hinrichtung trotzdem, ein öffentlicher Bürgermeister bleibt es. Stirbt ein Zombie, ist er endgültig tot.

**Prostituierte:** Auswärts treffen sie weder Werwölfe noch Zombies noch Gift. Wird die besuchte Person gefressen, passiert ihr nichts. Beim Werwolf stirbt sie, da hilft auch der Arzt nicht. Im Modus Zombie steckt sie sich an, wenn sie bei einem Zombie schläft oder wenn die besuchte Person angesteckt ist oder es in dieser Nacht wird. Ist sie selbst angesteckt, steckt sie jede gesunde Person an, die sie besucht. Davon erfährt niemand etwas. Der Arzt schützt auch vor dieser Ansteckung.

**Bauernopfer:** Es stirbt auch, wenn es in der Stichwahl gar nicht zur Wahl stand. Auch die Katze schützt es nicht, es darf sie aber noch weitergeben. Hat niemand abgestimmt, entscheidet wie sonst der Erzähler.

Die **Katze** (anfangs aus) ist ein Extra und wird niemandem zugeteilt. Ab dem ersten Morgen sitzt sie bei einer zufälligen lebenden Person und zieht jeden Morgen weiter, nie zweimal nacheinander zur selben. Alle sehen sie: Sie läuft vor deren Kamera herum und legt sich hin. Wer sie hat, kann bis zum nächsten Morgen weder abstimmen noch sprechen (stattdessen miaut die Katze) noch eine Fähigkeit einsetzen, auch nicht beim Ausscheiden. Die Rolle dahinter bleibt geheim, der Erzähler ruft sie nachts zum Schein auf. Die Seherin erfährt die echte Gesinnung. Stirbt die Person, ist auch die Katze weg. Wird sie hingerichtet, darf sie die Katze als letzte Handlung einer lebenden Person übergeben oder mitnehmen, dann ist die Katze ebenfalls aus dem Spiel. Der Erzähler kann das abkürzen («Katze geht mit»). Wer die Katze so bekommt, hat sie wie üblich bis zum nächsten Morgen. Die Fähigkeit der ausgeschiedenen Person wirkt in keinem Fall: Jäger, Flugzeugträger und eigene Rollen reissen niemanden mit, das Krokodil wird nicht zum Werwolf oder Zombie, der Narr gewinnt nicht. Einzig das Bauernopfer wird trotzdem hingerichtet. Beim Liebespaar stirbt die andere Person trotzdem mit. Arzt und Heiltrank können auch jemanden mit Katze retten.

Dazu kommen zwei eigene Rollen mit freiem Namen, eigenen Regeln, Gesinnung, einem von 13 Icons (Standard Stern) und der Wahl, ob sie nachts erwachen. Erwacht eine eigene Rolle nachts, kann sie je nach Einstellung 0 bis 3 andere Lebende auswählen (Standard 0). Das Spiel löst dabei nichts aus: Der Erzähler sieht die Auswahl auf den Kacheln und in der Fusszeile, auch am folgenden Tag, und setzt die Wirkung nach den Regeln der Rolle selbst um. Je nach Todesart (hingerichtet oder anders gestorben) dürfen sie 0 bis 3 Personen mitreissen.

Das Liebespaar erfährt voneinander, wenn der Erzähler es weckt. Mit «Tag anbrechen» scheiden die Opfer der Nacht aus.

## Ansicht
Sitzordnung am Tag: Der offene Raum zeigt alle Plätze der gewählten Höchstzahl, bei 10 Spielern 4 oben, 4 unten, je einen links und rechts und den Erzähler in der Mitte. Bereit gemeldet, bleiben nur besetzte Plätze: 10 Personen sitzen mit 3 statt 4 unten, 9 im Raster 3 × 3, bei 8 fehlt unten Mitte, bei 7 auch oben Mitte.

Beim Wechsel geht die Sonne unter und der Mond auf. Er scheint weiss und färbt sich rot, solange die Werwölfe wach sind.

Nachts rücken alle an den Rand. Wer geweckt wird, kommt in die Mitte, und der Erzähler rückt kleiner nach unten. Schlafende sehen und hören nur den Erzähler und erfahren nicht, wer wach ist. Bild und Ton blendet dabei der Browser aus, technisch kommen die Datenströme weiter an.

Wen die Werwölfe wählen, bei dem schieben sich Zähne ins Bild: ein wenig bei jeder Wahl, weiter, sobald alle gewählt haben. Das sehen Erzähler, Zuschauer, die wachen Werwölfe und die wache Hexe. Das Schild des Arztes sehen nur er, der Erzähler und die Zuschauer. Am Morgen sehen alle, wer gestorben ist, aber niemand, wodurch. Eine Rettung sehen Erzähler und Zuschauer, die durch den Heiltrank auch die Hexe.

Jeder sieht nur die eigene Rolle, der Erzähler sieht alle. Auch Ausgeschiedene werden vor dem Ende nicht aufgedeckt. Der Server verschickt geheime Rollen gar nicht erst an andere.

Wer im Raum ist und die Seite verlassen will, wird vorher gefragt: bei «Zurück» vom Spiel, bei Favorit, neuer Adresse, Neuladen oder Schliessen vom Browser. Den Text dieser zweiten Rückfrage bestimmt der Browser, und nicht jeder zeigt sie, vor allem am Handy.

Bricht eine Verbindung während der Partie ab, bleibt der Platz eine Minute frei. Neu laden und wieder beitreten genügt.

## Sieg

- **Dorf:** Alle Werwölfe oder Zombies sind ausgeschieden.
- **Werwölfe:** Es leben mindestens so viele Werwölfe wie andere.
- **Zombies:** Es leben mindestens so viele Zombies wie andere.
- **Liebespaar allein:** Nur noch das Paar lebt, und die beiden gehören zu verschiedenen Seiten (Dorf gegen Werwölfe oder Zombies).
- **Narr allein:** Er wird nach der ersten Abstimmung hingerichtet.
- **Taube oder Möwe allein:** Alle anderen Lebenden tragen einen Fleck von ihr.
- **Niemand:** Alle sind ausgeschieden.

Eigene Rollen mit Gesinnung «Böse» zählen zu den Werwölfen oder Zombies, alle anderen Rollen nicht. Einen eigenen Sieg einer neutralen Rolle verkündet der Erzähler mündlich.

## Betrieb

- **Hoster:** `render.yaml` für Render, `Dockerfile` für andere. Nötig sind HTTPS und WebSockets, und es darf nur eine Instanz laufen, weil die Räume im Arbeitsspeicher liegen. Umgebungsvariablen: `HOSTED=1`, `PORT`.
- **Lokal zum Entwickeln:** `npm install`, `npm start`, dann http://localhost:3000. Tests: `npm test`.
- **Strenge Netze:** Kommt kein Bild oder Ton an, hilft ein TURN-Server über `ICE_SERVERS`, z. B. `[{"urls":"turn:turn.example.com:3478","username":"…","credential":"…"}]`.

Bild und Ton laufen direkt zwischen den Browsern. Mitspieler können dadurch gegenseitig ihre IP-Adresse sehen. Für den Verbindungsaufbau wird ein STUN-Server von Google gefragt.

## Aufbau

- `game.js`: Raum, Rollen, wer was sehen darf
- `server.js`: Webserver und Nachrichten
- `public/client.js`: Oberfläche, `public/frames.js`: Rahmen und Gegenstände pro Rolle, `public/finster.js`, `finster.css` und die gemalten Bilder in `public/finster/`: Designs «Finsterwald» und «Rabennacht» (gleiche Rahmen, fast schwarze Kulisse, nachts Bodennebel), `public/verdict.js`: Feuer und Strick beim Todesurteil, `public/rtc.js`: Webcam und Sprachchat
- `public/fonts`: Lilita One und Fredoka (SIL Open Font License, Lizenztexte liegen bei)
