## ADDED Requirements

### Requirement: Abenteuer-Auswertung mit zwei Fragen

Die Spielleitung SHALL eine Auswertung mit genau zwei Single-Choice-Fragen zum Einfluss auf die Spielwelt und zur Zufriedenheit mit dem Auftreten der eigenen Figur starten können. Spielspaß SHALL weder abgefragt noch bewertet werden.

#### Scenario: Teilnahme
- **WHEN** eine berechtigte Person die Auswertung öffnet
- **THEN** sieht sie beide Fragen mit je fünf Antwortmöglichkeiten und kann je eine Auswahl abgeben

### Requirement: Anonymes Gruppenergebnis

Die Auswertung SHALL nur ein gemeinsames Ergebnis bereitstellen und SHALL keine individuellen Antworten oder deren Zuordnung zu Personen der Spielleitung oder anderen Spielern offenlegen. Die Grenzen der Anonymität bei kleinen Gruppen SHALL vor Teilnahme angezeigt werden.

#### Scenario: Abschluss
- **WHEN** die Spielleitung eine nach den bestätigten Teilnahmebedingungen gültige Auswertung abschließt
- **THEN** wird ein Gruppenergebnis angezeigt, ohne individuelle Antworten oder Identitätszuordnungen offenzulegen

#### Scenario: Datenschutz nicht gewährleistet
- **WHEN** die gewählte Kommunikation oder Speicherung individuelle Antworten für andere Clients oder die Spielleitung offenlegt
- **THEN** wird die Funktion nicht als anonym angeboten und die Implementierung bis zur geklärten Alternative angehalten

### Requirement: Stärkere Gewichtung des Welt-Impacts

Das Gruppenergebnis SHALL den Einfluss auf die Spielwelt stärker gewichten als die Zufriedenheit mit der eigenen Figur und SHALL eine anhand bestätigter Grenzen ermittelte Belohnungsstufe bereitstellen.

#### Scenario: Einfluss auf das Ergebnis
- **WHEN** bei sonst gleichen Antworten der bewertete Welt-Impact steigt
- **THEN** darf die berechnete Belohnung nicht sinken und der Welt-Impact fließt stärker ein als die zweite Frage
