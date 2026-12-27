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

Nach gültigem Abschluss einer Auswertung SHALL automatisch eine konfigurierte Item-Piles-Box mit dem Ergebnis und den Gruppenmerkmalen erstellt und unabhängig befüllt werden. Die Box SHALL auf dem nächsten geeigneten freien Feld zur Mitte der für die Auswertung vorgesehenen Szene erscheinen. Manuelles Platzieren oder Zuordnen SHALL nicht erforderlich sein. Item Piles SHALL die Kiste und Gegenstandsentnahme bereitstellen.

#### Scenario: Automatische Erstellung
- **WHEN** eine gültige Abenteuer-Auswertung abgeschlossen wird
- **THEN** wird ihre Lootbox automatisch auf einem geeigneten freien Feld nahe der Mitte der vorgesehenen Szene erstellt und mit diesem Ergebnis befüllt

#### Scenario: Kein freies Feld oder keine gültige Szene
- **WHEN** kein geeignetes freies Feld oder keine gültige Szene gefunden wird
- **THEN** wird keine andere Szene stillschweigend gewählt oder ein belegtes Feld überschrieben und die Spielleitung erhält einen verständlichen Hinweis

#### Scenario: Späteres Ergebnis
- **WHEN** nach der Erstellung eine weitere Auswertung abgeschlossen wird
- **THEN** behält die bereits erstellte Box ihr ursprüngliches Ergebnis und wird nicht erneut befüllt

#### Scenario: Zwei abgeschlossene Auswertungen
- **WHEN** zwei unterschiedliche Auswertungen mit gültiger Konfiguration abgeschlossen werden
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

#### Scenario: Vorhandene Materialien unterschiedlicher Qualität
- **WHEN** Materialien verschiedener MQ aus der Lootbox entnommen werden
- **THEN** bleiben die Gegenstände getrennt und ihre vorhandenen Qualitäts- und Preisdaten erhalten

### Requirement: Gruppen-Vorteil Lootgoblin

Nach Bestätigung der tatsächlichen Vorteilsregel SHALL mindestens ein Lootgoblin in der Gruppe höchstens eine zusätzliche, unabhängig gewürfelte Box pro Abenteuerbelohnung bewirken.

#### Scenario: Mehrere Lootgoblins
- **WHEN** zwei Gruppenhelden den bestätigten Vorteil besitzen
- **THEN** entsteht beziehungsweise wird angeboten insgesamt nur eine zusätzliche Box
