## ADDED Requirements

### Requirement: Ilaris-Gegenstände mit Modulmetadaten ergänzen

Bestehende Ilaris-Items SHALL optionale Modul-Flags für Kategorie, Materialart, Materialqualität und Gegenstandsqualität unterstützen. Waffen SHALL zusätzlich einen optionalen K-Wert speichern können. MQ und GQ SHALL nur ganzzahlige Werte von 0 bis 5 annehmen; K SHALL eine endliche Zahl sein. Unbekannte Werte SHALL leer bleiben und sich von 0 unterscheiden.

#### Scenario: Materialpaket
- **WHEN** eine berechtigte Person ein Materialpaket mit Materialart Metall und MQ1 speichert
- **THEN** bleiben diese Angaben am Ilaris-Gegenstand erhalten

#### Scenario: Fehlende Qualität
- **WHEN** ein Gegenstand ohne Qualitätsangabe importiert wird
- **THEN** wird keine Qualität erfunden oder als 0 dargestellt

#### Scenario: Kopie auf Actor
- **WHEN** ein Item aus dem Kompendium auf einen Actor kopiert wird
- **THEN** bleiben die Modulmetadaten der Kopie erhalten

### Requirement: Metadaten im Item bearbeiten

Das Modul SHALL die für den jeweiligen Gegenstand verfügbaren Metadaten im Item-Bogen anzeigen und nur berechtigten Nutzern eine Bearbeitung erlauben. Die bestehenden Ilaris-Felder SHALL unverändert funktionieren.

#### Scenario: Unberechtigter Nutzer
- **WHEN** ein Nutzer ohne Bearbeitungsrecht ein Item öffnet oder eine Speicheraktion auslöst
- **THEN** werden keine Metadaten geändert
