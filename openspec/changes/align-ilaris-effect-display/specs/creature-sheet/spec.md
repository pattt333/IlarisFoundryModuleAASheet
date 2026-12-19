## MODIFIED Requirements

### Requirement: Kampf tab shows effects, weapons, and spells

Der Kampf-Tab SHALL aktive Effekte als kompaktes Raster gemeinsamer IAAS-Karten in Ilaris-Reihenfolge mit temporären Effekten zuerst anzeigen. Die Karten SHALL dieselben Informationen zu Dauer, Ladungen und Herkunft wie im Heldenbogen bereitstellen. Die Kampfansicht SHALL ohne zusätzliche Filterleiste auskommen. Angriffe und Waffen SHALL als flache Liste mit Werten und Würfelaktionen erscheinen. Zauber und Liturgien SHALL bei einer zaubernden Kreatur sichtbar sein. Die Inhalte SHALL ohne Akkordeons erreichbar sein.

#### Scenario: Viewing Kampf tab

- **WHEN** der Kampf-Tab einer Kreatur mit temporären und dauerhaften Effekten geöffnet wird
- **THEN** temporäre Karten stehen zuerst und Effekte, Waffen sowie gegebenenfalls Zauber und Liturgien sind direkt sichtbar

### Requirement: Creature sheet uses shared components

Der Kreaturenbogen SHALL die gemeinsamen Komponenten für Lebensenergie, Energieressourcen und Effektkarten des Heldenbogens wiederverwenden.

#### Scenario: Effect card rendering

- **WHEN** eine Kreatur aktive Effekte hat
- **THEN** die Effekte erscheinen über `templates/components/effect-card.hbs` in einem kompakten Raster, dessen Karten mit ihren Inhaltszeilen wachsen
