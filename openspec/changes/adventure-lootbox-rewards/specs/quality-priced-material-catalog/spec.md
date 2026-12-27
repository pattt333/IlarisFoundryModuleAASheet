## ADDED Requirements

### Requirement: Separate Materialien MQ0 bis MQ5

Die Preisliste SHALL für jedes vorgesehene Materialpaket separate, eindeutig benannte Einträge für MQ0 bis MQ5 mit expliziter Materialart und MQ enthalten. Ausgehend vom MQ1-Preis SHALL die Faktoren 0,75, 1, 1,25, 1,5, 2 und 2,5 gelten.

#### Scenario: MQ0 und MQ5
- **WHEN** ein Materialpaket bei MQ1 0,9 S kostet
- **THEN** betragen seine Preise bei MQ0 0,675 S und bei MQ5 2,25 S ohne stille Rundung

### Requirement: Eindeutiger und schonender Materialimport

Der Markdown-Import SHALL explizite Materialart und MQ einschließlich MQ0 in den bestehenden IAAS-Item-Metadaten speichern und Konflikte mit vorhandenen Gegenständen vor Änderungen anzeigen.

#### Scenario: MQ0 importieren
- **WHEN** ein gültiger MQ0-Materialeintrag importiert wird
- **THEN** besitzt der erstellte Gegenstand MQ0, seine Materialart und den exakten Listenpreis

#### Scenario: Existierender Eintrag
- **WHEN** ein Zielkompendium einen gleichnamigen oder zu migrierenden älteren Eintrag enthält
- **THEN** wird er nicht ohne ausdrückliche Bestätigung überschrieben oder gelöscht

#### Scenario: Loot entnehmen
- **WHEN** eine Gruppe Materialien unterschiedlicher MQ aus einer Item-Piles-Kiste entnimmt
- **THEN** bleiben die Gegenstände getrennt und ihre jeweiligen Qualitäts- und Preisdaten erhalten
