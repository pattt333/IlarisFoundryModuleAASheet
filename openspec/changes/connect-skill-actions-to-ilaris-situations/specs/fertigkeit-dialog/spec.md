## MODIFIED Requirements

### Requirement: Context selection with difficulty configuration

Auf Ilaris-Ständen mit konfigurierbaren Situationen SHALL der alternative Dialog die native Situationsauswahl als Quelle für IAAS-Aktionen verwenden. Die Spielleitung SHALL vorhandene Situationen anhand stabiler Schlüssel zuordnen können. Ohne direkt gewählte zugeordnete Situation SHALL keine IAAS-Schwierigkeit angewendet werden. Material sammeln SHALL eine feste Schwierigkeit 16 verwenden. Herstellen und Einkaufen SHALL eine editierbare Schwierigkeit mit Vorgabe 16 verwenden. Der ältere Systemstand SHALL den bisherigen Aktions-Selektor behalten, solange er unterstützt wird.

#### Scenario: Selecting gatherMaterials context

- **WHEN** die zugeordnete Situation „Material sammeln“ gewählt ist, auch ohne passenden aktiven Modifikator
- **THEN** sie bleibt im alternativen Dialog auswählbar und die Schwierigkeit 16 ist in der Vorschau und im Wurf wirksam

#### Scenario: Selecting craftItem context

- **WHEN** die zugeordnete Situation „Gegenstand herstellen“ gewählt ist
- **THEN** die editierbare Schwierigkeit beginnt bei 16

#### Scenario: Selecting none context

- **WHEN** keine zugeordnete Situation gewählt ist oder die letzte Aktionsauswahl aufgehoben wird
- **THEN** die IAAS-Schwierigkeit wird ausgeblendet und greift beim Wurf nicht

#### Scenario: Conflicting action contexts

- **WHEN** mehrere zugeordnete Aktionen direkt ausgewählt sind
- **THEN** der Dialog fordert zur Korrektur auf und führt keinen Wurf und keine Ressourcenänderung aus

### Requirement: Used item tracking from actor inventory

Der Dialog SHALL unabhängig von der Situation „Benutzter Gegenstand“ mit einer Auswahl aus dem Inventar und einer Option ohne Gegenstand anbieten. Eine Auswahl speichert die eingebettete ID in `usedItemId`. Nach einem geposteten Wurf SHALL höchstens eine Einheit des ausgewählten Gegenstands verbraucht werden.

#### Scenario: Selecting a used item

- **WHEN** ein benutzter Gegenstand ausgewählt und eine Probe mit oder ohne Aktionssituation gepostet wird
- **THEN** genau eine Einheit des Gegenstands wird verbraucht, unabhängig vom Erfolg

#### Scenario: Aborted roll

- **WHEN** die Probe abgebrochen oder vor dem Wurf durch einen Hook verhindert wird
- **THEN** es gibt keinen Modulverbrauch und keinen Materialgewinn

### Requirement: Material item selection for gatherMaterials context

IAAS SHALL nach einem erfolgreichen und geposteten Wurf ohne Patzer für die direkt gewählte Situation „Material sammeln“ passende Zutaten und Materialien aus Weltgegenständen und Weltkompendien zur optionalen Übernahme anbieten. Im älteren Kompatibilitätspfad SHALL die Aktion „Material sammeln“ dieselbe Folge auslösen. Die Situationszuordnung SHALL unabhängig vom Anzeigenamen bleiben.

#### Scenario: Material sammeln mit einer umbenannten Situation

- **WHEN** die konfigurierte Situation umbenannt wird und die zugeordnete Probe gegen 16 gelingt
- **THEN** IAAS bietet dieselbe Materialauswahl an und übernimmt den bestätigten Gegenstand einmal

#### Scenario: Ausbleibender Materialgewinn

- **WHEN** die Probe misslingt, ein Patzer eintritt oder Material sammeln nur über eine eingeschlossene Situation gilt
- **THEN** IAAS fügt kein Material hinzu und öffnet keine Materialauswahl

#### Scenario: No matching sources

- **WHEN** die Probe gelingt und keine passende Quelle vorhanden ist
- **THEN** der Dialog meldet, dass kein Material verfügbar ist

#### Scenario: Material selection cancelled

- **WHEN** die Materialauswahl geöffnet und abgebrochen wird
- **THEN** IAAS fügt kein Material hinzu
