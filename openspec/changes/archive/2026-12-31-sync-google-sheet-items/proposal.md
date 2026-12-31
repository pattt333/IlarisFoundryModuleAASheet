## Why

Das Google Sheet ist die führende Quelle für Tränke und Gegenstände; der bestehende Markdown-Import kann Änderungen daraus nicht synchronisieren.

## What Changes

- Ein GM liest beide konfigurierten Tabellenblätter per Sync-Button und sieht neue, geänderte sowie nicht mehr vorhandene Gegenstände vor dem Anwenden.
- Importierte Items erhalten eine IAAS-Flag mit Sheet- und Tabellenblatt-Herkunft sowie Identität. Nur solche Items sind für den betreffenden Sheet-Abgleich zuständig.
- Änderungen werden ausgewählt und bestätigt; fehlende Gegenstände sind nicht vorausgewählt und werden nur nach expliziter Auswahl gelöscht. Ein umbenannter Name gilt als neuer Eintrag, der alte erscheint als Löschkandidat.
- Daten werden nur in einem ausgewählten entsperrten Welt-Item-Kompendium geändert; unbekannte oder unmarkierte Einträge, Charakterkopien und andere Felder bleiben unangetastet. Fehlerhafte oder unvollständige Quellen verhindern Löschungen.
- Die Daten werden lesend über Google Sheets abgerufen; der bestehende Markdown- und Waffenabgleich bleibt unverändert verfügbar.

## Capabilities

### New Capabilities

- `google-sheet-item-sync`: Bestätigter Abgleich von Sheet-Gegenständen mit Herkunftsflag und optionaler Löschung.

### Modified Capabilities

Keine.

## Impact

Modulweiter GM-Einstieg in `module.js` (bestehender init-Hook), App in `scripts/apps/google-sheet-sync.js`, Logik in `scripts/components/google-sheet-sync.js`, Template `templates/apps/google-sheet-sync.hbs` und Modul-Farbschema in `styles/module.css`; Foundry-V14-Dokumentmethoden und Compendium-API. Keine Systemdateien, Weltdaten oder Google-Daten ohne GM-Bestätigung ändern.

## Testing Impact

Node-Tests für CSV, unvollständige Daten, Herkunftsflag, Duplikate, Erstellung, Aktualisierung, Löschschutz, veraltete Vorschau und Rechte. Foundry-V14-Live-Test mit GM, Spieler, isoliertem entsperrtem Weltkompendium und beiden realen oder geeigneten Test-Tabellen; Markdown-Import als Regression. Keine Änderung realer Weltdaten beim Test.
