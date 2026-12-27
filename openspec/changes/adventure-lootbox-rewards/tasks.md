## 1. Entscheidungen und technische Grundlagen

- [ ] 1.1 In `openspec/changes/adventure-lootbox-rewards/design.md` zusammen mit der Gruppe Belohnungsstufen, Drop-Chancen, Mengen, Teilnahme- und Abschlussregeln festlegen; Lootgoblin-Regel und Platzierung bestätigen.
- [ ] 1.2 In `openspec/changes/adventure-lootbox-rewards/design.md` anhand offizieller Foundry-V14- und Item-Piles-Dokumentation Chat, automatische Kistenerstellung, freie Felder, Actor-Link, Tabellennutzung, Berechtigungen und Fehlermodi dokumentieren und live überprüfen.
- [ ] 1.3 In `openspec/changes/adventure-lootbox-rewards/design.md` Anonymität gegen für GM/Clients sichtbare Nachrichten und Daten sowie Mehrfachstimmen prüfen; bei unzureichender Lösung vor Umsetzung stoppen und mit der Gruppe klären.
- [ ] 1.4 In `openspec/changes/adventure-lootbox-rewards/design.md` konkrete Vorteilsnamen, UUIDs, Gruppenordner, Unterordner und Konfliktbehandlung mit Weltdaten bestätigen.

## 2. Unit Tests

- [ ] 2.1 In `scripts/components/_spec_/adventure-survey.spec.js` online Spieler, GM-Antwort nur zu Frage eins, automatischen Abschluss, Gewichtung, Ergebnisgrenzen, ungültige und fehlende Antworten testen.
- [ ] 2.2 In `scripts/components/_spec_/lootbox-rewards.spec.js` Gruppenfilter, Erfahrungsstufen, Konflikte, Lootgoblin, Wahrscheinlichkeiten, automatische Erstellung, freie Positionen, unabhängige Ziehungen und Wiederholungsfälle testen.

## 4. Umfrage und Lootlogik

- [ ] 4.1 In `scripts/components/adventure-survey.js` validierte Antworten, bestätigte Gewichtung und Ergebnisermittlung implementieren; keine individuellen Antworten offenlegen.
- [ ] 4.2 In `scripts/apps/adventure-survey-dialog.js` GM-gesteuerten Chat-Auswertungsablauf für online Spieler und GM-Frage eins sowie sichere, nach Aufgabe 1.3 geprüfte Kommunikation implementieren.
- [ ] 4.3 In `scripts/components/lootbox-rewards.js` Gruppenbestimmung, Vorteilszuordnung, automatische Item-Piles-Erstellung bei Auswertungsabschluss am nächsten freien Feld zur Szenenmitte, validierte Tabellenziehung und einmalige Befüllung implementieren.
- [ ] 4.4 In `scripts/apps/lootbox-config-dialog.js` Auswahl von Gruppenordner, Vorlage, Tabellen und bestätigten Drop-Regeln implementieren.
- [ ] 4.5 In `module.js` Settings, UI-Einstiege und die nach Aufgabe 1.2 verifizierten Hooks registrieren.

## 5. Oberfläche

- [ ] 5.1 In `templates/apps/adventure-survey-dialog.hbs` Chat-Fragen passend zur Teilnehmerrolle, Datenschutzhinweis und Gruppenergebnis darstellen.
- [ ] 5.2 In `templates/apps/lootbox-config.hbs` Gruppenordner, Tabellen und Fehler darstellen, ohne manuelle Platzierung oder Zuordnung zu verlangen.
- [ ] 5.3 In `styles/adventure-survey-dialog.css` die Oberflächen mit vorhandenen Modulfarbvariablen gestalten und das Stylesheet in `module.json` registrieren.

## 6. E2E Tests und Validierung

- [ ] 6.1 In `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` die Szenarien aus `specs/adventure-reward-survey/spec.md` mit GM und mindestens zwei Spielern prüfen: online/offline, Chat, GM nur Frage eins, automatischer Abschluss, Datenschutz einschließlich Nachrichten/Dokumenten, Mehrfachabgabe und Ergebnis.
- [ ] 6.2 In `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` die Szenarien aus `specs/experience-scaled-lootboxes/spec.md` in Foundry V14 mit Item Piles prüfen: automatische Erstellung, freie und belegte Felder, fehlende Szene, Szenenwechsel, mehrfaches Ereignis, ungleiche Erfahrung, Lootgoblin, Fehler, parallele Aktionen und fehlende Module.
- [ ] 6.3 In `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` die getrennte Entnahme vorhandener Materialgegenstände unterschiedlicher MQ und den Erhalt ihrer Daten prüfen.
- [ ] 6.4 Die gezielten Node-Tests, `npm run lint`, `git diff --check` und `openspec validate adventure-lootbox-rewards --strict` ausführen und Ergebnisse in `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` dokumentieren.
