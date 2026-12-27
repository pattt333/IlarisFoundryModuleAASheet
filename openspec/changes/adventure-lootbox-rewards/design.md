## Context

Ilaris-Vorteile sind Actor-Items vom Typ `vorteil`. IAAS unterstützt optionale Material- und MQ-Flags; der bisherige Markdown-Import setzt diese beim Anlegen noch nicht. Die externe Preisliste enthält zehn Materialpakete und MQ1-Grundpreise. Item Piles 3.3.4 kann Tabellen auswerten und Kisten befüllen; automatisches Würfeln beim Platzieren ist nicht nachgewiesen. Das bestehende unversionierte Händler-Proposal ist unabhängig und keine Voraussetzung.

## Goals / Non-Goals

**Goals:** Eine Gruppen-Auswertung, sechs Erfahrungsstufen, konfigurierbare Qualitäts- und Mengenziehungen, eine wiederverwendbare Item-Piles-Box und separate importierbare Materialien MQ0–MQ5.

**Non-Goals:** KI, Bewertung des Spielspaßes, geheime Bewertung der Spielleitung, Änderung des Ilaris-Systems oder Item-Piles-Codes, automatische Preislisten-Updates ohne Zustimmung und pauschale Änderungen vorhandener Kompendien.

## Decisions

### Fragebogen, Ergebnis und Datenschutz

Die GM-gesteuerte Abenteuer-Auswertung stellt genau zwei Pflichtfragen mit je einer Auswahl: Welt-Impact (Gar nicht, Kaum, Etwas, Deutlich, Sehr stark) und Zufriedenheit mit dem Auftreten der eigenen Figur (Gar nicht, Eher wenig, Mittel, Ziemlich, Sehr). Als vorläufiges Modell werden Antwortwerte 0–4 verwendet und Welt-Impact gegenüber Figur-Zufriedenheit 2:1 gewichtet. Die Grenzwerte und Zahl der Belohnungsstufen sind noch nicht beschlossen und vor Implementierung zu bestätigen, nicht als Fakten ausgeben.

Ein GM startet und schließt eine konkrete Auswertung; die berechtigten Teilnehmenden, Mindestteilnahme, Frist und Umgang mit fehlenden Antworten werden vor Apply geklärt. Ein Abschluss erzeugt ein stabiles, benanntes Gruppenergebnis. Jede neu platzierte Lootbox übernimmt automatisch das zum Platzierungszeitpunkt zuletzt abgeschlossene Ergebnis; eine laufende Umfrage ersetzt dieses erst nach Abschluss. Die gewählte Ergebnisreferenz und Belohnungsstufe werden an der Box festgehalten und ändern sich bei später abgeschlossenen Auswertungen nicht. Mehrere Platzierungen können dasselbe Gruppenergebnis verwenden, würfeln ihren Inhalt aber unabhängig. Fehlt ein abgeschlossenes Ergebnis, bleibt die Box unbefüllt und der GM wird verständlich informiert; kein stiller Standardwert und keine alte Annahme. Der Umgang mit versehentlich veralteten Ergebnissen ist vor Apply gemeinsam festzulegen.

Anonymität bedeutet: keine individuelle Antwort oder Antwort-Identität-Zuordnung für GM oder andere Clients in Oberflächen, Logs, Chat, dauerhaft gespeicherten Dokumenten oder vom Client lesbaren Daten. Ein Gruppenaggregat kann bei wenigen Teilnehmenden Rückschlüsse ermöglichen; dies vor Teilnahme anzeigen. Das Verfahren muss insbesondere gegen GM-lesbare Rohdaten und Netzwerknachrichten sowie Mehrfachabstimmungen geprüft werden. Keine Zusicherung kryptographischer Anonymität. Falls Foundry ohne zusätzliche vertrauenswürdige Komponente nicht gleichzeitig ausreichende Anonymität und Durchsetzung einer Stimme bietet, nicht heimlich eine schwächere Variante ausliefern: pausieren und Einschränkung sowie mögliche Abwägung mit der Gruppe klären. Spieler können nicht zur Beantwortung gezwungen werden.

### Gruppe und Vorteile

