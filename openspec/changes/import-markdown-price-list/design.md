## Context

Die Preisliste enthält viele Markdown-Tabellen mit unterschiedlichen Spalten, Überschriften, Prosa und HTML-Kommentaren. Sie enthält neben Ausrüstung auch Tiere, Dienstleistungen und Löhne sowie Preisspannen und mengenbezogene Angaben. Nicht jede Zeile ist ein kaufbares Inventar-Item. Ilaris-Items besitzen `system.preis`; zusätzliche Daten gehören in `flags.ilaris-alternative-actor-sheet`.

## Goals / Non-Goals

Direkter, überprüfbarer einmaliger Dateiimport in ein Weltkompendium und optionale Zusatzangaben an Ilaris-Items. Keine Auswertung des HTML-Kommentartexts als Anweisung, keine neuen Ilaris-Itemtypen, keine ODS-Verarbeitung, Händler-, Geld- oder Herstellungslogik, keine automatische Aktualisierung von Charakterinventaren.

## Decisions

### Lesen und Zuordnen

Lokale Datei im GM-Dialog auswählen; nur Inhalt lesen, niemals die Quelldatei verändern. Ein reiner Parser verarbeitet Überschriftenhierarchie, Tabellenköpfe und Zeilen einschließlich mehrspaltiger Tabellen, ignoriert Kommentare und dokumentiert Zeilennummern. Er klassifiziert nur ausdrücklich unterstützte Tabellenformate. Andere Tabellen erscheinen als nicht unterstützt; keine erfundenen Items. Überschrift wird als Kategorie vorgeschlagen; GM wählt Tabellen und weist einen passenden Ilaris-Itemtyp ausdrücklich zu. Löhne, Dienstleistungen und Tiere sind nicht automatisch als Gegenstände vorausgewählt. Waffen und Rüstungen ohne ausreichende Ilaris-Regeldaten nicht als funktionsfähige Waffen/Rüstungen vortäuschen: Zeilen zur manuellen Bearbeitung markieren oder als ausdrücklich gewählten allgemeinen Gegenstand importieren.

### Preise und Metadaten

Nur eindeutige feste S-Werte ohne Mengen-/Qualifikationszusatz in `system.preis`; Dezimalkomma korrekt umwandeln, Null von unbekannt unterscheiden. Original-Preistext, Mengen- und Einheitenspalten sowie relevante Notizen strukturiert als Modul-Flags erhalten. Bei Bereich, Mindest-/Höchstpreis oder Text `system.preis` nicht als gültigen Preis behaupten; Ilaris-Standardwert 0 wird durch Flag `priceStatus: 'unspecified'` von echtem Nullpreis unterschieden. Keine Zufallswerte. Keine Qualität oder Materialart aus Namen raten; MQ1 nur als ausdrückliche, in der Vorschau sichtbare GM-Zuweisung aus der Materialtabellen-Notiz, nicht pauschal. Fehlende GQ/MQ/K bleiben unbekannt statt automatisch 0.

Flags enthalten Kategorie, optionale Materialart, MQ, GQ und optional K für Waffen. Eingaben: MQ/GQ ganzzahlig 0–5, K endliche Zahl; fehlende Werte bleiben leer. Änderungen nur mit Bearbeitungsrecht; Flags über `Document.getFlag/setFlag` und reguläre Dokumentupdates speichern. Bestehende Itemtypen und Daten unverändert lassen; beim Kopieren prüfen, dass Flags erhalten bleiben.

### Import und Schutz

Vorschau mit Zeilen, Herkunft, Zuordnung, Preisstatus, Warnungen und Auswahl vor jedem Schreibvorgang. Ziel ist ein neues oder explizit ausgewähltes, entsperrtes Welt-Item-Kompendium; GM-Recht vor Vorschau und erneut vor dem Schreiben prüfen. Standardmäßig keine Löschung und keine Überschreibung; vorhandene Namens-/Typ-Dubletten anzeigen und standardmäßig überspringen, explizite Entscheidung für weitere Kopien ermöglichen. Umbenennung gilt als neuer Eintrag. Keine Stabilitäts-ID oder Synchronisation versprechen. Erfolgreich angelegte Dokumente und Teilausfälle einzeln melden; bei Fehler kein blindes Wiederholen. Bestätigungsdialog vor dem Import.

### Waffenabgleich

