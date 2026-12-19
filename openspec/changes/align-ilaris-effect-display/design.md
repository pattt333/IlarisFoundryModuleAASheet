## Context

Ilaris bereitet in `scripts/actors/sheets/effect-row-utils.js` die Zeilen aus `actor.appliedEffects` auf. Die Hilfen sortieren temporäre Effekte vor dauerhaften und verwenden Restdauer oder Ladungen für die Zuordnung. Der Heldenbogen stellt über `HeldenSheet._prepareContext` bereits `context.effects` bereit. Unser Heldenbogen ruft diese Methode auf, rendert seinen eigenen Part `effects` und liest dafür bisher die rohen Effekte. Der Kreaturenbogen verwendet dieselbe Karte im Part `kampf`.

## Goals / Non-Goals

- Ilaris-Informationen und Filter über das bestehende IAAS-Raster verfügbar machen. Die Kreaturenansicht erhält die sortierten Karten in kompakter Form.
- Der Change verbindet Darstellung und Filter mit sicheren Bedienpfaden. Das Zählen und Auffrischen gültiger IAAS-Stapel bleibt erhalten. Zeitfortschaltung und automatischer Ablauf werden separat behandelt.

## Decisions

### Eine Datenquelle für Dauerart und Sortierung

Im Heldenbogen die von Ilaris vorbereiteten Effektzeilen verwenden. Im Kreaturenbogen die exportierte Systemhilfe `prepareEffectRows` auf dieselbe Dokumentquelle anwenden. Ein Moduladapter in `scripts/components/effect-card-data.js` verbindet Zeile und Effektdokument über die ID innerhalb des jeweiligen Actors und ergänzt Icon, Beschreibung, IAAS-Stapel und die Daten für vorhandene Aktionen. Systemzeilen und Dokumente bleiben beim Aufbereiten unverändert. Restdauer, Quellen, Herkunft und Ladungen kommen aus der Systemzeile. Ein Unendlich-Symbol erscheint nur bei der Systemklassifizierung „Dauerhaft“. Ein aufgebrauchter, aber noch vorhandener Ladungswert von 0 bleibt als Systemangabe sichtbar.

### Filterzustand pro Heldenbogen

In `_preparePartContext` auch den Modul-Part `effects` mit der geerbten Effektaufbereitung verbinden. Wo die geprüfte Ilaris-Version die Filteraktionen und Listener bereits bereitstellt, dieselben `data-action`- und `data-effects-filter`-Attribute verwenden. Bei einer Instanz bleiben Filter beim erneuten Render erhalten und werden beim Schließen zurückgesetzt. Zähler beziehen sich auf alle Karten, die sichtbare Anzahl auf das Filterergebnis. Suche testet Name und Herkunft. Leerer Bestand und leerer Filtertreffer bekommen unterschiedliche Meldungen. Im Kreaturenbogen entfällt der zusätzliche Filterzustand.

### Karten und native Aktionen

Handlebars rendert Filterleiste, Raster und die gemeinsame Karte. Die Karte trennt Stapelanzahl, Ladungen und Laufzeit sichtbar. Regelhinweise und zusätzliche Quellen können kompakt im Tooltip stehen, mit zugänglicher Beschriftung. Die CSS-Schicht nutzt das IAAS-Farbschema und lässt Karten bei knapper Breite mit den Zusatzzeilen wachsen. „Neuer Effekt“ im Heldenbogen verwendet die geerbte `itemCreate`-Aktion mit `data-itemclass="effect"`. `escapeEffect` erscheint bei `opposedEscape` und verwendet die bestehende Ilaris-Aktion mit Effekt-ID. Kartenschaltflächen verwenden die im folgenden Abschnitt beschriebenen Schutzregeln.

### Schutz von Vorteilen und Abgrenzung der IAAS-Stapel

Die Kartenprojektion erkennt Vorteile anhand von `effect.parent.type === 'vorteil'` oder `flags.ilaris.sourceType === 'vorteil'`. Sie ergänzt die Herkunft vor Filtern, Suche und Zählung, damit die Filterleiste dieselben Werte wie die Karten verwendet. Vorteilseffekte erhalten einen Schutzhinweis. Alle Item-Effekte bleiben vom direkten Löschen und Stapeln im Raster ausgeschlossen. Andere Systemaktionen wie eine zulässige Befreiungsprobe behalten ihren nativen Pfad. Die Modulhandler prüfen Schutz und aktuelle Besitz-/Bearbeitungsrechte am tatsächlichen Dokument. Für erlaubte Bearbeitungs- und Löschaktionen delegieren sie an Ilaris und erhalten dessen Sonderbehandlung für Zustandsquellen und Beschwörungen.