Ein World-Setting bezeichnet den auswählbaren Actor-Ordner; nur Actoren mit Typ `held` daraus werden geprüft, nicht pauschal alle Actoren oder GM-Ownership. Behandlung von Unterordnern wird ausdrücklich konfigurierbar oder vor Apply entschieden. Vorteilsnamen/UUID-Zuordnung sind anhand der echten Weltdaten zu verifizieren; die genannte Schreibweise nicht stillschweigend korrigieren. Kein Vorteil bedeutet Stufe 0. Bei mehreren Erfahrungs-Vorteilen eines Helden, abweichenden Stufen innerhalb der Gruppe oder leerem Ordner keine stillschweigende Entscheidung: der GM löst den Konflikt vor der Ziehung auf.

Lootgoblin wird über alle Gruppenhelden als boolescher Gruppen-Vorteil betrachtet, nicht pro Actor gestapelt. Vor Implementierung tatsächliche Regel bestätigen. Ziel ist eine zusätzliche unabhängige Box pro Belohnung, nicht pro Öffnung oder pro Vorteilsträger. Platzierungsort und automatische beziehungsweise manuelle zusätzliche Platzierung sind offen; keine ungewollte Vervielfachung beim Wiederholen.

### Ziehung und Item Piles

Eine eindeutig markierte Vorlage erzeugt pro Szenenplatzierung einen eigenen, nicht mit der Vorlage gemeinsam genutzten Kistenbestand. Der tatsächliche Item-Piles- und Foundry-V14-Erstellungshook, Actor-Link-Status, API-Verhalten und Ausführungsberechtigungen werden vor Implementierung anhand offizieller Dokumentation und Live-Test geprüft. `createToken` ist ein Kandidat, kein bereits garantierter Integrationspunkt. Normale Kisten bleiben unangetastet.

Foundry `RollTable`/Item-Piles-Tabellen werden als editierbare Fundlisten verwendet; eine lokale, konfigurierbare Regel berechnet die Qualitäts- und Mengenwahl aus Belohnungsstufe und Gruppen-Erfahrung. Keine implizite Annahme, dass Tabellengewichte von Item Piles dynamisch angepasst werden. Konkrete Wahrscheinlichkeiten, Anzahl der Ziehungen, Wiederholungen und fehlende Einträge sind vor Apply verbindlich zu beschließen. Konfigurationsprüfung verhindert negative Gewichte, leere Pools und ungültige Wahrscheinlichkeiten; seltene MQ4/MQ5 bleiben möglich entsprechend bestätigter Regeln.

Beim Befüllen werden ein persistenter Platzierungszustand und ein verifizierter GM-seitiger Koordinator verwendet. Doppelereignisse, konkurrierende Clients, Neustart und Fehler dürfen keine doppelte Befüllung oder stillen Ersatzwurf verursachen. Solange das Ergebnis unklar ist, erfolgt kein automatischer Retry; GM erhält nachvollziehbaren Wiederherstellungsweg. Item Piles übernimmt Kistenansicht und Entnahme; keine zusätzlichen Spielerberechtigungen erschleichen. Fehlendes/inaktives Item Piles oder ungültige Konfiguration führt zu verständlichem Stopp vor Befüllung.

### Materialkatalog und Import

Für jedes der zehn Materialpakete eigene, eindeutig benannte Listeneinträge MQ0–MQ5 erstellen. Ausgangspreis ist der jeweilige MQ1-Preis: MQ0 75 %, MQ1 100 %, MQ2 125 %, MQ3 150 %, MQ4 200 %, MQ5 250 %. Exakte Dezimalarithmetik verwenden: Holz 0,1 S bei MQ1 wird zu 0,075 S bei MQ0; Metall 0,9 S zu 0,675 S bei MQ0 beziehungsweise 2,25 S bei MQ5. Keine stillen Rundungen. MQ4/MQ5 als seltene Funde/Belohnungen behandeln; ihre Existenz im Katalog bedeutet nicht automatisch reguläre Händlerverfügbarkeit.

