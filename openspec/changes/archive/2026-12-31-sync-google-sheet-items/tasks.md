## 1. Unit Tests

- [x] 1.1 In `scripts/components/_spec_/google-sheet-sync.spec.js` CSV-Parsing, Validierung, Mapping, Herkunft, Duplikate, Vorschau, Fremditems und fehlende Quellen testen.
- [x] 1.2 In `scripts/components/_spec_/google-sheet-sync.spec.js` selektive Löschung, unveränderte Felder, Berechtigung und veraltete Quellen/Dokumente testen.

## 2. Implementierung

- [x] 2.1 In `scripts/components/google-sheet-sync.js` CSV-Abruf, Mapping, sicheren Vergleich und bestätigte Dokumentoperationen implementieren.
- [x] 2.2 In `scripts/apps/google-sheet-sync.js` GM-Anwendung mit Auswahl und Bestätigung implementieren.
- [x] 2.3 In `templates/apps/google-sheet-sync.hbs` Quellen, Ziel, Vorschau und Löschoptionen darstellen.
- [x] 2.4 In `styles/module.css` das bestehende Farb- und Oberflächenschema für die App ergänzen.
- [x] 2.5 In `module.js` GM-Menü und Sheet-Konfiguration registrieren.

## 3. E2E Tests und Validierung

- [x] 3.1 In `openspec/changes/sync-google-sheet-items/runtime-verification.md` Foundry-V14-Test mit GM, Spieler und isoliertem Weltkompendium dokumentieren: Abruf, Vorschau, Erstellen, Ändern, selektives Löschen, Offline/Fehler und unveränderte Fremditems.
- [ ] 3.2 Node-Tests in `scripts/components/_spec_/google-sheet-sync.spec.js`, bestehende Preisimport-Tests, `npm run lint`, `git diff --check` und `openspec validate sync-google-sheet-items --strict` ausführen und Ergebnisse in `openspec/changes/sync-google-sheet-items/runtime-verification.md` dokumentieren.
