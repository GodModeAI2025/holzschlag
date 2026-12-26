# Projektauftrag für Holzschlag

## Spielidee und Umsetzung

Baue ein eigenes Spiel auf einem Hackklotz im Wald. Als Anregung dient die Tätigkeit des Holzspaltens. Verwende eigene Modelle, eigene Regeln und eigene Geräusche. Drei Hiebe sollen einen unregelmäßigen Stamm in vier möglichst gleiche Scheite teilen. Das Ergebnis lässt sich stapeln. Das Spiel soll per Finger, Maus oder Tastatur funktionieren.

## Ergänzender Grafikauftrag

17. Make my game look good

Make my browser game look much better. The game is in this folder.
What must stay: how it plays, the keys, the speed, the levels and all rules. Do not make the world bigger and do not add new modes.
First look: start the game, play it and take 12 screenshots. Write down the five things that make it look cheap, the worst first.
Then fix them in this order: light and shadows, the sky and the air far away, the surfaces, the colours of the picture, the camera. Small things like grass, dust and sparks come last.
Show me one picture from before and one from after, from the same place in the game.
If something would make the game slower than 60 pictures a second on a normal laptop, leave it out and tell me.

## Ergänzungen zum Einzelspiel

Veröffentliche das Spiel in einem eigenen öffentlichen Git-Repository mit GitHub Pages. Die gesamte Anwendung öffnet sich direkt als `index.html`. Behalte beim Verbessern der Grafik die ursprünglichen Regeln und Eingaben bei. Ergänze ausdrücklich den Online-Modus für zwei getrennte Geräte per Einladungslink.

Beide erhalten denselben Stamm. Nach drei Hieben dürft ihr noch korrigieren. Erst „Bestätigen“ legt das Gleichmaß fest. Der höhere Wert gewinnt. Nach dem Duell geht es mit deinem angefangenen Einzelstamm weiter.

Prüfe vor eigener Physik, Gelände, Navigation oder Effekten geeignete Bibliotheken. Bewerte Jolt Physics, Godot, Terrain3D, Godot Voxel, Recast Navigation und Effekseer nach der konkreten Aufgabe und der Browserplattform. Nutze eine festgelegte Three.js-Fassung vom CDN und bette sie beim Bau mit der Lizenz ein. Die Entscheidung und ihre Kosten stehen im [Bauplan](docs/ARCHITEKTUR.md).

## Erkenntnisse aus den Proben

Three.js legt den Zeiger mit einem Raycaster auf die Schnittebene. Die Flächenberechnung verwendet direkt die beiden Polygone. Ein Voxelraster würde den Flächenanteil schon durch seine Auflösung verändern.

- Die Stirnfläche sah überall gleich hell aus. Seitlicheres Licht und ein dunklerer Kontaktbereich setzen den Stamm auf den Hackklotz.
- Dem Waldboden fehlte Tiefe. Ein kühlerer Dunst trennt die äußeren Stämme vom warmen Zentrum.
- Die Jahresringe waren blass. Eine stärkere Färbung am Kern und am Außenring hebt die Fasern hervor.
- Holz und Stahl hatten denselben warmen Farbstich. Das Fülllicht ist kühler, die Klinge blaugrau.
- Beim Aufprall zitterte der Blick länger als nötig. Die Kamera beruhigt sich früher. Bei 648 Pixeln Höhe verdecken die Flächenwerte den Holztyp jetzt nicht mehr.

**Sichtung 1**

- Die Axt hatte eine glatte, einfarbige Oberfläche. Schmiedespuren, ein Stift und eine Einfassung geben dem Kopf Tiefe.
- Die Holzvorräte wirkten wie eine Kopie. Drehung und Umfang sind je Stamm verschieden.
- Die Späne verschwanden im Holz. Ihre längeren Spitzen fangen mehr Licht.

**Sichtung 2**

