# Holzschlag

[**Spielen**](https://godmodeai2025.github.io/holzschlag/)

[**Spielszene als GIF** · 3,0 s](bilder/spiel.gif) · [Vorher und nachher](PROMPT.md#bildvergleich) · [Steuerung](PROMPT.md#bedienung) · [Architektur](docs/ARCHITEKTUR.md)

Drei Hiebe, vier Scheite. Teile den Stamm so, dass jedes Stück ein Viertel der ursprünglichen Querschnittsfläche hat. Du kannst einen Schnitt auch nach dem letzten Hieb noch zurücknehmen. Mit „Stapeln & weiter“ speicherst du das Ergebnis und holst den nächsten Stamm.

## Start und Steuerung

Ziehe über den Stamm oder drücke die Leertaste. Für das Spiel genügen die Datei `index.html` und ein Browser mit WebGL 2. Three.js 0.180.0 ist eingebettet. Alleine kannst du auch ohne Netz spielen. Modelle, Texturen und Ton entstehen im Browser.

- Mit der Maus oder einem Finger quer über das Holz ziehen und loslassen. Ein kurzer Tipp wählt ein Stück und verschiebt die Schneide.
- ← und → drehen die Schneide, ↑ und ↓ verschieben sie. S wählt das nächste Scheit. Leertaste spaltet, Z nimmt einen Hieb zurück.
- Die Vorschau nennt die Flächenanteile. Schnitte, die weniger als 2,9 Prozent abtrennen würden, sind gesperrt. Die Geschwindigkeit beim Ziehen beeinflusst Wucht und Klang. Die Wertung berechnet sich aus der Abweichung von vier gleichen Vierteln.
- Der Lautsprecher schaltet den Ton um.

## Online zu zweit

Beide erhalten denselben Stamm. Nach drei Hieben dürft ihr noch korrigieren. Erst „Bestätigen“ legt das Gleichmaß fest. Der höhere Wert gewinnt. Nach dem Duell geht es mit deinem angefangenen Einzelstamm weiter.

1. Oben den Knopf mit den zwei Personen wählen. „Raum erstellen“ anklicken und den Link an eine Person schicken. Den Tab geöffnet lassen.
2. Link auf dem zweiten Gerät öffnen und „Beitreten“ wählen. Sobald beide da sind, startet die erste Person die Runde.
3. Die Online-Anzeige öffnet die gemeinsame Pause. Nach einer kurzen Unterbrechung auf „Fortsetzen“ drücken. Für eine Revanche stimmen beide zu.

Beide Geräte erzeugen denselben Stamm aus der gemeinsamen Rundenkennung. Sie übermitteln die Zahl der Scheite und das Gleichmaß. Die Holzsammlung und der letzte Stand vor der Einladung bleiben auf dem eigenen Gerät.

Den Link privat behandeln. Er öffnet den freien Platz. Für den Verbindungsaufbau werden PeerJS Cloud und Google STUN verwendet. Beim direkten Spielen kann die andere Person deine IP-Adresse sehen. Bei gesperrten Verbindungen hilft gegebenenfalls ein eigener TURN-Server. Einstellungen dafür bleiben im Tab. Wird der Tab mit dem Spielstand geschlossen, ist die Runde beendet. [Technik und Datenschutz](docs/ARCHITEKTUR.md)

Die Zahl der Scheite, der Bestwert, die letzten 24 Stämme und die Toneinstellung bleiben im lokalen Browserspeicher, sofern er verfügbar ist. Online bleibt der Einzelstapel unverändert.

## Bildvergleich

Die Schneide trennt die erste Hälfte. Späne lösen sich am Schnitt. Beide Aufnahmen zeigen denselben Spielschritt 29 bei gleicher Eingabe und 1152 × 648 Pixeln.

| Vorher | Nachher |
| --- | --- |
| [![Erste Fassung](bilder/vorher.jpg)](bilder/vorher.jpg) | [![Geprüfte Fassung](bilder/nachher.jpg)](bilder/nachher.jpg) |

### Erster Durchgang

1. Die Stirnfläche sah überall gleich hell aus. Seitlicheres Licht und ein dunklerer Kontaktbereich setzen den Stamm auf den Hackklotz.
2. Dem Waldboden fehlte Tiefe. Ein kühlerer Dunst trennt die äußeren Stämme vom warmen Zentrum.
3. Die Jahresringe waren blass. Eine stärkere Färbung am Kern und am Außenring hebt die Fasern hervor.
4. Holz und Stahl hatten denselben warmen Farbstich. Das Fülllicht ist kühler, die Klinge blaugrau.
5. Beim Aufprall zitterte der Blick länger als nötig. Die Kamera beruhigt sich früher. Bei 648 Pixeln Höhe verdecken die Flächenwerte den Holztyp jetzt nicht mehr.

### Drei weitere Durchgänge

**Runde 1**

- Die Axt hatte eine glatte, einfarbige Oberfläche. Schmiedespuren, ein Stift und eine Einfassung geben dem Kopf Tiefe.
- Die Holzvorräte wirkten wie eine Kopie. Drehung und Umfang sind je Stamm verschieden.
- Die Späne verschwanden im Holz. Ihre längeren Spitzen fangen mehr Licht.

**Runde 2**

- Der Griff war ein gerades Rohr. Er verjüngt sich nun zur Hand hin und trägt Wicklungen.
- Die Rinde wirkte streifig. Querfurchen brechen das Muster auf.
- Das gefallene Laub lag vollkommen flach. Die Blätter unterscheiden sich in Neigung und Breite.

**Runde 3**

- Den Ringen fehlten Unregelmäßigkeiten. Zwei kleine Astansätze unterbrechen den Verlauf.
- Die hinteren Stapel schwebten über dem Boden. Weiche Kontaktschatten verbinden sie mit der Erde.
- Die Anzeige verdeckte bei geringer Höhe den Hackklotz. Sie ist kompakter und die Flächenangaben stehen zentriert am Rand.

## Prüfung und Grenzen

Die Geometrieprüfung vergleicht 160.000 Schnitte und 500 Eckpunkte. Eine Runde prüft in vier Fenstergrößen auch Zurücknehmen, Stapeln und erneutes Öffnen. Beide Vergleichsläufe ergeben 97 Prozent Gleichmaß. Für die erste Sichtung, die drei Verbesserungsrunden und die Schlusskontrolle entstanden je zwölf Bilder in Chrome, davon jeweils mindestens zwei im beschriebenen Moment. Die Bildfolge lässt sich mit Node.js, Playwright und installiertem Google Chrome erneut erzeugen. Der Test steuert den Animationstakt und verwendet die Eingaben des Spiels.

```sh
npm ci --ignore-scripts
node bild-test.cjs holzschlag-bilder
```

Bei normalem Browser-Takt ergab die kurze Messung in Chrome auf einem Mac mit M5 Max 60 Bilder pro Sekunde bei 1440 × 810 Renderpixeln. 95 Prozent der Zeitabstände lagen bei höchstens 16,8 ms. Die Leistung auf anderen Geräten kann abweichen. Schmale Bildschirme und Touch wurden in Chrome emuliert. Die Zeitmessung umfasst alle drei Hiebe. Laub, Gräser und Steine werden in Gruppen gezeichnet.

Der Schnitt verläuft durch einen konvexen Querschnitt. Astwuchs und physikalisches Reißen längs der Faser werden nicht simuliert.

## Nachbauen und prüfen

Für die Entwicklung braucht es Node.js, npm und Google Chrome. Firefox und WebKit werden für die zusätzliche Browserprüfung über Playwright installiert.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm test
npx playwright install firefox webkit
npm run test:browser
npm run test:online
```

Die Browserprüfung startet die Datei und eine lokale Website jeweils in Chrome, Firefox und WebKit. Sie kontrolliert in Chrome zusätzlich ausgewählte Hinweise zur Barrierefreiheit mit axe-core. Die Online-Prüfung benötigt Internet. Zwei getrennte Chrome-Prozesse öffnen einen echten Raum, unterbrechen die Verbindung und prüfen Fortsetzen, Ergebnis, Revanche und Verlassen. Das ist keine Prüfung an zwei physischen Geräten in verschiedenen Netzen.

[Projektauftrag und Erkenntnisse](PROMPT.md) · [Architektur](docs/ARCHITEKTUR.md)
