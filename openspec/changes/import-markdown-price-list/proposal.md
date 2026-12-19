## Why

Die Gruppe pflegt ihre Preisliste als Markdown und möchte daraus in neuen Foundry-Welten Gegenstände anlegen. Zusätzliche Angaben zu Kategorie und Qualität sollen am bestehenden Ilaris-Item verfügbar sein, ohne das System zu verändern.

## What Changes

- GM-Importdialog für eine ausgewählte Markdown-Datei mit Vorschau und Auswahl der zu importierenden Tabellen/Kategorien; die Liste wird weder nach ODS umgewandelt noch verändert.
- Gegenstände als bestehende Ilaris-Items in ein vom Nutzer ausgewähltes oder neu erstelltes Welt-Item-Kompendium importieren. Komplexe oder nicht gegenständliche Tabellen nicht erraten.
- Kategorie, Materialart, Materialqualität und Gegenstandsqualität als Modul-Flags speichern und am Item sichtbar und berechtigt editierbar machen. K-Wert nur als optionales Datenfeld für Waffen vorbereiten, ohne Berechnung.
- Einfache numerische Silbertalerpreise im Ilaris-Preisfeld ablegen; Preisspannen, Mengen und Zusätze verlustfrei erhalten, ohne Werte zu erfinden.
- Keine automatische Synchronisierung bestehender Charaktergegenstände, keine Kauf-, Geld- oder Crafting-Automatik und keine automatische Löschung bei erneutem Import.
- Waffenzeilen nicht als allgemeine Gegenstände anlegen, sondern Preis und optionalen K-Wert nach Vorschau in bestehenden, in Ilaris konfigurierten Waffenkompendien aktualisieren. Rüstungszeilen vorerst vollständig ausschließen.
- Gesamtauswahl für alle importierbaren Gegenstände und separat alle eindeutig abgleichbaren Waffen; die jeweilige Bestätigung und bestehenden Schutzprüfungen bleiben erhalten.

## Capabilities

### New Capabilities

- `markdown-price-list-import`: sichere Vorschau und Import tabellarischer Preislisten.
- `crafting-item-metadata`: modulbezogene Angaben für bestehende Ilaris-Gegenstände.

### Modified Capabilities

Keine.

## Impact

- Modulweit: `module.js` registriert den GM-Einstieg und notwendige Item-Sheet-Hooks.
- Feature: `scripts/apps/price-list-import.js`, `scripts/components/price-list-parser.js`, `scripts/components/crafting-item-metadata.js`.
- UI: `templates/apps/price-list-import.hbs`, `templates/components/crafting-item-metadata.hbs`, `styles/price-list-import.css`, Einbindung über `module.json`.
- Foundry-APIs für File-Auswahl, AppV2, Item-Erstellung und Weltkompendien; keine Änderungen im Ilaris-System.

## Testing Impact

Node-Tests für reale Tabellenvarianten, Preise, Auswahl, Metadaten und Importfehler. Foundry V14: dedizierte Testwelt mit GM und Spieler; Vorschau, Berechtigungen, Import in neues Weltkompendium, Item-Bogen und Erhalt von Flags beim Kopieren prüfen. Bestehende Waffen-, Inventar- und Fernkampfoption-Tests als Regression ausführen.
