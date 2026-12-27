## ADDED Requirements

### Requirement: Abenteuer-Auswertung mit zwei Fragen

Die Spielleitung SHALL eine Auswertung mit zwei Single-Choice-Fragen zum Einfluss auf die Spielwelt und zur Zufriedenheit mit dem Auftreten der eigenen Figur starten können. Online Spieler SHALL beide Fragen erhalten; der startende GM SHALL ausschließlich die erste Frage erhalten. Die Fragen SHALL bevorzugt im Foundry-Chat gestellt werden, sofern die Anonymität gewährleistet ist. Spielspaß SHALL weder abgefragt noch bewertet werden.

#### Scenario: Teilnahme
- **WHEN** eine beim Start online befindliche spielende Person die Auswertung öffnet
- **THEN** sieht sie beide Fragen mit je fünf Antwortmöglichkeiten und kann je eine Auswahl abgeben

#### Scenario: Spielleitung bewertet Welt-Impact
- **WHEN** die Spielleitung die Umfrage startet
- **THEN** erhält sie nur die Frage zum Einfluss auf die Spielwelt und ihre Antwort fließt in dessen Bewertung ein

#### Scenario: Offline Spieler
- **WHEN** eine spielende Person beim Start offline ist
- **THEN** erhält sie für diese Auswertung keine Fragen und wird nicht als ausstehende Teilnahme gezählt

#### Scenario: Alle haben geantwortet
- **WHEN** alle vorgesehenen online Spieler beide Antworten und der startende GM seine Impact-Antwort abgegeben haben
- **THEN** wird die Auswertung automatisch abgeschlossen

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
