## Ergebnis

- Foundry V14.363 / Ilaris 14.2.1: dedizierte Welt `ilaris-e2e-world-v14363-r1`, GM und Spieler.
- `runtime-check.mjs`: Datei über UI einlesen, Vorschau, neues Weltkompendium, fester Preis und Spanne, Reimport-Dublettenschutz, Item-Bogen bearbeiten, Flags auf Actor-Kopie sowie Spieler ohne Bearbeitungsrecht geprüft. PASS. Test-Actor und eindeutig zugeordnetes Testkompendium wurden wieder gelöscht und die vorherige Modulkonfiguration wiederhergestellt.
- Tatsächliche Preisliste lesend analysiert: 55 Tabellen erkannt, 44 unterstützt und 11 mit Fundstelle als nicht unterstützt angezeigt. Kein automatischer Import dieser Datei.
- 42 Node-Tests inkl. bestehender Waffen-/Effekttests bestanden; OpenSpec und `git diff --check` bestanden. Gezieltes ESLint für neue Dateien: keine Fehler, eine `no-console`-Warnung. Projektweites `npm run lint` scheitert weiterhin an zahlreichen bestehenden Befunden (3810 Meldungen).
- Bekannte Grenze: Importiert werden nach ausdrücklicher Auswahl zunächst nur allgemeine `gegenstand`-Items. Waffen-/Rüstungsregelwerte müssen später ergänzt werden; Löhne und Dienstleistungen werden nicht unterstützt. Keine private Quelldatei oder echten Weltdaten verändert.

## Waffenabgleich

- 45 Node-Tests bestanden. Der Live-Test in Foundry V14.363/Ilaris 14.2.1 erstellte eine Waffe im isolierten Welt-Testkompendium, konfigurierte es vorübergehend als Ilaris-Waffenkompendium und prüfte Preis 2 → 7, K 9 → 10,5 und Erhalt anderer Flags. Rüstung und Waffenzeilen waren im allgemeinen Import nicht auswählbar.
- Testkompendium und Test-Actor entfernt; Ilaris-Waffenkompendium-Einstellung und Modulkonfiguration wiederhergestellt. Mehrdeutige Treffer, fehlende Quellen, gesperrte Ziele, unberechtigte Nutzer und geänderte Ausgangswerte zusätzlich über Unit-Tests geprüft.

## Gesamtauswahl

- Foundry-Live-Test: Ein Klick markiert Einträge aus zwei Tabellen; Einzelauswahl setzt den Zwischenzustand, ein Zielwechsel erhält die Auswahl, Bestätigung und Dublettenschutz bleiben aktiv. Separate Gesamtauswahl für abgleichbare Waffen wurde geprüft. Testdaten und Einstellungen bereinigt.
- 47 Node-Tests bestanden; gezieltes ESLint für neue und betroffene JavaScript-Dateien ohne Fehler. OpenSpec-Validierung bestanden.
