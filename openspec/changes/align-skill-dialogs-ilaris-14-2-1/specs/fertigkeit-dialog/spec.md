## MODIFIED Requirements

### Requirement: Dialog supports multiple probe types

Das Modul SHALL profane und freie Fertigkeiten aus dem Fertigkeiten-Tab über den Ilaris-Systemdialog mit Modulkontext öffnen. Attributsproben und einfache Proben aus bereits delegierten Einstiegen SHALL den jeweiligen nativen Dialog mit zum Probentyp passendem Titel öffnen.

#### Scenario: Opening a Fertigkeit probe

- **WHEN** eine Fertigkeit im Fertigkeiten-Tab des alternativen Heldenbogens angeklickt wird
- **THEN** der Systemdialog zeigt den passenden Titel und den Modulkontext für die angeklickte eingebettete Fertigkeit

#### Scenario: Opening an Attribut probe

- **WHEN** die Attributsprobe Mut im Kopf des alternativen Heldenbogens geöffnet wird
- **THEN** der native Dialog zeigt „Attributsprobe: Mut“ ohne Modulkontext

#### Scenario: Opening a freie Fertigkeit probe

- **WHEN** im Fertigkeiten-Tab eine freie Fertigkeit der Stufe 2 angeklickt wird
- **THEN** der Systemdialog zeigt die freie Fertigkeitsprobe mit PW 14 und Modulkontext

### Requirement: Material item selection for gatherMaterials context

Der Dialog SHALL nach einem erfolgreichen Wurf auf „Material sammeln“ ohne Patzer passende Materialien und Zutaten aus Weltgegenständen und Weltkompendien zur optionalen Übernahme anbieten. Die Auswahl des benutzten Inventargegenstands bleibt davon unabhängig.

#### Scenario: Successful gathering

- **WHEN** die Probe gegen die feste Schwierigkeit 16 gelingt und passende Quellen vorhanden sind
- **THEN** eine bestätigte Auswahl fügt genau einen Gegenstand hinzu und öffnet sein Blatt

#### Scenario: No material gained

- **WHEN** die Probe misslingt, ein Patzer eintritt oder die Auswahl abgebrochen wird
- **THEN** kein Material wird hinzugefügt

#### Scenario: No matching sources

- **WHEN** die Probe gelingt und keine passende Quelle vorhanden ist
- **THEN** der Dialog meldet, dass kein Material verfügbar ist

### Requirement: W20 dice rolling with critical detection

Der Dialog SHALL die native Ilaris-Vorschau und W20-Auswertung für Formel, Schwierigkeit und kritische Ergebnisse verwenden. Dieselbe Regelberechnung gilt für Vorschau und Ausführung.

#### Scenario: Clicking preview/würfeln button

- **WHEN** der Nutzer die Vorschau zum Würfeln anklickt
- **THEN** Ilaris wertet die gezeigte W20-Formel und die aktuelle Schwierigkeit aus und zeigt das Ergebnis an

### Requirement: Used item tracking from actor inventory

Der Dialog SHALL benutzbare Inventargegenstände mit einer Option ohne Gegenstand anbieten. Eine Auswahl speichert die eingebettete ID in `usedItemId`. Nach einem geposteten Wurf SHALL höchstens eine Einheit des ausgewählten Gegenstands verbraucht werden.

#### Scenario: Selecting a used item

- **WHEN** ein benutzter Gegenstand ausgewählt und die Probe in den Chat gepostet wird
- **THEN** genau eine Einheit des ausgewählten Gegenstands wird verbraucht, unabhängig vom Probenerfolg

#### Scenario: Aborted roll

- **WHEN** die Probe abgebrochen oder durch einen Ilaris-Pre-Hook verhindert wird
- **THEN** es gibt keinen Modulverbrauch und keinen Materialgewinn

### Requirement: Roll result posted to chat

Ilaris SHALL eine Chatnachricht mit dem Sprecher des Akteurs, dem kritischen Ergebnis und dem gewählten registrierten V14-Sichtbarkeitsmodus erzeugen. Die Vorauswahl SHALL dem Chatstandard aus `core.messageMode` entsprechen.

#### Scenario: Successful roll

- **WHEN** eine W20-Probe ausgewertet wird
- **THEN** ihr Ergebnis einschließlich kritischem Status erscheint höchstens einmal mit dem Akteur als Sprecher im Chat

#### Scenario: Private roll

- **WHEN** ein Spieler einen GM-, Blind- oder Selbstwurf wählt
- **THEN** die Sichtbarkeit entspricht dem gewählten Modus in den GM- und Spieler-Sitzungen

## ADDED Requirements

### Requirement: Kombinierter Fertigkeitsdialog verwendet das IAAS-Design

Profane und freie Proben aus dem alternativen Fertigkeiten-Tab SHALL die nativen Ilaris-Eingaben und die native Vorschau gemeinsam mit IAAS-Aktionsauswahl, Schwierigkeit und Gegenstand in einem IAAS-Fenster darstellen. Das Fenster SHALL das gemeinsame Hell-/Dunkel-Farbschema verwenden.

#### Scenario: Fertigkeitsdialog im hellen und dunklen Design

- **WHEN** der alternative Heldenbogen eine profane oder freie Probe in Foundrys hellem oder dunklem Design öffnet
- **THEN** Fenster, Eingaben und Vorschau verwenden die zugehörigen IAAS-Farben und die Aktionsauswahl bietet die verfügbaren IAAS-Aktionen an

### Requirement: Profane Proben verwenden den Ilaris-Regelkontext

Die Modulintegration SHALL Talentbesitz, Fertigkeitskategorie, relevante Attribute und Situationen aus dem Ilaris-Probenkontext verwenden. Aktive Modifikatoren und deren Stapelung SHALL wie im Systemdialog berechnet werden.

#### Scenario: Erworbene und nicht erworbene Talente

- **WHEN** derselben Fertigkeit ein erworbenes Talent und ein noch nicht erworbenes Talent aus einem konfigurierten Kompendium zugeordnet sind
- **THEN** beide sind gekennzeichnet auswählbar, das erworbene verwendet PW(T) und das nicht erworbene PW sowie seinen Talentkontext für Effekte

#### Scenario: Situativer Effekt

- **WHEN** für dieselbe Probe bei einer passenden Situation ein Ilaris-Effekt aktiv ist
- **THEN** Vorschau und Wurf verwenden dieselben Effektwerte wie der Systemdialog

### Requirement: Modulaktionen sind auf ihren Dialog begrenzt

Modulkontext und Ergebnisfolgen SHALL nur für die aus dem alternativen Fertigkeiten-Tab geöffneten Dialoginstanzen gelten. Der Modul-Hook `ilaris-alternative-actor-sheet.fertigkeitDialogRolled` SHALL seinen bisherigen Payload einmal pro gepostetem Wurf vor den Modul-Inventarfolgen liefern.

#### Scenario: Zeitgleich geöffnete Proben

- **WHEN** zwei Fertigkeitsdialoge desselben Helden und ein nativer Widerstandsdialog offen sind
- **THEN** Auswahl, Schwierigkeit und Ergebnisfolgen bleiben bei der jeweiligen Probe und der Widerstandsdialog erhält keine Modulfelder

#### Scenario: Schips-Verbrauch wird verhindert

- **WHEN** ein Listener des Systems den Schips-Verbrauch für eine Probe verhindert
- **THEN** Ilaris führt den Wurf ohne Abbuchung des Schips aus
