## 1. Konfiguration

- [x] 1.1 In `module.js` die World-Setting-Registrierung und den GM-Einstieg für `skillActionSituations` ergänzen.
- [x] 1.2 In `scripts/apps/skill-action-settings.js` die verfügbaren Ilaris-Situationen auflösen, die Auswahl validieren und pro Aktion den stabilen Schlüssel speichern.
- [x] 1.3 In `templates/apps/skill-action-settings.hbs` die Zuordnung für Sammeln, Herstellen und optional Einkauf sowie fehlende Schlüssel anzeigen.

## 2. Dialogintegration

- [x] 2.1 In `scripts/apps/fertigkeit-dialog-logic.js` direkt ausgewählte Schlüssel, explizite Konflikte und die zugehörige Schwierigkeit auflösen.
- [x] 2.2 In `scripts/apps/fertigkeit-dialog.js` konfigurierbare Situationsfelder erkennen. Gemappte Zeilen in IAAS-Dialogen auch ohne Effekt sichtbar halten und ihren Zustand vor Systemvorschau und Wurf übernehmen. Den alten Selektor nur im Kompatibilitätspfad verwenden.
- [x] 2.3 In `scripts/apps/fertigkeit-dialog.js` Schwierigkeit und Inventarauswahl für den gestarteten Wurf festhalten. Bestehende Ergebnis-Hooks, Materialauswahl und Gegenstandsverbrauch an die ermittelte Aktion anbinden.
- [x] 2.4 In `templates/apps/fertigkeit-dialog.hbs` den Aktions-Selektor im nativen Pfad ausblenden. Schwierigkeit, „Benutzter Gegenstand“ und Materialauswahl erhalten.
- [x] 2.5 In `styles/fertigkeit-dialog.css` die Zusatzfelder und nativen Situationszeilen in beiden IAAS-Farbmodi prüfen und bei Bedarf anpassen.

## 3. Unit Tests

- [x] 3.1 In `scripts/apps/_spec_/fertigkeit-dialog.spec.js` Zuordnung per ID, Umbenennung, fehlende Schlüssel, nicht direkt gewählte Situationen, Konflikte, Schwierigkeit und unveränderte Inventarfolgen prüfen. Den Node-Test ausführen.

## 4. E2E Tests

- [ ] 4.1 Die Delta-Szenarien in Foundry V14 prüfen. Sammeln ohne passenden Modifikator, native Exklusivgruppen, Rücksetzen, Wurf direkt nach dem Umschalten, Vorschau sowie vollständiges Neu-Rendern abdecken.
- [ ] 4.2 Die Inventar- und Chat-Szenarien von `openspec/changes/align-skill-dialogs-ilaris-14-2-1/tasks.md` erneut prüfen. Welt- und Kompendiummaterial, Fehlwurf, Patzer, Abbruch, Verbrauch unabhängig von der Situation und beide Farbmodi abdecken. Den Standardbogen und den älteren Ilaris-Pfad vergleichen.
- [x] 4.3 `npm run lint`, `git diff --check` und strikte OpenSpec-Validierung ausführen. Die überlappenden Anforderungen des Vorgänger-Changes vor dem Archivieren zusammenführen.

Quellcode- und Node-Prüfung abgeschlossen. Die Aufgaben 4.1 und 4.2 bleiben offen, bis eine Foundry-V14-Testwelt erreichbar ist. Der Repository-Lint meldet bestehende Verstöße, einschließlich der CRLF-Zeilenenden von `module.js`.
