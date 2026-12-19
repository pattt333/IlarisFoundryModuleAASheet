## MODIFIED Requirements

### Requirement: Adding nahkampfwaffe with Fernkampfoption auto-adds linked ranged weapon

Beim Erstellen einer `nahkampfwaffe` auf einem Helden SHALL der `createItem`-Hook den Parameter der Eigenschaft `Fernkampfoption` verwenden. Das Modul SHALL die in `Ilaris.waffenPacks` konfigurierten verfügbaren Item-Kompendien in ihrer Reihenfolge durchsuchen und die erste `fernkampfwaffe` mit exakt passendem Namen hinzufügen. Der erzeugende berechtigte Nutzer, einschließlich GM, SHALL die Verarbeitung höchstens einmal auslösen.

#### Scenario: Adding Axtpistole with matching compendium weapon

- **WHEN** eine Nahkampfwaffe mit Fernkampfoption auf einen Helden gelegt wird und ein konfiguriertes Kompendium eine passende Fernkampfwaffe enthält
- **THEN** wird diese Fernkampfwaffe verknüpft hinzugefügt und der Erfolg angezeigt

#### Scenario: Adding nahkampfwaffe without Fernkampfoption

- **WHEN** eine Nahkampfwaffe ohne Fernkampfoption hinzugefügt wird
- **THEN** wird keine Fernkampfwaffe automatisch ergänzt

#### Scenario: Compendium pack not found

- **WHEN** ein konfiguriertes Kompendium nicht verfügbar ist und ein späteres eine passende Fernkampfwaffe enthält
- **THEN** wird die spätere Waffe hinzugefügt und das unzugängliche Paket gemeldet

#### Scenario: No configured match

- **WHEN** kein verfügbares konfiguriertes Kompendium eine passende Fernkampfwaffe enthält
- **THEN** bleibt die Nahkampfwaffe bestehen und eine verständliche Warnung wird angezeigt

#### Scenario: Same name in multiple packs

- **WHEN** mehrere konfigurierte Kompendien eine passende Fernkampfwaffe enthalten
- **THEN** wird nur der Treffer aus dem ersten konfigurierten Kompendium verwendet und die Mehrdeutigkeit protokolliert

#### Scenario: Concurrent clients

- **WHEN** GM und Spieler verbunden sind und ein berechtigter Nutzer eine Nahkampfwaffe erstellt
- **THEN** wird höchstens eine verknüpfte Fernkampfwaffe erzeugt, unabhängig davon ob der Nutzer GM oder Spieler ist

#### Scenario: Source removed while searching

- **WHEN** die Nahkampfwaffe während der asynchronen Kompendiumssuche gelöscht wird
- **THEN** wird keine verwaiste Fernkampfwaffe erzeugt
