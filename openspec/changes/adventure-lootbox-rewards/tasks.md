## 1. Entscheidungen und technische Grundlagen

- [ ] 1.1 In `openspec/changes/adventure-lootbox-rewards/design.md` zusammen mit der Gruppe Belohnungsstufen, Drop-Chancen, Mengen, Teilnahme- und Abschlussregeln festlegen; Lootgoblin-Regel und Platzierung bestätigen.
- [ ] 1.2 In `openspec/changes/adventure-lootbox-rewards/design.md` anhand offizieller Foundry-V14- und Item-Piles-Dokumentation Hook-Signaturen, Kistenerstellung, Actor-Link, Tabellennutzung, Berechtigungen und Fehlermodi dokumentieren und live überprüfen.
- [ ] 1.3 In `openspec/changes/adventure-lootbox-rewards/design.md` Anonymität gegen für GM/Clients sichtbare Nachrichten und Daten sowie Mehrfachstimmen prüfen; bei unzureichender Lösung vor Umsetzung stoppen und mit der Gruppe klären.
- [ ] 1.4 In `openspec/changes/adventure-lootbox-rewards/design.md` konkrete Vorteilsnamen, UUIDs, Gruppenordner, Unterordner und Konfliktbehandlung mit Weltdaten bestätigen.

## 2. Unit Tests

- [ ] 2.1 In `scripts/components/_spec_/adventure-survey.spec.js` Fragevalidierung, Gewichtung, Ergebnisgrenzen, ungültige und fehlende Antworten testen.
- [ ] 2.2 In `scripts/components/_spec_/lootbox-rewards.spec.js` Gruppenfilter, Erfahrungsstufen, Konflikte, Lootgoblin, Wahrscheinlichkeiten, automatische Ergebniswahl, fehlendes und späteres Ergebnis, unabhängige Ziehungen und Wiederholungsfälle testen.
- [ ] 2.3 In `scripts/components/_spec_/price-list-parser.spec.js` explizite Materialart, MQ0–MQ5 und exakte Preise testen; in `scripts/components/_spec_/price-list-import.spec.js` Konflikte und wiederholten Import testen.

## 3. Materialkatalog und Import

- [ ] 3.1 Nach gesonderter Schreibfreigabe die externe Datei `C:/Users/padiq/Nextcloud/DSA_Gruppe_2/Das Schwarze Auge/Spielhilfen/preisliste.md` um separate Materialpakete MQ0–MQ5 mit expliziter Materialart und exakten Preisen ergänzen; bestehende Einträge und Backup sorgfältig behandeln.
- [ ] 3.2 In `scripts/components/price-list-parser.js` explizite Materialart und MQ aus dem vereinbarten Tabellenformat parsen und validieren.
- [ ] 3.3 In `scripts/apps/price-list-import.js` Materialmetadaten und Konfliktvorschau ergänzen; bestehende Gegenstände nicht ohne Zustimmung überschreiben.
- [ ] 3.4 In `templates/apps/price-list-import.hbs` Materialqualitäten und Konflikte in der Importvorschau sichtbar machen; tatsächlichen Template-Pfad vor Umsetzung abgleichen.

## 4. Umfrage und Lootlogik

- [ ] 4.1 In `scripts/components/adventure-survey.js` validierte Antworten, bestätigte Gewichtung und Ergebnisermittlung implementieren; keine individuellen Antworten offenlegen.
- [ ] 4.2 In `scripts/apps/adventure-survey-dialog.js` GM-gesteuerten Auswertungsablauf und sichere, nach Aufgabe 1.3 geprüfte Kommunikation implementieren.
- [ ] 4.3 In `scripts/components/lootbox-rewards.js` Gruppenbestimmung, Vorteilszuordnung, automatische Auswahl des zuletzt abgeschlossenen Ergebnisses, validierte Tabellenziehung und einmalige Item-Piles-Befüllung implementieren.
- [ ] 4.4 In `scripts/apps/lootbox-config-dialog.js` Auswahl von Gruppenordner, Vorlage, Tabellen und bestätigten Drop-Regeln implementieren.
- [ ] 4.5 In `module.js` Settings, UI-Einstiege und die nach Aufgabe 1.2 verifizierten Hooks registrieren.

## 5. Oberfläche

- [ ] 5.1 In `templates/apps/adventure-survey-dialog.hbs` zwei Fragen, Datenschutzhinweis und Gruppenergebnis darstellen.
- [ ] 5.2 In `templates/apps/lootbox-config.hbs` Gruppenordner, Tabellen, verwendetes Auswertungsergebnis und Fehler darstellen, ohne manuelle Zuordnung zu verlangen.
- [ ] 5.3 In `styles/adventure-survey-dialog.css` die Oberflächen mit vorhandenen Modulfarbvariablen gestalten und das Stylesheet in `module.json` registrieren.

## 6. E2E Tests und Validierung

- [ ] 6.1 In `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` die Szenarien aus `specs/adventure-reward-survey/spec.md` mit GM und mindestens zwei Spielern prüfen: Teilnahme, Datenschutz einschließlich Nachrichten/Dokumenten, Mehrfachabgabe und Ergebnis.
- [ ] 6.2 In `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` die Szenarien aus `specs/experience-scaled-lootboxes/spec.md` in Foundry V14 mit Item Piles prüfen: automatische Ergebniswahl, fehlendes und späteres Ergebnis, getrennte Platzierungen, mehrfaches Ereignis, ungleiche Erfahrung, Lootgoblin, Fehler, parallele Aktionen und fehlende Module.
- [ ] 6.3 In `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` die Szenarien aus `specs/quality-priced-material-catalog/spec.md` prüfen: alle MQ, Preise, wiederholter Import und getrennte Entnahme unterschiedlicher MQ; bestehende Markdown-Importfälle als Regression ausführen.
- [ ] 6.4 Die gezielten Node-Tests, `npm run lint`, `git diff --check` und `openspec validate adventure-lootbox-rewards --strict` ausführen und Ergebnisse in `openspec/changes/adventure-lootbox-rewards/runtime-verification.md` dokumentieren.