Tabellen `Nahkampfwaffen` und `Fernkampfwaffen` sowie ausdrücklich als Waffen gekennzeichnete Kategorien werden nicht als allgemeine Gegenstände erzeugt. Rüstungskategorien sind von beiden Aktionen ausgeschlossen. Eine gesonderte GM-Vorschau liest `Ilaris.waffenPacks`, durchsucht alle dort konfigurierten, verfügbaren Item-Packs nach exaktem Namen und passendem Typ und zeigt Kompendium, bisherigen und neuen Preis sowie K-Wert. Nur genau ein Treffer in entsperrtem Weltkompendium kann ausgewählt werden; fehlende, mehrdeutige, nicht verfügbare, systemeigene oder gesperrte Ziele bleiben unberührt und werden gemeldet. Wenn ein konfiguriertes Pack nicht gelesen werden kann, ist Eindeutigkeit nicht nachweisbar: keine Waffe aktualisieren, bis die Quelle verfügbar ist. K-Spalte optional `K` oder `K-Wert`, Dezimalkomma zulässig. Fehlt der Wert oder der Preis, wird das jeweilige Feld nicht geändert. Ungültige Angaben werden als Warnung übersprungen; keine Werte raten. Vor der Bestätigung und unmittelbar vor jedem Update Auswahl, eindeutige Zuordnung, unveränderte alte Werte, GM-Recht und Paketsperre erneut prüfen. Update ausschließlich `system.preis` und `flags.ilaris-alternative-actor-sheet.crafting.kValue` über dokumentiertes [Document.update](https://foundryvtt.com/api/v14/modules/foundry.documents.html). Teilerfolg melden und nicht automatisch erneut ausführen. Charakterkopien bleiben unverändert.

### UI-Schichten

Eine globale Checkbox markiert beziehungsweise demarkiert alle sichtbaren importierbaren Gegenstandszeilen. Tabellen- und Einzelcheckboxen halten ihren Zustand gegenseitig synchron; unvollständige Auswahlen erscheinen als Zwischenzustand. Waffenabgleich erhält eine separate Checkbox für alle eindeutig abgleichbaren Treffer. Beide Aktionen behalten Vorschau, Berechtigungsprüfung, Dublettenschutz und Bestätigung.

AppV2-Logik in `scripts/apps/price-list-import.js`, Datenaufbereitung und Flags in `scripts/components/`, Markup in `templates/`, Darstellung über bestehende Farbvariablen in `styles/price-list-import.css`. Item-Metadaten mittels dokumentierter Item-Sheet-Hooks/Erweiterung integrieren; keine Systemdateien überschreiben. API-Kompatibilität vor Apply anhand Foundry-V14-Dokumentation und Ilaris-Sheet testen.

Foundry V14 dokumentiert [renderApplicationV2](https://foundryvtt.com/api/v14/functions/hookEvents.renderApplicationV2.html) für das bearbeitbare HTMLElement; der Hook ist nicht asynchron abgewartet. Ilaris `scripts/items/sheets/item.js` erbt von `ItemSheetV2`. Weltpakete lassen sich über [CompendiumCollection.createCompendium](https://foundryvtt.com/api/v14/classes/foundry.documents.collections.CompendiumCollection.html) erstellen und mit [Item.createDocuments und pack](https://foundryvtt.com/api/v14/modules/foundry.documents.html) befüllen; das entspricht dem Ilaris-Importer `scripts/importer/xml_rule_importer/utils/compendium-creator.js`. Die Datei-Auswahl nutzt das normale browserseitige File-Input einer [ApplicationV2](https://foundryvtt.com/api/v14/modules/foundry.applications.html); [Document-Flags](https://foundryvtt.com/api/v14/classes/foundry.ClientDocument.html) speichern die Metadaten.

## Risks / Trade-offs

- [Unterschiedliche Tabellen] → Unsupported explizit melden; kein stilles Weglassen oder Raten.
- [Bestehende Einträge] → Keine automatische Löschung, Überschreibung oder Änderung von Actors.
- [Foundry-/Ilaris-Sheets] → Hook-Lebenszyklus und Flags im realen V14-Lauf prüfen.

## Testing Strategy

Reine Node-Tests mit kleinen synthetischen Beispielen der Tabellenformen; keine gesamte private Preisliste ins Repository kopieren. Tests für mehrspaltige Zeilen, Kommentare, Sonderzeichen, Mengen und Preise, Validierung und Dubletten. Live-Test in dedizierter Welt mit GM und Spieler: Hochladen, Vorschau, Import, Item-Bogen, Kopie auf Actor, Rechte und wiederholter Import; bestehende Inventar- und Waffenfunktionen gegenprüfen.

## Migration Plan

Keine Datenmigration. Vorhandene Items bleiben unverändert, Flags werden nur bei explizitem Import oder Editieren gesetzt.

## Open Questions

Keine für den sicheren Grundumfang: Tabellen-/Typzuordnung trifft die Spielleitung in der Vorschau.
