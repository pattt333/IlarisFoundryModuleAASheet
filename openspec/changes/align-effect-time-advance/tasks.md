## 1. Integrationsgrenzen verifizieren

- [x] 1.1 Foundry-V14-Dokumentation und Ilaris-Version aus `module.json` gegen die benötigten Schnittstellen in `../../systems/Ilaris/scripts/effects/combat-turn-hooks.js` und `../../systems/Ilaris/scripts/effects/status-conditions.js` prüfen. Dokumentierten Schreibpfad, berechtigten Auftraggeber und Ausschlusskriterien in `openspec/changes/align-effect-time-advance/design.md` konkretisieren, bevor Schreiblogik entsteht.

## 2. Gemeinsame Effektrunde implementieren

- [x] 2.1 In `scripts/components/effect-time-advance.js` Phasen, Effekt-Herkunft, gewöhnliche Laufzeiten, Zustandsquellen und explizite Ausschlüsse zunächst ohne Schreibzugriff ermitteln.
- [x] 2.2 In `scripts/components/effect-time-advance.js` Berechtigung und laufenden Kampf vor Änderungen prüfen, überlappende Aufträge für denselben Actor abweisen und Szenenziele nach Actor-UUID deduplizieren.
- [x] 2.3 In `scripts/components/effect-time-advance.js` Zugbeginn und Zugende nacheinander ausführen; Dokumentänderungen nach Elternteil bündeln, DOT und Zustandsabschluss nur wie spezifiziert auslösen, Teilerfolge ohne automatische Wiederholung melden.

## 3. Bestehende Einstiege umstellen

- [x] 3.1 Den bisherigen pauschalen Dauer-/DOT-Pfad in `scripts/utilities.js` durch den gemeinsamen Dienst ersetzen; übrige Effektaktionen unverändert lassen.
- [x] 3.2 Berechtigungen und Ergebnisrückmeldung in `scripts/sheets/alternative-actor-sheet.js` und `scripts/sheets/alternative-creature-sheet.js` an den gemeinsamen Einstieg anschließen.
- [x] 3.3 GM-Szenenaktion in `module.js` auf den gemeinsamen Einstieg inklusive Zielauswahl und Ergebnisrückmeldung umstellen.
- [x] 3.4 Tooltips in `templates/sheets/character/tabs/effects-tab.hbs` und `templates/sheets/npc/tabs/creature-kampf-tab.hbs` auf eine Effektrunde außerhalb des Kampfes präzisieren.

## 4. Verhalten und Regressionen prüfen

- [x] 4.1 In `scripts/components/_spec_/effect-time-advance.spec.js` Phasenreihenfolge, letzten DOT-Tick, gemischte Zustandsquellen, Ausschlüsse, Zielauswahl, konkurrierende Aufrufe und Teilerfolg nach bereits angewandter Folge testen.
- [x] 4.2 In Foundry VTT 14 beide Bögen und die Szenenaktion mit GM und Besitzern prüfen: verknüpfte/synthetische Actors, Kampf-Ausschluss, kein Weltzeitfortschritt und eindeutige Rückmeldung. Gegen die Ilaris-Fälle `e2e-034` und `e2e-043` prüfen, dass echter Kampfwechsel, Beschwörungen und Nachbrennen weiter korrekt verarbeitet werden.
- [x] 4.3 Gezielte Node-Tests, `npm run lint`, `git diff --check` und `openspec validate align-effect-time-advance --strict` ausführen; offene Laufzeitprüfungen in der Übergabe benennen.

## 5. Ausschließlich Ilaris-Laufzeiten auswerten

- [x] 5.1 In `scripts/components/_spec_/effect-time-advance.spec.js` prüfen, dass ein zusätzliches Foundry-Dauerfeld den Ilaris-Zähler nicht blockiert und ohne Ilaris-Timing keine Fortschaltung stattfindet.
- [x] 5.2 In `scripts/components/effect-time-advance.js` die Auswertung von Foundrys `duration` entfernen; Spec und Design entsprechend präzisieren.

Nachtrag: Die frühere Unterscheidung zwischen endlicher und unendlicher Foundry-Dauer ist damit überholt. 29 Modul-Tests bestanden.

Prüfstand: 28 Modul-Tests und 47 Ilaris-Unit-Tests für Kampfphasen, Zustände und Nachbrennen bestanden. Der Coverage-Report im Systemordner konnte nicht geschrieben werden; die Tests selbst bestanden. Die neuen Moduldateien sind lint-sauber; projektweites Lint meldet weiterhin zahlreiche Befunde (insbesondere Zeilenenden und Formatierung).

Live-Test: `runtime-check.mjs` lief in der dedizierten Welt unter Foundry 14.363 und Ilaris 14.2.1 erfolgreich durch. Der Test entdeckte, dass Foundry bei fehlender Dauer `Infinity` vorbereitet; nur eine endliche, positive Dauer in Weltzeit-Einheiten wird nun ausgeschlossen. Über die Reiter wurden Besitzeranfrage, GM-Kreaturenaktion und Sichtbarkeit für Beobachter sowie über die Szenenleiste Ziel-Deduplizierung, Kampf-Ausschluss und unveränderte Weltzeit/Kampfrunde geprüft. Ein echter Kampfwechsel auf der Testszene reduzierte den Phasenzähler einmal, entfernte Marker und beschworenen Gegenstand und löste genau eine Nachbrennen-Wunde aus, ohne die manuelle Zustandsquelle zu entfernen. Die ausgewählten nativen E2E-Fälle `034` und `043` wurden separat aufgerufen, stoppten aber vor der eigentlichen Prüfung wegen bestehender Abweichungen der Baseline-Figur `HatAlles`. Deren Daten wurden für den isolierten Test nicht korrigiert. Der vollständige Zauber-Reiter einer Testkopie und Foundrys Kampftracker meldeten separate Renderfehler; der Test rendert gezielt die betroffenen Reiter und prüft Kampfwechsel am Dokument.
