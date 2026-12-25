# Holzschlag

[Am Waldplatz spielen](https://godmodeai2025.github.io/holzschlag/)

Drei Hiebe, vier Scheite. Teile den Stamm so, dass jedes Stück ein Viertel der ursprünglichen Querschnittsfläche hat. Du kannst einen Schnitt auch nach dem letzten Hieb noch zurücknehmen. Mit „Stapeln & weiter“ speicherst du das Ergebnis und holst den nächsten Stamm.

## Spielen

| Aktion | Bedienung |
| --- | --- |
| Freier Schnitt | Mit Maus oder Finger über das Holz ziehen und loslassen |
| Ausrichten | Kurz auf ein Stück tippen oder die Schneide mit ← und → drehen, mit ↑ und ↓ verschieben |
| Anderes Stück auswählen | S oder die Taste mit dem geteilten Kreis |
| Schlagen | Leertaste oder „Spalten“ |
| Letzten Hieb zurücknehmen | Z oder der gebogene Pfeil |
| Ergebnisse | „Holzstapel“ oben rechts |

Die Vorschau gibt die Größe in Prozent des ganzen Stamms an. Schnitte, die weniger als 2,9 Prozent abtrennen würden, werden abgewiesen. Die Geschwindigkeit beim Ziehen beeinflusst die Wucht der Animation und den Klang. Für die Wertung zählt die Geometrie. Von 100 Prozent wird die Summe der vier absoluten Abweichungen von 25 Prozent abgezogen, geteilt durch 1,5.

## Technisches

Die komplette Anwendung steckt in `index.html`. Öffne sie direkt in einem aktuellen Browser mit WebGL 2 und Internetzugang für [Three.js](https://threejs.org/) 0.180.0 von jsDelivr. Alle Modelle, Oberflächen, Jahresringe und Schlaggeräusche werden im Browser erzeugt. Die Holzstücke entstehen durch geometrische Schnitte an einem konvexen Querschnitt. Astwuchs und physikalisches Reißen längs der Faser werden nicht simuliert.

Die Zahl der Scheite, der Bestwert, die letzten 24 Stämme und die Toneinstellung bleiben im lokalen Browserspeicher, sofern er verfügbar ist. Es gibt keine Online-Rangliste.

## Prüfung

`node test.cjs --nur-flaeche` prüft die Flächensumme bei 160.000 Schnitten und 500 Ecktreffern. `node test.cjs` braucht zusätzlich Playwright und Google Chrome und spielt je eine Runde in vier Fenstergrößen. Für den Touch-Test wird eine Wischbewegung in Chrome emuliert.
