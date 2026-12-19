## MODIFIED Requirements

### Requirement: Stack effects detected by name convention

Ein aktoreigener Effekt SHALL nur als IAAS-Stapel gelten, wenn seine Modulkennung oder belegte Legacy-Herkunft seine IAAS-Stapeldefinition ausweist und seine klassischen Änderungen strukturell kompatibel sind. Die Anzahl SHALL über ein bis fünf Änderungszeilen mit demselben Schlüssel und Modus bestimmt werden. Vorteilseffekte, Item-Effekte und Effekte mit Kontextmodifikatoren, Ladungen, Zustandsquellen oder besonderen Beendigungsregeln SHALL ausgeschlossen sein.

#### Scenario: Effect named "Brennen Stack"

- **WHEN** ein belegter IAAS-Effekt „Brennen Stack“ drei kompatible Änderungen hat
- **THEN** er wird als IAAS-Effekt mit drei Stapeln erkannt

#### Scenario: Effect without "Stack" in name

- **WHEN** „Verwundet“ keine IAAS-Stapelkennung oder belegte Legacy-Definition hat
- **THEN** der Effekt wird nicht als IAAS-Stapel erkannt

#### Scenario: Systemeffekt mit passendem Namen

- **WHEN** ein Effekt „Stack“ im Namen trägt und Ilaris-Ladungen hat
- **THEN** er zeigt keine IAAS-Stapelzahl und bietet keine Stapelaktion an

### Requirement: Auto-stacking on effect drop

Ein Drop SHALL einen vorhandenen Stapel nur erhöhen, wenn Quelle und Ziel dieselbe zulässige IAAS-Stapeldefinition und kompatible Änderungen haben. Fehlt ein kompatibles Ziel, SHALL der Effekt über den vorhandenen Erstellpfad hinzugefügt werden. Ein gleichnamiger fremder Effekt SHALL unverändert bleiben.

#### Scenario: Adding stack to existing stack effect

- **WHEN** ein kompatibler „Brennen Stack“ auf einen Actor mit zwei Stapeln derselben Definition abgelegt wird
- **THEN** der vorhandene Stapel steigt auf drei und seine Dauer wird aufgefrischt

#### Scenario: Adding new stack effect

- **WHEN** „Gift Stack“ abgelegt wird und es nur einen gleichnamigen fremden Effekt gibt
- **THEN** der fremde Effekt bleibt unverändert und die IAAS-Vorlage wird als eigener Effekt mit einem Stapel hinzugefügt

### Requirement: Stack controls in effect card UI

Die Karte SHALL `effect-stack-increase` und `effect-stack-decrease` nur für berechtigte Nutzer an gültigen IAAS-Stapeln anbieten. Beide Handler SHALL vor einer Änderung Besitz, Bearbeitbarkeit und aktuelle Stapelkompatibilität prüfen.

#### Scenario: Clicking stack increase button

- **WHEN** ein berechtigter Nutzer Plus an einem gültigen IAAS-Stapel auslöst
- **THEN** der vorhandene Erhöhungspfad verarbeitet den Stapel bis zum festgelegten Limit

#### Scenario: Clicking stack decrease button

- **WHEN** ein berechtigter Nutzer Minus an einem gültigen IAAS-Stapel auslöst
- **THEN** der vorhandene Verringerungspfad verarbeitet den Stapel

#### Scenario: Stapelaktion für inzwischen unzulässigen Effekt

- **WHEN** ein Handler mit einer veralteten Karte oder direkt für einen inkompatiblen Effekt aufgerufen wird
- **THEN** Änderungen, Laufzeit und Dokumentbestand bleiben unverändert
