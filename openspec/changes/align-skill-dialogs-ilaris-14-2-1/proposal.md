## Why

Ilaris 14.2.1 ist installiert. Das Alternative Actor Sheet führt profane und freie Fertigkeitsproben aus seinem Fertigkeiten-Tab über einen eigenen Dialog aus, der noch `core.rollMode` liest und die inzwischen um Talentbesitz, Situationen und aktive Effekte erweiterte Systemlogik umgeht.

## What Changes

- Profane und freie Fertigkeiten aus dem Fertigkeiten-Tab nutzen die Ilaris-Vorschau, den Systemwurf samt Schips, die System-Hooks und Foundrys Chat-Sichtbarkeit.
- Zugeordnete Talente aus den konfigurierten Kompendien sind auswählbar. Erworbene Talente verwenden PW(T), nicht erworbene den PW und bleiben für passende Effekte relevant.
- Die Modulerweiterung behält Material sammeln, Gegenstand herstellen und einkaufen, die jeweilige Schwierigkeit und den benutzten Gegenstand im selben Dialog.
- Der kombinierte Dialog übernimmt die IAAS-Fenstergestaltung in Hell und Dunkel. Das zusätzliche Aktions-Dropdown steht neben den nativen Probeneinstellungen.
- **BREAKING** Die neue Integration setzt Ilaris 14.2.1 als Mindestversion der Systemabhängigkeit voraus. Direkte Attributsproben, Kreaturenproben, übernatürliche Proben und Widerstandsproben folgen weiterhin ihren nativen Routen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `fertigkeit-dialog` übernimmt die Systemregeln und den Würfel-Lebenszyklus für die moduleigenen Einstiege und ergänzt sie um den bestehenden Aktionskontext.

## Impact

- `styles/module.css` stellt das gemeinsame Hell-/Dunkel-Farbschema bereit.

- Betroffen sind `scripts/sheets/alternative-actor-sheet.js`, `templates/sheets/character/tabs/skills-tab.hbs`, `scripts/apps/fertigkeit-dialog.js`, `templates/apps/fertigkeit-dialog.hbs`, `styles/fertigkeit-dialog.css`, `module.js` und `module.json`.
- Die Feature-Integration verwendet `Ilaris.preSkillDialog` und `Ilaris.postSkillRoll`. Der bestehende Modul-Hook `ilaris-alternative-actor-sheet.fertigkeitDialogRolled` behält seinen Payload. Details zum Zeitpunkt stehen im Design.
- Der offene Change `fix-v14-roll-modes` bleibt nachvollziehbar. Seine offene Chat-Prüfung wird mit der neuen Integration abgedeckt. Die Umsetzung muss die Deltas vor dem Archivieren aufeinander abstimmen.
- Die Release-Recherche steht im Design. Allgemeine Anpassungen für Kampf, Zauber, Gunst und den Effektreiter sind eigene Folgearbeiten.

## Testing Impact

- Der vorhandene Node-Test für Modusnormalisierung wird auf seine verbleibenden Aufrufer geprüft. Neue isolierte Tests decken die Aktionsschwierigkeit und die Freigabe von Inventarfolgen ab.
- System-E2E-Fälle `e2e-006` und `e2e-019` dienen als Vergleich. Der Modultest läuft in einer V14-Testwelt mit Ilaris 14.2.1, GM plus Spieler, einem Helden mit Talenten und Schips, Talent-Kompendium, aktivem Effekt und Testinventar.
