## ADDED Requirements

### Requirement: Gruppen- und Erfahrungsbestimmung

Das Modul SHALL die Gruppe anhand eines konfigurierten Actor-Ordners und Actor-Typs `held` bestimmen. Die genannten fünf Erfahrungs-Vorteile SHALL in ihrer vereinbarten Reihenfolge erkannt werden; kein solcher Vorteil bedeutet Erfahrungsstufe 0.

#### Scenario: Erfahrungsstufe
- **WHEN** alle berücksichtigten Helden den Vorteil `Angesehener Veteran` besitzen
- **THEN** wird die zugehörige gemeinsame Stufe verwendet

#### Scenario: Uneindeutige Gruppe
- **WHEN** die Helden unterschiedliche Stufen oder mehrere zugeordnete Erfahrungs-Vorteile haben oder der Ordner leer ist
- **THEN** wird vor der Ziehung eine Entscheidung der Spielleitung verlangt

### Requirement: Einmalig befüllte Item-Piles-Lootbox

Eine ausdrücklich konfigurierte Box SHALL bei Platzierung in einer Szene für diese Platzierung unabhängig anhand eines zugeordneten Gruppenergebnisses und der Gruppenmerkmale befüllt werden. Item Piles SHALL die Kiste und Gegenstandsentnahme bereitstellen.

#### Scenario: Zwei Platzierungen
- **WHEN** die Spielleitung die Vorlage zweimal mit gültiger Konfiguration platziert
- **THEN** hat jede Kiste ihren eigenen unabhängig gezogenen Bestand und die Vorlage bleibt unverändert

#### Scenario: Wiederholtes Ereignis
- **WHEN** eine bereits erfolgreich befüllte Kiste geöffnet oder ihr Erstellungsereignis erneut verarbeitet wird
- **THEN** erfolgt keine erneute oder doppelte Befüllung

#### Scenario: Fehlende Voraussetzung
- **WHEN** Item Piles deaktiviert ist oder erforderliche Daten und Tabellen fehlen
- **THEN** wird nicht blind befüllt und die Spielleitung erhält einen verständlichen Hinweis

### Requirement: Skalierende Zufallsfunde

Die Ziehung SHALL überwiegend Materialien sowie konfigurierte Verbrauchsgegenstände aus zugelassenen Foundry-Zufallstabellen verwenden. Erfahrungsstufe und Abenteuer-Belohnungsstufe SHALL Qualitäts- und gegebenenfalls Mengenwahrscheinlichkeiten gemäß bestätigter Konfiguration beeinflussen.

#### Scenario: Höhere Erfahrung
- **WHEN** die bestätigte Konfiguration für eine höhere Erfahrungsstufe eine höhere MQ5-Chance vorsieht
- **THEN** wird diese Wahrscheinlichkeit bei der Ziehung verwendet, ohne MQ0 auszuschließen, sofern die Konfiguration dies nicht vorsieht

### Requirement: Gruppen-Vorteil Lootgoblin

Nach Bestätigung der tatsächlichen Vorteilsregel SHALL mindestens ein Lootgoblin in der Gruppe höchstens eine zusätzliche, unabhängig gewürfelte Box pro Abenteuerbelohnung bewirken.

#### Scenario: Mehrere Lootgoblins
- **WHEN** zwei Gruppenhelden den bestätigten Vorteil besitzen
- **THEN** entsteht beziehungsweise wird angeboten insgesamt nur eine zusätzliche Box
