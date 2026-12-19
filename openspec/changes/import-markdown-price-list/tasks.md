## 1. Grundlagen

- [x] 1.1 Foundry-V14-Dokumentation für Datei-Upload, AppV2, Item-Sheet-Hooks, Flag- und Weltkompendium-APIs sowie die Ilaris-Item-Schemas prüfen; Ergebnisse in `openspec/changes/import-markdown-price-list/design.md` festhalten.

## 2. Unit Tests

- [x] 2.1 In `scripts/components/_spec_/price-list-parser.spec.js` synthetische Beispiele für Überschriften, Kommentare, unterschiedliche Tabellenspalten, Mengen, Preisspannen und nicht unterstützte Tabellen erstellen.
- [x] 2.2 In `scripts/components/_spec_/crafting-item-metadata.spec.js` unbekannte Werte, Preisstatus, Validierung, Rechte und Kopieren der Flags testen.
- [x] 2.3 In `scripts/components/_spec_/price-list-import.spec.js` Vorauswahl, Dubletten, Typzuordnung, GM-Prüfung und Teilfehler testen.

## 3. Daten und Import

- [x] 3.1 `scripts/components/price-list-parser.js` für Quelltext, Kategorien, Tabellen, Preise und Warnungen implementieren.
- [x] 3.2 `scripts/components/crafting-item-metadata.js` für optionale validierte Modul-Flags und Preisstatus implementieren.
- [x] 3.3 `scripts/apps/price-list-import.js` für Datei-Auswahl, Vorschau, Bestätigung und geschützte Erstellung in Weltkompendien implementieren.
- [x] 3.5 `scripts/components/price-list-import.js` für Zielprüfung, Dubletten und Ergebnisbehandlung implementieren.
- [x] 3.4 `module.js` um GM-Einstieg und dokumentierte Item-Sheet-Integration ergänzen, ohne System-Sheets zu überschreiben.

## 4. Oberfläche

- [x] 4.1 `templates/apps/price-list-import.hbs` für Tabellen-/Zeilenauswahl, Typzuordnung, Warnungen und Importzusammenfassung erstellen.
- [x] 4.2 `templates/components/crafting-item-metadata.hbs` für Anzeige und berechtigte Bearbeitung der optionalen Felder erstellen.
- [x] 4.3 `styles/price-list-import.css` mit bestehenden Modul-Farbvariablen erstellen und in `module.json` registrieren.

## 5. E2E Tests und Validierung

- [x] 5.1 In `openspec/changes/import-markdown-price-list/runtime-verification.md` den Foundry-V14-Test mit GM und Spieler, Datei-Vorschau, neuem Weltkompendium, Reimport, Item-Bogen und Actor-Kopie dokumentieren.
- [x] 5.2 Node-Tests in `scripts/components/_spec_/price-list-parser.spec.js`, `scripts/components/_spec_/crafting-item-metadata.spec.js` und `scripts/components/_spec_/price-list-import.spec.js` sowie bestehende Waffen-/Inventartests, `npm run lint`, `git diff --check` und OpenSpec-Validierung ausführen und in `openspec/changes/import-markdown-price-list/runtime-verification.md` dokumentieren.

## 6. Waffenpreise und K-Werte

- [x] 6.1 In `scripts/components/_spec_/weapon-price-sync.spec.js` Tests für Quellen, Eindeutigkeit, Sperren, K-Wert, Fehler und unveränderte Fremdfelder schreiben.
- [x] 6.2 In `scripts/components/price-list-parser.js` Waffen-/Rüstungstabellen klassifizieren und optionale K-Spalten validieren; `scripts/components/_spec_/price-list-parser.spec.js` erweitern.
- [x] 6.3 In `scripts/components/weapon-price-sync.js` eine sichere Vorschau und selektive Aktualisierung der konfigurierten Waffenkompendien implementieren.
- [x] 6.4 In `scripts/apps/price-list-import.js` und `templates/apps/price-list-import.hbs` den getrennten bestätigten Waffenabgleich mit alten/neuen Werten und Ausschluss von Waffen/Rüstungen aus dem Gegenstandsimport integrieren.
- [x] 6.5 In `openspec/changes/import-markdown-price-list/runtime-verification.md` Tests, Lint und Foundry-Live-Prüfung mit eigenem Testkompendium dokumentieren.

## 7. Gesamtauswahl

- [x] 7.1 In `scripts/components/_spec_/price-list-selection.spec.js` Auswahl, Abwahl, Teilzustand und getrennte Auswahl von Gegenständen und Waffen testen.
- [x] 7.2 In `scripts/components/price-list-selection.js` und `scripts/apps/price-list-import.js` synchronisierte Gesamtauswahl implementieren.
- [x] 7.3 In `templates/apps/price-list-import.hbs` die Gesamtauswahl für Gegenstände und geeignete Waffen anbieten.
- [x] 7.4 Tests, Lint und Foundry-V14-Live-Test ausführen und in `openspec/changes/import-markdown-price-list/runtime-verification.md` dokumentieren.
