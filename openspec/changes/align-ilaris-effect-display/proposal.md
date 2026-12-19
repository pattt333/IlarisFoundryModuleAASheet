## Why

Ilaris zeigt Dauerart, Restdauer, Ladungen und Herkunft mit Filtern an. Die IAAS-Karten lesen bislang direkt aus `actor.appliedEffects` und zeigen für viele Effekte ohne `ownerTurns` ein Unendlich-Symbol. Die Systeminformationen sollen auch in den alternativen Bögen sichtbar sein.

## What Changes

- Der Heldenbogen erhält die Ilaris-Filter Alle, Temporär und Dauerhaft mit Zählern, Herkunft, Suche und Zurücksetzen oberhalb des IAAS-Kartenrasters.
- Beide Bögen zeigen temporäre Effekte vor dauerhaften. Karten zeigen Restdauer, Ladungen und Herkunft sowie bei Nachbrennen die verbleibenden eigenen Züge. IAAS-Stapel bleiben von Ilaris-Ladungen unterscheidbar.
- Der Heldenbogen bietet die native Aktion „Neuer Effekt“. Karten bieten bei passenden Effekten die native Befreiungsprobe. Effektbibliothek, Stapelaktionen, Zeitknopf und Hell-/Dunkel-Design bleiben erhalten. Die Kreaturenansicht bleibt kompakt.
- Vorteilseffekte werden anhand ihres übergeordneten Vorteil-Items oder des Ilaris-Herkunftsflags erkannt. Ihre Karten zeigen „Vorteil“ und schützen den Effekt vor direktem Bearbeiten, Löschen und Stapeln.
- `+/−` und automatisches Stapeln per Drop sind auf eindeutig erkannte, kompatible IAAS-Stapel beschränkt. Ein Name mit „Stack“ oder ein gleicher Name reicht dafür nicht aus.
- Die Zeitfortschaltung und der automatische Ablauf von Effekten liegen außerhalb dieses Anzeige-Changes.

## Capabilities

### New Capabilities

- `effect-display` beschreibt Karteninformationen und Filter im alternativen Heldenbogen.

### Modified Capabilities

- `creature-sheet` verwendet dieselben aufbereiteten Kartendaten und dieselbe Sortierung im Kampf-Tab.
- `stack-effects` grenzt die Erkennung und Mutation von IAAS-Stapeln gegenüber Ilaris- und Item-Effekten ab.

## Impact

- Feature-Änderung an `scripts/sheets/alternative-actor-sheet.js`, `scripts/sheets/alternative-creature-sheet.js`, `scripts/components/effect-card-data.js`, `templates/sheets/character/tabs/effects-tab.hbs`, `templates/sheets/npc/tabs/creature-kampf-tab.hbs`, `templates/components/effect-card.hbs`, `styles/effect-card.css` und bei Bedarf `styles/creature-sheet.css`.
- Die Bögen verwenden geerbte Ilaris-Aktionen und AppV2-Kontextmethoden. Es kommen keine globalen Foundry-Hooks hinzu.
- `scripts/utilities.js` und die vorhandenen Sheet-Handler prüfen die Stapelberechtigung auch bei der Ausführung einer Aktion.

## Testing Impact

- Node-Tests für die Zusammenführung von Ilaris-Zeilen und IAAS-Kartendaten ergänzen. Stapelzahl, Ladungen und unterschiedliche Dauerarten getrennt prüfen.
- Vorteil ohne Herkunftsflag, namensgleichen Systemeffekt, gültigen Legacy-Stapel und die Ablehnung direkter Mutationsversuche abdecken.
- Die Systemfälle `e2e-055` (Filter), `e2e-043` (Nachbrennen) und `e2e-045` (Befreiung) dienen als Referenz. Die Modulprüfung braucht eine V14-Testwelt mit GM und Spieler, einem Helden und einer Kreatur sowie Effekten mit Laufzeit, Ladungen, Vorteil, Nachbrennen, Befreiungsprobe und IAAS-Stapeln.
