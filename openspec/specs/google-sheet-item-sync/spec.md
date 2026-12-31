## Purpose

Google-Sheets-Gegenstände kontrolliert in ein Weltkompendium synchronisieren.

## Requirements

### Requirement: Sheet-Abgleich mit Vorschau

Die Spielleitung SHALL beide Sheet-Blätter lesen und neue, geänderte und fehlende Items in einem ausgewählten entsperrten Welt-Item-Kompendium vor Änderungen prüfen können.

#### Scenario: Vorschau
- **WHEN** der GM den Sync-Button betätigt
- **THEN** erscheinen die Unterschiede ohne Änderungen am Kompendium

#### Scenario: Nicht lesbare Daten
- **WHEN** eines der Tabellenblätter fehlt, ungültig ist oder nicht geladen werden kann
- **THEN** werden weder Änderungen angewendet noch Löschkandidaten aus unvollständigen Daten erzeugt

### Requirement: Herkunft und selektive Änderungen

Jedes neu synchronisierte Item SHALL eine Modul-Flag mit Sheet-ID, Blatt-ID und Ursprungsname erhalten. Nur eindeutig zugeordnete markierte Items SHALL aktualisiert oder nach ausdrücklicher Auswahl gelöscht werden.

#### Scenario: Umbenennung
- **WHEN** ein synchronisierter Name im Sheet geändert wird
- **THEN** erscheint der neue Name als neu und der alte als nicht mehr vorhanden, ohne automatische Löschung

#### Scenario: Fremder Eintrag
- **WHEN** ein gleichnamiges Item ohne passende Herkunft existiert
- **THEN** wird es nicht überschrieben oder gelöscht und ein Konflikt angezeigt

#### Scenario: Löschbestätigung
- **WHEN** der GM einen fehlenden markierten Eintrag auswählt und die Aktion bestätigt
- **THEN** wird ausschließlich dieser ausgewählte Eintrag aus dem Zielkompendium gelöscht

### Requirement: Sichere und aktuelle Daten

Der Abgleich SHALL Daten validieren, externe Texte sicher behandeln, fremde Item-Felder erhalten und bei veränderter Quelle oder verändertem Ziel vor der Anwendung stoppen.

#### Scenario: Veraltete Vorschau
- **WHEN** sich Daten im Sheet oder zu ändernde Dokumente seit der Vorschau ändern
- **THEN** erfolgt keine Anwendung der veralteten Änderung und der GM wird zur erneuten Vorschau aufgefordert