Die Preisliste benötigt explizite parsebare Materialart und MQ; nicht aus dem Namen raten. `scripts/components/price-list-parser.js` und `scripts/apps/price-list-import.js` übernehmen die Daten in das vorhandene `flags.ilaris-alternative-actor-sheet.crafting`-Schema. Gleiche Namen/Typen, bereits importierte alte MQ1-Einträge und deren eventuelle Umbenennung/Verwaisung vorab im Import anzeigen; kein bestehendes Welt-Item oder Pack ohne explizite GM-Bestätigung überschreiben oder löschen. Einmaliger, wiederholbarer Import muss Dubletten vermeiden. Die tatsächliche externe MD-Datei liegt außerhalb des Repositorys; Schreibfreigabe einholen, keine Kopie als stillschweigenden Ersatz ausgeben.

### UI-Schichten

`scripts/apps/adventure-survey-dialog.js` und ein eigener GM-Dialog strukturieren Formulardaten und Zugriffsprüfungen; `templates/apps/adventure-survey-dialog.hbs` und `templates/apps/lootbox-config.hbs` enthalten Markup, `styles/adventure-survey-dialog.css` nutzt bestehende Farbvariablen. Rechenlogik und Validierung liegen in `scripts/components/adventure-survey.js` beziehungsweise `scripts/components/lootbox-rewards.js`; `module.js` registriert Settings und verifizierte Hooks. Foundry-Dokumentzugriffe erfolgen über dokumentierte `Actor`, `Folder`, `RollTable` und `Document`-APIs; konkrete Version und Signaturen vor Implementierung prüfen.

## Risks / Trade-offs

- [Kleine Gruppen und GM-sichtbarer Verkehr] → Aggregat kann indirekt identifizieren; Verfahren und Grenzen vor Implementierung prüfen, bei unzureichender Anonymität pausieren.
- [Ungenaue Preise oder Qualitätsverlust] → Dezimalwerte ohne Rundung erhalten und Transfer/Stacking je MQ live testen.
- [Verknüpfte Actoren oder mehrfache Hooks] → separate Token-Bestände, einmaliger Koordinator und sichere Fehlerbehandlung testen.
- [Gewichtungen und Lootgoblin nicht abschließend entschieden] → ausdrücklich vor Implementierung bestätigen; keine erfundenen Balancingwerte.

## Testing Strategy

Reine `node:test`-Funktionen nach bestehenden `_spec_`-Mustern für Gewichtung, Zuordnung, ungültige Daten, deterministische Zufallsquellen und alle Qualitätsfaktoren. Import-Tests für MQ0, Nachkommastellen, Konflikte und Wiederholung. Live in Foundry V14 mit GM, zwei Spielern, aktivem Item Piles und isolierten Tests: tatsächliche Datenschutzgrenzen, Abgabe/Abschluss, Box-Erstellung, gleichzeitige Aktionen, Lootgoblin, unabhängige zweite Kiste, Item-Entnahme und getrennte MQ. Keine Annahme eines vorhandenen `npm test`; `npm run lint` und gezielte Node-Tests verwenden.

## Migration Plan

Keine automatische Migration. Vor externen Änderungen Schreibfreigabe und Backup klären; Konflikte im Zielkompendium sichtbar machen. Deaktivierung lässt bestehende Actoren/Items unangetastet. Rücknahme der Markdown-Erweiterung nur nach manueller Prüfung bereits importierter Gegenstände; keine automatische Löschung.

## Open Questions

- Was sind Anzahl und Grenzen der Belohnungsstufen, Drop-Chancen, Mengen und Zusammenwirken von Erfahrung und Bewertung?
- Welche Spieler dürfen abstimmen, wann darf der GM trotz fehlender Antworten abschließen, und wie wird Anonymität gegenüber Mehrfachstimmen technisch erreichbar?
- Bestätigt der tatsächliche Lootgoblin-Vorteil die zusätzliche Box; wie soll sie platziert werden?
- Unterordner im Helden-Ordner einschließen? Wie Konflikte und unpassende Actor-Typen anzeigen?
- Externe Preisliste: Format für die expliziten MQ-/Materialspalten und Umgang mit den bereits importierten MQ1-Artikeln nach GM-Freigabe festlegen.
- Wann gilt ein zuletzt abgeschlossenes Ergebnis als veraltet oder nicht mehr für das aktuelle Abenteuer verwendbar?
