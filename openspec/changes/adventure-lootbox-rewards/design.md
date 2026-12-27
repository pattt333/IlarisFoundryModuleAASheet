## Context

Ilaris-Vorteile sind Actor-Items vom Typ `vorteil`. IAAS unterstützt optionale Material- und MQ-Flags. Materialartikel der verschiedenen Qualitätsstufen werden separat bereitgestellt. Item Piles 3.3.4 kann Tabellen auswerten und Kisten befüllen; die automatische Erstellung nach einer Umfrage ist eine eigene Integration. Das bestehende unversionierte Händler-Proposal ist unabhängig und keine Voraussetzung.

## Goals / Non-Goals

**Goals:** Eine Gruppen-Auswertung, sechs Erfahrungsstufen, konfigurierbare Qualitäts- und Mengenziehungen, eine wiederverwendbare Item-Piles-Box und die Verwendung vorhandener separater Materialien MQ0–MQ5.

**Non-Goals:** KI, Bewertung des Spielspaßes, geheime Bewertung der Spielleitung, Änderung des Ilaris-Systems oder Item-Piles-Codes sowie Erstellung, Bepreisung oder Import des Materialkatalogs.

## Decisions

### Fragebogen, Ergebnis und Datenschutz

Die GM-gesteuerte Abenteuer-Auswertung stellt online Spielern im Foundry-Chat genau zwei Single-Choice-Fragen: Welt-Impact (Gar nicht, Kaum, Etwas, Deutlich, Sehr stark) und Zufriedenheit mit dem Auftreten der eigenen Figur (Gar nicht, Eher wenig, Mittel, Ziemlich, Sehr). Der startende GM erhält ausschließlich die erste Frage und trägt damit ebenfalls zum Welt-Impact bei; für den GM wird kein künstlicher Wert zur Figur-Zufriedenheit ergänzt. Als vorläufiges Modell werden Antwortwerte 0–4 verwendet und Welt-Impact gegenüber Figur-Zufriedenheit 2:1 gewichtet. Die Gewichtung der GM-Antwort gegenüber einzelnen Spielerantworten, Grenzwerte und Zahl der Belohnungsstufen sind vor Implementierung zu bestätigen.

Ein GM startet eine Auswertung für eine eindeutig bestimmte Szene. Beim Start werden die online Spieler als Teilnehmende festgehalten; offline Spieler erhalten keine Fragen und spätere Statuswechsel ändern die laufende Teilnehmerliste nicht stillschweigend. Wenn alle vorgesehenen Antworten inklusive GM-Welt-Impact vorliegen, schließt die Auswertung automatisch ab. Mindestteilnahme, Frist und ein möglicher vorzeitiger Abschluss bei fehlenden Antworten oder Verbindungsabbrüchen werden vor Apply geklärt. Ein gültiger Abschluss erzeugt ein stabiles Gruppenergebnis und stößt automatisch einmal die Erzeugung und Befüllung der dazugehörigen Kiste in der festgehaltenen Szene an; bei Szenenwechsel wird keine andere Szene stillschweigend gewählt. An der Box bleiben Ergebnisreferenz und Belohnungsstufe festgehalten. Kein Rückgriff auf ein altes Ergebnis; keine manuelle Platzierung oder Zuordnung.

Anonymität bedeutet: keine individuelle Antwort oder Antwort-Identität-Zuordnung für GM oder andere Clients in Oberflächen, Logs, Chat, dauerhaft gespeicherten Dokumenten oder vom Client lesbaren Daten. Ein Gruppenaggregat kann bei wenigen Teilnehmenden Rückschlüsse ermöglichen; dies vor Teilnahme anzeigen. Das Verfahren muss insbesondere gegen GM-lesbare Rohdaten und Netzwerknachrichten sowie Mehrfachabstimmungen geprüft werden. Keine Zusicherung kryptographischer Anonymität. Falls Foundry ohne zusätzliche vertrauenswürdige Komponente nicht gleichzeitig ausreichende Anonymität und Durchsetzung einer Stimme bietet, nicht heimlich eine schwächere Variante ausliefern: pausieren und Einschränkung sowie mögliche Abwägung mit der Gruppe klären. Spieler können nicht zur Beantwortung gezwungen werden.

