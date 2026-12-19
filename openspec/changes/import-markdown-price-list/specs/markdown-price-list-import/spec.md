## ADDED Requirements

### Requirement: Markdown-Preisliste mit Vorschau importieren

Das Modul SHALL einer Spielleitung erlauben, eine lokale Markdown-Preisliste auszuwählen und ihre Tabellen mit Kategorie, Quellzeile, Daten, Warnungen und Typzuordnung vor dem Import anzuzeigen. Der Nutzer SHALL Tabellen auswählen und den Import bestätigen. Die Datei SHALL unverändert bleiben.

#### Scenario: Vorschau einer Liste
- **WHEN** eine Liste mit Überschriften, Tabellen und HTML-Kommentaren eingelesen wird
- **THEN** werden unterstützte Tabellen mit ihrer Kategorie angezeigt und Kommentare nicht als Anweisungen ausgeführt

#### Scenario: Unterschiedliche Spalten
- **WHEN** eine Tabelle unbekannte Spalten oder nicht unterstützte Struktur hat
- **THEN** wird sie als nicht unterstützt mit Fundstelle gemeldet und nicht stillschweigend importiert

#### Scenario: Nicht gegenständliche Kategorie
- **WHEN** die Liste Löhne oder Dienstleistungen enthält
- **THEN** werden diese nicht automatisch als Gegenstände vorausgewählt

#### Scenario: Alle Gegenstände auswählen
- **WHEN** die Spielleitung die Gesamtauswahl für Gegenstände aktiviert
- **THEN** werden alle unterstützten importierbaren Gegenstandszeilen über alle Tabellen markiert; Waffen, Rüstungen und nicht unterstützte Tabellen bleiben ausgeschlossen und der Import verlangt weiterhin eine Bestätigung

#### Scenario: Alle Waffen auswählen
- **WHEN** eine Waffenabgleich-Vorschau vorliegt und die Spielleitung die Gesamtauswahl für Waffen aktiviert
- **THEN** werden nur eindeutig abgleichbare Waffen markiert und die Aktualisierung verlangt weiterhin eine separate Bestätigung

### Requirement: Preise und Angaben verlustfrei behandeln

Der Import SHALL nur eindeutige feste Silbertalerpreise ohne einschränkenden Zusatz als gültigen numerischen `system.preis` setzen. Originaltext, Mengen und Einheiten SHALL erhalten bleiben. Nicht eindeutige Preise SHALL als unbekannt gekennzeichnet sein; es SHALL kein Preis erfunden werden.

#### Scenario: Fester Preis
- **WHEN** ein Gegenstand den Preis `0,5 S` hat
- **THEN** wird der numerische Preis 0,5 und der Originaltext gespeichert

#### Scenario: Preisspanne und Einheit
- **WHEN** ein Gegenstand `30–75 S pro Band` kostet
- **THEN** bleibt die vollständige Angabe erhalten und kein Einzelpreis wird erfunden

### Requirement: Geschützter Import in Weltkompendium

Nur eine berechtigte Spielleitung SHALL nach Bestätigung ausgewählte gültige Einträge in ein neues oder ausgewähltes entsperrtes Welt-Item-Kompendium importieren. Bestehende Dokumente SHALL nicht automatisch gelöscht oder überschrieben werden. Namens- und Typdubletten SHALL angezeigt und standardmäßig übersprungen werden.

#### Scenario: Bestehender Name
- **WHEN** im Ziel ein Gegenstand gleichen Namens und Typs vorhanden ist
- **THEN** wird er nicht verändert und ein weiterer Eintrag nur auf ausdrückliche Auswahl angelegt

#### Scenario: Umbenannter Gegenstand
- **WHEN** ein Eintrag einen anderen Namen als zuvor hat
- **THEN** gilt er als neuer Eintrag; der alte wird nicht automatisch gelöscht

#### Scenario: Import teilweise fehlgeschlagen
- **WHEN** ein Teil der Erstellung fehlschlägt
- **THEN** werden bestätigte Erfolge und Fehler getrennt gemeldet und nicht automatisch erneut angelegt

#### Scenario: Keine GM-Berechtigung
- **WHEN** ein Spieler den Import direkt aufruft
- **THEN** werden keine Dokumente angelegt oder geändert

### Requirement: Bestehende Waffen mit Preis und K-Wert abgleichen

Waffenzeilen SHALL nicht als allgemeine Gegenstände erstellt werden. Die Spielleitung SHALL eine Vorschau für vorhandene Waffen aus den konfigurierten Ilaris-Waffenkompendien erhalten und eindeutige Änderungen bestätigen. Nur Preis und optionaler K-Wert SHALL geändert werden; Charakterkopien und Rüstungen bleiben unverändert.

#### Scenario: Eindeutiger Treffer
- **WHEN** eine ausgewählte Waffenzeile einen eindeutigen Treffer in einem entsperrten Weltkompendium und gültigen Preis und K-Wert hat
- **THEN** zeigt die Vorschau beide alten und neuen Werte und nach Bestätigung werden nur diese Felder aktualisiert

#### Scenario: Fehlender K-Wert
- **WHEN** die Waffenzeile keinen K-Wert enthält
- **THEN** bleibt der vorhandene K-Wert unverändert

#### Scenario: Mehrdeutiges oder nicht verfügbares Kompendium
- **WHEN** mehrere passende Waffen vorhanden sind oder ein konfiguriertes Kompendium nicht gelesen werden kann
- **THEN** wird keine unsicher zugeordnete Waffe verändert und der Grund angezeigt

#### Scenario: Rüstung
- **WHEN** eine Rüstungszeile in der Preisliste steht
- **THEN** wird sie weder als allgemeiner Gegenstand importiert noch automatisch aktualisiert
