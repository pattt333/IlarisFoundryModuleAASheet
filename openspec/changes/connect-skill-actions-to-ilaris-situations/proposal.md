## Why

Ilaris kann frei konfigurierte Situationen im nativen Fertigkeitsdialog anbieten. Das bisherige IAAS-Dropdown „Aktion“ dupliziert diese Auswahl, trägt aber weiterhin eigene Regeln für Schwierigkeit und Materialgewinn.

## What Changes

- Die Spielleitung definiert Aktionssituationen in den Ilaris-Welteinstellungen und ordnet ihre stabilen Situationsschlüssel den IAAS-Aktionsregeln zu.
- Der alternative Fertigkeitsdialog verwendet die native Situationsauswahl. „Material sammeln“ behält die feste Schwierigkeit 16 und die optionale Übernahme eines gefundenen Gegenstands nach einem Erfolg ohne Patzer.
- „Gegenstand herstellen“ und optional „Gegenstand einkaufen“ behalten die editierbare Schwierigkeit mit Vorgabe 16. Einkauf bleibt als vorhandene Funktion konfigurierbar.
- „Benutzter Gegenstand“ bleibt unabhängig von der Situation sichtbar. IAAS verbraucht eine Einheit nach einem geposteten Wurf, auch bei Misserfolg.
- Hell-/Dunkelgestaltung, native Vorschau und Ilaris-Würfelregeln bleiben Teil des kombinierten Dialogs.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `fertigkeit-dialog` verbindet die native Situationsauswahl mit IAAS-Schwierigkeit und Inventarfolgen.

## Impact

- Baut auf `align-skill-dialogs-ilaris-14-2-1` auf. Deltas und offene Laufzeitprüfungen in dieser Reihenfolge abgleichen.
- Betroffen sind `module.js`, `scripts/apps/fertigkeit-dialog.js`, `scripts/apps/fertigkeit-dialog-logic.js`, `templates/apps/fertigkeit-dialog.hbs` und bei Bedarf `styles/fertigkeit-dialog.css`.
- `scripts/apps/skill-action-settings.js` und `templates/apps/skill-action-settings.hbs` stellen das GM-Zuordnungsmenü bereit.
- Modul-Welteinstellung für Zuordnungen über `game.settings`. Bestehende Anbindung an `renderFertigkeitDialog`, `Ilaris.preSkillRoll` und `Ilaris.postSkillRoll` bleibt instanzbezogen. Der Modul-Hook `ilaris-alternative-actor-sheet.fertigkeitDialogRolled` behält seine bestehenden Felder.
- Der getestete Zielstand ist der lokale Ilaris-Stand mit konfigurierbaren Situationen ab Systemcommit `ec13bf1f`. Das Manifest bezeichnet diesen Stand weiterhin als 14.2.1. Die Umsetzung prüft die tatsächliche Funktion und die passende veröffentlicht verfügbare Mindestversion.

## Testing Impact

- Die vorhandenen Node-Tests werden um Schlüsselauflösung, fehlende oder doppelte Zuordnungen, Sichtbarkeitswechsel und die Auswahl bei Konflikten ergänzt.
- In einer Foundry-V14-Testwelt mit GM und Spieler native Situationen, alternativen und Standardbogen, einen Helden mit Inventargegenstand sowie Material in der Welt und einem Weltkompendium prüfen. Die bestehenden Tests aus dem Vorgänger-Change um Situationswechsel und den Fall ohne anwendbare Effektbedingung ergänzen.