### Gruppe und Vorteile

Ein World-Setting bezeichnet den auswählbaren Actor-Ordner; nur Actoren mit Typ `held` daraus werden geprüft, nicht pauschal alle Actoren oder GM-Ownership. Behandlung von Unterordnern wird ausdrücklich konfigurierbar oder vor Apply entschieden. Vorteilsnamen/UUID-Zuordnung sind anhand der echten Weltdaten zu verifizieren; die genannte Schreibweise nicht stillschweigend korrigieren. Kein Vorteil bedeutet Stufe 0. Bei mehreren Erfahrungs-Vorteilen eines Helden, abweichenden Stufen innerhalb der Gruppe oder leerem Ordner keine stillschweigende Entscheidung: der GM löst den Konflikt vor der Ziehung auf.

Lootgoblin wird über alle Gruppenhelden als boolescher Gruppen-Vorteil betrachtet, nicht pro Actor gestapelt. Vor Implementierung tatsächliche Regel bestätigen. Ziel ist eine zusätzliche unabhängige Box pro Belohnung, nicht pro Öffnung oder pro Vorteilsträger. Platzierungsort und automatische beziehungsweise manuelle zusätzliche Platzierung sind offen; keine ungewollte Vervielfachung beim Wiederholen.

### Ziehung und Item Piles

Nach gültigem Auswertungsabschluss erstellt der GM-seitige Koordinator über eine dokumentierte Item-Piles-Schnittstelle aus der konfigurierten Vorlage eine unabhängige Kiste in der vorgesehenen Szene. Ausgehend von der Szenenmitte wird das nächstgelegene geeignete freie Feld unter Berücksichtigung von Szenengrenzen, Kistengröße und belegten Token-Feldern gesucht; Gleichstände werden deterministisch aufgelöst. Rasterlose Szenen, Hindernisse und fehlende freie Positionen sind anhand der dokumentierten Foundry-V14-Möglichkeiten vor Apply zu klären. Ist keine gültige Szene oder kein freier Platz feststellbar, verständlicher Hinweis und sicherer Wiederherstellungsweg statt stiller Platzierung über vorhandenen Token. Actor-Link, API-Verhalten und Berechtigungen werden vor Implementierung anhand offizieller Dokumentation und Live-Test geprüft. Normale Kisten bleiben unangetastet.

Foundry `RollTable`/Item-Piles-Tabellen werden als editierbare Fundlisten verwendet; eine lokale, konfigurierbare Regel berechnet die Qualitäts- und Mengenwahl aus Belohnungsstufe und Gruppen-Erfahrung. Keine implizite Annahme, dass Tabellengewichte von Item Piles dynamisch angepasst werden. Konkrete Wahrscheinlichkeiten, Anzahl der Ziehungen, Wiederholungen und fehlende Einträge sind vor Apply verbindlich zu beschließen. Konfigurationsprüfung verhindert negative Gewichte, leere Pools und ungültige Wahrscheinlichkeiten; seltene MQ4/MQ5 bleiben möglich entsprechend bestätigter Regeln.

Beim Befüllen werden ein persistenter Platzierungszustand und ein verifizierter GM-seitiger Koordinator verwendet. Doppelereignisse, konkurrierende Clients, Neustart und Fehler dürfen keine doppelte Befüllung oder stillen Ersatzwurf verursachen. Solange das Ergebnis unklar ist, erfolgt kein automatischer Retry; GM erhält nachvollziehbaren Wiederherstellungsweg. Item Piles übernimmt Kistenansicht und Entnahme; keine zusätzlichen Spielerberechtigungen erschleichen. Fehlendes/inaktives Item Piles oder ungültige Konfiguration führt zu verständlichem Stopp vor Befüllung.

