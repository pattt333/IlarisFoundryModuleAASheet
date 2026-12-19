## MODIFIED Requirements

### Requirement: Roll result posted to chat

Ilaris SHALL eine Chatnachricht mit dem Sprecher des Akteurs, dem kritischen Ergebnis und dem gewählten registrierten V14-Sichtbarkeitsmodus erzeugen. Die Vorauswahl SHALL dem Chatstandard aus `core.messageMode` entsprechen.

#### Scenario: Successful roll

- **WHEN** eine W20-Probe ausgewertet wird
- **THEN** ihr Ergebnis einschließlich kritischem Status erscheint höchstens einmal mit dem Akteur als Sprecher im Chat

#### Scenario: Private roll

- **WHEN** ein Spieler einen GM-, Blind- oder Selbstwurf wählt
- **THEN** die Sichtbarkeit entspricht dem gewählten Modus in den GM- und Spieler-Sitzungen
