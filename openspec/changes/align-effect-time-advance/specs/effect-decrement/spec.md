## MODIFIED Requirements

### Requirement: Actor sheet has "Zeit vorrücken" button

Der alternative Helden- und Kreaturenbogen SHALL berechtigten Nutzern „Zeit vorrücken“ neben der Effektbibliothek anbieten. Hinweis und Handler SHALL die Aktion als eine manuelle Effektrunde außerhalb eines laufenden Kampfes behandeln.

#### Scenario: Owner views effects tab

- **WHEN** ein Besitzer den bearbeitbaren Bogen eines Actors außerhalb eines laufenden Kampfes öffnet
- **THEN** der Zeitknopf ist verfügbar und sein Hinweis beschreibt eine Effektrunde

#### Scenario: Non-owner views effects tab

- **WHEN** ein Nutzer ohne Bearbeitungsrecht den Bogen öffnet oder den Handler direkt aufruft
- **THEN** der Zeitknopf ist für ihn nicht verfügbar und kein Effekt wird verändert

### Requirement: Zeit vorrücken decrements temporary effect durations

Die manuelle Effektrunde SHALL zuerst den Zugbeginn und dann das Zugende einer gewöhnlichen Ilaris-Effektlaufzeit verarbeiten. Zeitgebundene Zustandsquellen SHALL einzeln weiterlaufen. Effekte SHALL nur in ihrer konfigurierten Phase fortschalten. Berechtigungen und Kampfbezug SHALL geprüft werden. Der Schritt SHALL keinen Kampfwechsel und keine Änderung der Weltzeit auslösen.

#### Scenario: Actor has temporary effects

- **WHEN** ein Actor außerhalb des Kampfes je einen geeigneten Effekt für Zugbeginn und Zugende hat
- **THEN** jeder Zähler sinkt genau einmal in der vorgesehenen Reihenfolge

#### Scenario: Actor has no temporary effects

- **WHEN** der Actor keine geeignete Laufzeit oder Zustandsquelle hat
- **THEN** keine Dokumente ändern sich und der Nutzer erhält eine entsprechende Meldung

#### Scenario: Foundry duration does not control Ilaris timing

- **WHEN** ein ansonsten geeigneter Effekt mit Ilaris-Laufzeit zusätzlich eine Foundry-Dauer hat und ein weiterer Effekt ausschließlich eine Foundry-Dauer hat
- **THEN** nur der Ilaris-Zähler wird fortgeschaltet; Foundry-Dauerfelder werden nicht ausgewertet oder aktualisiert

#### Scenario: Update fails

- **WHEN** ein Update nach einer bereits angewandten Folge fehlschlägt
- **THEN** die Rückmeldung benennt den Teilerfolg und die fehlgeschlagene Verarbeitung, ohne die bereits angewandte Folge automatisch zu wiederholen

#### Scenario: Zustandsquelle endet mit einer unabhängigen Quelle

- **WHEN** eine geeignete Nachbrennen-Quelle in ihrer konfigurierten Zugphase abläuft und eine unabhängige manuelle Quelle besteht
- **THEN** nur die abgelaufene Quelle endet, ihre Ilaris-Folge wird einmal ausgelöst und der übrige Zustand bleibt erhalten

#### Scenario: Sonderablauf und Phasenanfang

- **WHEN** der Actor einen deaktivierten Effekt, eine Zauberkugel, einen reinen Ladungseffekt und einen geeigneten Effekt mit DOT am Zugbeginn hat
- **THEN** die drei ausgenommenen Effekte bleiben unverändert und der verbleibende Effekt verursacht beim Zugbeginn keinen DOT-Schaden

### Requirement: GM scene control button advances time for all actors

Der Szenenknopf SHALL der Spielleitung eine manuelle Effektrunde für geeignete Token-Actors der aktiven Szene anbieten. Er SHALL verarbeitete Actors, relevante übersprungene Actors oder Effekte und Fehler melden.

#### Scenario: GM clicks scene control button

- **WHEN** die Spielleitung die Aktion bei einem Kampfbeteiligten und einem Actor außerhalb des Kampfes auslöst
- **THEN** nur der zweite Actor wird manuell verarbeitet und der Kampfbeteiligte wird als übersprungen gemeldet

#### Scenario: Non-GM views scene controls

- **WHEN** ein Nutzer ohne GM-Rechte die Szenensteuerung öffnet oder die Aktion direkt aufruft
- **THEN** der Knopf ist für ihn nicht verfügbar und es werden keine Actors über den Szenenpfad fortgeschaltet

#### Scenario: No active scene

- **WHEN** keine aktive Szene vorhanden ist
- **THEN** der Nutzer erhält einen Hinweis und keine Effekte werden verändert

### Requirement: Scene control iterates all scene tokens including synthetic actors

Die Szenenaktion SHALL eindeutige Actor-Dokumente aus allen Tokens der aktiven Szene ermitteln. Sie SHALL dieselbe Effekt- und Phasenlogik wie der Bogen verwenden.

#### Scenario: Tokens with temporary effects

- **WHEN** zwei verknüpfte Tokens denselben Actor und zwei unverknüpfte Tokens eigene synthetische Actors repräsentieren
- **THEN** der gemeinsame Actor wird einmal und jeder synthetische Actor separat bearbeitet

#### Scenario: No tokens have temporary effects

- **WHEN** die Szene keine geeigneten Token-Actors mit fortschaltbaren Effekten enthält
- **THEN** der Nutzer erhält eine Meldung und keine Effekte werden verändert