### Vorhandener Materialkatalog

Die Lootbox verwendet separat bereitgestellte Materialartikel MQ0–MQ5 als Einträge der konfigurierten Zufallstabellen. Fehlende Qualitätsstufen werden verständlich gemeldet und nicht erfunden. Beim Befüllen und Entnehmen müssen unterschiedliche Qualitätsstufen getrennt bleiben und vorhandene Item-Daten erhalten bleiben. Die Pflege von Preisliste, Preisen und Import gehört nicht zu diesem Change.

### UI-Schichten

`scripts/apps/adventure-survey-dialog.js` und ein eigener GM-Dialog strukturieren Formulardaten und Zugriffsprüfungen; die Fragen sollen bevorzugt als interaktive, nur den vorgesehenen Personen sichtbare Chatoberfläche erscheinen, soweit die Datenschutzanforderungen nachweisbar sind. `templates/apps/adventure-survey-dialog.hbs` und `templates/apps/lootbox-config.hbs` enthalten Markup, `styles/adventure-survey-dialog.css` nutzt bestehende Farbvariablen. Rechenlogik und Validierung liegen in `scripts/components/adventure-survey.js` beziehungsweise `scripts/components/lootbox-rewards.js`; `module.js` registriert Settings und verifizierte Hooks. Foundry-Dokumentzugriffe erfolgen über dokumentierte `ChatMessage`, `Actor`, `Folder`, `Scene`, `RollTable` und `Document`-APIs; konkrete Version und Signaturen vor Implementierung prüfen. Falls Chat die erforderliche Anonymität nicht sicherstellt, keine stillschweigende Veröffentlichung von Antworten; Alternative mit der Gruppe klären.

## Risks / Trade-offs

- [Kleine Gruppen und GM-sichtbarer Verkehr] → Aggregat kann indirekt identifizieren; Verfahren und Grenzen vor Implementierung prüfen, bei unzureichender Anonymität pausieren.
- [Qualitätsverlust] → vorhandene Item-Daten erhalten und Transfer/Stacking je MQ live testen.
- [Verknüpfte Actoren oder mehrfache Hooks] → separate Token-Bestände, einmaliger Koordinator und sichere Fehlerbehandlung testen.
- [Gewichtungen und Lootgoblin nicht abschließend entschieden] → ausdrücklich vor Implementierung bestätigen; keine erfundenen Balancingwerte.

## Testing Strategy

Reine `node:test`-Funktionen nach bestehenden `_spec_`-Mustern für Gewichtung, Zuordnung, ungültige Daten, deterministische Zufallsquellen und Qualitätsauswahl. Live in Foundry V14 mit GM, zwei Spielern, aktivem Item Piles und isolierten Tests: tatsächliche Datenschutzgrenzen, Abgabe/Abschluss, Box-Erstellung, gleichzeitige Aktionen, Lootgoblin, unabhängige zweite Kiste, Item-Entnahme und getrennte MQ. Keine Annahme eines vorhandenen `npm test`; `npm run lint` und gezielte Node-Tests verwenden.

## Migration Plan

Keine automatische Migration oder Änderung der Preisliste. Deaktivierung lässt bestehende Actoren und Items unangetastet.

## Open Questions

- Was sind Anzahl und Grenzen der Belohnungsstufen, Drop-Chancen, Mengen und Zusammenwirken von Erfahrung und Bewertung?
- Wann darf der GM trotz fehlender Antworten oder Verbindungsabbrüchen abschließen, wie zählt seine Impact-Antwort, und wie wird Anonymität gegenüber Mehrfachstimmen technisch erreichbar?
- Bestätigt der tatsächliche Lootgoblin-Vorteil die zusätzliche Box; wie soll sie platziert werden?
- Unterordner im Helden-Ordner einschließen? Wie Konflikte und unpassende Actor-Typen anzeigen?
- Wie werden Szenengrenzen, Wände und rasterlose Szenen bei der Suche nach einem freien Feld zuverlässig berücksichtigt?
