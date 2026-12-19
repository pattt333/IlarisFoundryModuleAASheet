## 1. Integrationsprüfung

- [ ] 1.1 In einer V14-Testwelt mit Ilaris 14.2.1 vor der Umsetzung bestätigen, dass der Modulbereich in `scripts/apps/fertigkeit-dialog.js` instanzbezogen angebunden werden kann und `success_val` in Vorschau und Ergebnis wirksam ist. Zusammenfassungs-Rerender, vollständigen Rerender, Enter und Klick prüfen. Bei abweichendem Verhalten `openspec/changes/align-skill-dialogs-ilaris-14-2-1/design.md` zuerst aktualisieren.

## 2. Dialogrouting und Verhalten

- [x] 2.1 In `templates/sheets/character/tabs/skills-tab.hbs` die eingebettete Fertigkeits-ID explizit für profane Proben ausgeben und freie Fertigkeiten mit Namen und Stufe routen.
- [x] 2.2 In `scripts/sheets/alternative-actor-sheet.js` den scoped Einstieg auf die Ilaris-Optionshelfer und `openSkillDialog` umstellen. Fehlende Fertigkeiten und von Ilaris abgebrochene Öffnungen behandeln. Sonstige Routen weiter an das System delegieren.
- [x] 2.3 In `scripts/apps/fertigkeit-dialog.js` Kontext und Schwierigkeit an die jeweilige native Dialoginstanz anbinden. Doppelte Vorschau-, Schips-, Modus- und Würfelauswertung entfernen. Wiederverwendbare Kontext- und Ergebnisentscheidungen in `scripts/apps/fertigkeit-dialog-logic.js` halten.
- [x] 2.4 In `templates/apps/fertigkeit-dialog.hbs` den Anbau auf Aktion, Schwierigkeit und benutzten Gegenstand beschränken.
- [x] 2.5 In `styles/fertigkeit-dialog.css` die Darstellung auf den Modulbereich begrenzen.
- [x] 2.6 In `scripts/apps/fertigkeit-dialog.js` den Kontext bei `Ilaris.preSkillRoll` erfassen und dem zugehörigen geposteten Ergebnis zuordnen. Deduplizierung, bestehenden Modul-Hook mit kompatiblem Payload, Gegenstandsverbrauch und Materialgewinn umsetzen.
- [x] 2.7 In `module.js` die Anbindung für die Ilaris-Lebenszyklus-Hooks einmal registrieren und das Modul-Template für den Zusatzbereich bereitstellen.

## 3. Abhängigkeit und bestehender Change

- [x] 3.1 In `module.json` die Ilaris-Mindestversion 14.2.1 mit der dokumentierten Foundry-Abhängigkeitsstruktur deklarieren. Foundry-Kompatibilität gegen `package.json` abgleichen.
- [x] 3.2 Die überlappende Anforderung in `openspec/changes/fix-v14-roll-modes/specs/fertigkeit-dialog/spec.md` und die offene Prüfung in `openspec/changes/fix-v14-roll-modes/tasks.md` mit dem neuen Verhalten abstimmen. Einen erfolgreichen manuellen Test erst nach tatsächlichem Nachweis abhaken.

## 4. Unit Tests

- [x] 4.1 `scripts/apps/_spec_/fertigkeit-dialog.spec.js` für Kontextgrenzen, Ergebnisfolgen bei Erfolg, Misserfolg, Patzer und Abbruch sowie Deduplizierung ergänzen. Modusnormalisierung nur bei verbleibendem Aufrufer weiter testen. Gezielten Test mit `node --test scripts/apps/_spec_/fertigkeit-dialog.spec.js` ausführen.

## 5. E2E Tests

- [ ] 5.1 Die Szenarien zu profanen, freien und Attributsproben anhand der Ilaris-Fälle `e2e-006` und `e2e-019` in einer V14-Testwelt am Standard- und Alternativbogen manuell vergleichen. Erworbene und nicht erworbene Talente, situative Effekte, Vorschau, Würfelergebnis und Schips-Veto abdecken.
- [ ] 5.2 Die Szenarien zu Kontexten, Materialgewinn, benutztem Gegenstand, Abbruch, parallelen Dialogen und nativen Widerstandsproben testen. Prüfung für volle und partielle Rerender wiederholen.
- [ ] 5.3 Chat-Standard und verfügbare V14-Modi mit getrennten GM- und Spieler-Sitzungen prüfen, insbesondere GM, Blind und Selbst. Befunde in der Aufgabenvalidierung dokumentieren.
- [x] 5.4 `npm run lint`, `git diff --check` und strikte OpenSpec-Validierung ausführen. Bestehende Lintbefunde gesondert erfassen.

Quellcode- und Unit-Prüfung abgeschlossen. Die Aufgaben 1.1 und 5.1–5.3 erfordern einen gestarteten Foundry-Server mit Ilaris 14.2.1 und geeigneten Test-Sitzungen. Der Repository-Lint meldet bestehende Verstöße außerhalb der geänderten Zeilen.

## 6. Kombinierte IAAS-Darstellung

- [x] 6.1 In `scripts/apps/fertigkeit-dialog.js` nur die vom Modul erweiterten Fertigkeitsdialoge mit der IAAS-Fensterklasse kennzeichnen.
- [x] 6.2 In `styles/module.css` die Fensterklasse in beide Modulfarbpaletten aufnehmen und in `styles/fertigkeit-dialog.css` Rahmen, Probeneinstellungen, Vorschau und Zusatzbereich gestalten.
- [x] 6.3 In `templates/apps/fertigkeit-dialog.hbs` die IAAS-Aktion, Schwierigkeit und den benutzten Gegenstand als einheitlichen Formularbereich gestalten.
- [ ] 6.4 In einer V14-Testwelt den kombinierten Dialog in Hell und Dunkel auf Lesbarkeit, Bedienung und korrekte Aktualisierung der Vorschau prüfen.