Eine gemeinsame Prüfung für Karten, manuelle Stapelaktionen und automatische Zusammenführung akzeptiert nur aktoreigene IAAS-Stapel mit gültigen klassischen `changes`. Neue IAAS-Stapel erhalten eine Modulkennung unter `flags.ilaris-alternative-actor-sheet`. Bestehende Stapel ohne Kennung bleiben nur bei bestätigter IAAS-Herkunft oder einer vor Apply belegten Liste konkreter Legacy-Vorlagen kompatibel. Ein Legacy-Treffer braucht neben dem Namen eine passende Änderungsstruktur und darf keine Merkmale eines Systemeffekts tragen. Unklare Bestandsfälle werden nicht automatisch als Stapel markiert.

Für `+/−` müssen ein oder mehrere gleichartige Änderungszeilen mit passendem Schlüssel und Modus vorhanden sein. System- und Item-Effekte, insbesondere Effekte mit Kontextmodifikatoren, Ladungen, Zustandsquellen oder besonderen Beendigungsregeln, bleiben ausgeschlossen. Bei Drop müssen Quelle und Ziel dieselbe IAAS-Stapeldefinition und kompatible Änderungen haben. Namensgleiche fremde Effekte bleiben unverändert. Die Mutation prüft unmittelbar vor dem Schreiben erneut. Das Limit von fünf, Auffrischen und Löschen beim letzten Stapel gelten weiter für gültige IAAS-Stapel.


## Risks / Trade-offs

- Die Ilaris-Implementierung mit Effektzeilen und Filtern ist im lokalen 14.2.1-Stand und im Commit `6eb09a8e` vorhanden.
- Der Git-Stand `a9a902b` belegt historische IAAS-Vorlagen wie „Blutung Stack“ und „Brennen Stack“ mit `flags.nenneke.stack` und Herkunft aus `Compendium.ilaris-alternative-actor-sheet.effect-library`. Der Legacy-Pfad verlangt beide Merkmale sowie kompatible Änderungszeilen. Neue Kopien aus diesem Pfad erhalten die Modulkennung. Ältere Kopien ohne belegbare Herkunft bleiben sichtbar und erhalten keine Stapelaktionen. Die historische Effektbibliothek ist im aktuellen Manifest nicht registriert. Ihre Wiederherstellung ist separat zu klären.
- Effekt-IDs sind pro Dokument-Elternteil eindeutig. Bei mehrdeutiger ID zeigt das Modul die Zeilen an und sperrt ID-basierte Aktionen. Systemzeilen werden bevorzugt über die Referenz auf ihre Systemdaten zugeordnet.

- Die Systemhelfer und die geerbte Part-Aufbereitung sind versionsgebunden. Vor Apply ihre Verfügbarkeit gegen den deklarierten Ilaris-Mindeststand prüfen. Bei einer Lücke die Kompatibilitätsentscheidung festhalten, bevor die Integration geändert wird.
- Beim Rendern einzelner Parts dürfen Filterlistener nicht doppelt gebunden werden. Erneuten Render, Eingabefokus und getrennte Filterzustände zweier Heldenfenster prüfen.
- „Temporär“ schließt Ladungseffekte ein. Die Anzeige wirkt weder auf `advanceEffectTime` noch auf den System-Ablauf von Beschwörungen oder Zauberkugeln.

## Testing Strategy

Node-Tests im bestehenden `node:test`-Stil prüfen die Zuordnung zum Effektdokument, stabile Systemreihenfolge und getrennte Darstellung von Stapeln und Ladungen. In Foundry V14 beide Bögen mit den im Proposal genannten Testdaten öffnen. Filterfälle anhand von `e2e-055` vergleichen. Nachbrennen, Befreiungsprobe, Erstellen, Stapelaktionen, Zeitknopf und Layout in Hell und Dunkel als Regression prüfen.

## Migration Plan

Die neue Anzeige benötigt keine Datenmigration. Vorhandene Effekte liefern ihre Anzeigeinformationen beim Öffnen des Bogens. Ein Rückbau auf die vorherige Modulversion stellt die bisherige Darstellung wieder her.