- Der Griff war ein gerades Rohr. Er verjüngt sich nun zur Hand hin und trägt Wicklungen.
- Die Rinde wirkte streifig. Querfurchen brechen das Muster auf.
- Das gefallene Laub lag vollkommen flach. Die Blätter unterscheiden sich in Neigung und Breite.

**Sichtung 3**

- Den Ringen fehlten Unregelmäßigkeiten. Zwei kleine Astansätze unterbrechen den Verlauf.
- Die hinteren Stapel schwebten über dem Boden. Weiche Kontaktschatten verbinden sie mit der Erde.
- Die Anzeige verdeckte bei geringer Höhe den Hackklotz. Sie ist kompakter und die Flächenangaben stehen zentriert am Rand.

## Erneute Abnahme

Die Geometrieprüfung vergleicht 160.000 Schnitte und 500 Eckpunkte. Eine Runde prüft in vier Fenstergrößen auch Zurücknehmen, Stapeln und erneutes Öffnen. Beide Vergleichsläufe ergeben 97 Prozent Gleichmaß. Die Schneide trennt die erste Hälfte. Späne lösen sich am Schnitt. Prüfe den Vergleich bei identischer Eingabefolge. Miss die Bildrate mit laufender Uhr. Prüfe Start und Steuerung bei 320 Pixeln Breite, Hoch- und Querformat. Spiele zu zweit bis zur Wertung, trenne den Datenkanal und prüfe Wiederaufnahme und Revanche. Protokolliere, was wirklich auf Geräten und was in Browserprozessen geprüft wurde.

Der Schnitt verläuft durch einen konvexen Querschnitt. Astwuchs und physikalisches Reißen längs der Faser werden nicht simuliert.

## Grafik und Steuerung · 26. Dezember 2026

Teile einen Stamm mit drei Hieben in vier Stücke mit möglichst gleicher Querschnittsfläche. Erhalte Regeln, Spielstände und vorhandene Spielarten. Nutze die bestehende Darstellung und Eingabesteuerung. Zeige die nächste Aktion vor dem Auslösen und gib nach der Eingabe eine sichtbare Rückmeldung. Bewahre das Solospiel ohne Netz und den zweiten Platz per Einladungslink.

### Bedienung

← → drehen · ↑ ↓ verschieben · S Stück wechseln · Leertaste spalten · Z zurück

Ein Stück antippen. Quer darüber ziehen und erst bei passenden Anteilen loslassen. Das Ziel ist ein Viertel pro Stück.

### Was sich im Spiel gezeigt hat

Ein abgebrochener Zug darf kein Stück spalten. Beim Wechsel aus dem Fenster wird die Geste verworfen. Die Vorschau wird bei gleicher Schnittlage wiederverwendet.

Streiflicht zeichnet die Rinde nach. Schneide und Holz reflektieren unterschiedlich. Eine zweifarbige Vorschau zeigt die Flächen vor dem Hieb.

### Wiederholbare Prüfung

Prüfe das Querformat auch mit eingeblendeter Safari-Leiste. Bei 852 × 283 Pixeln bleiben links und rechts je 59 Pixel und unten 20 Pixel für den Geräterand frei. Kontrolliere die Bildschirme in beiden Drehrichtungen.

Ein Stück antippen, die Schneide drehen, einen Zug abbrechen und dann drei Hiebe ausführen. Einen Hieb zurücknehmen und mit anderer Lage neu schneiden.

Mit eingerichteter Testumgebung laufen `npm test`, `npm run test:browser`, `npm run test:online`. Für die letzte Prüfung brauchen die beiden Browser eine Netzverbindung. Die [Architektur](docs/ARCHITEKTUR.md) nennt die verwendeten Bausteine und die Grenzen der Prüfung.

### Bildvergleich

Bild 5 von 12, Spielschritt 29 im selben Ablauf. [Spielszene als GIF ansehen](bilder/spiel.gif).

| Vorher | Nachher |
| --- | --- |
| ![Holzschlag vor der Änderung](bilder/steuerung-vorher.jpg) | ![Holzschlag nach der Änderung](bilder/steuerung-nachher.jpg) |
