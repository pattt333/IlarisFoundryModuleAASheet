## Why

IAAS zieht bei „Zeit vorrücken“ bisher pauschal einen eigenen Zug ab und löscht abgelaufene Effekte direkt. Ilaris verarbeitet inzwischen Zugphasen, Zustandsquellen und besondere Ablaufaktionen. Eine manuelle Fortschaltung soll diese Regeln respektieren und verknüpfte Actors nur einmal pro Szenenaktion verarbeiten.

## What Changes

- Definiere „Zeit vorrücken“ als eine manuelle Effektrunde außerhalb eines laufenden Kampfes. Zugbeginn und Zugende werden in dieser Reihenfolge verarbeitet, ohne Kampf oder Weltuhr zu bewegen.
- Berücksichtige gewöhnliche Ilaris-Effekte mit Laufzeit in eigenen Zügen und zeitgebundene Zustandsquellen. Ignoriere Foundrys eigenes Dauerfeld. Laufender Schaden greift nur am Zugende. Deaktivierte, unterdrückte und reine Ladungseffekte bleiben unverändert.
- Überspringe Effekte mit besonderem Systemablauf wie Beschwörungen, Zauberkugeln und körperliche Anstrengung mit einem Hinweis. Der manuelle Knopf soll diese Abläufe erst unterstützen, wenn es dafür einen geeigneten Systempfad außerhalb des Kampfes gibt.
- Behalte die Knöpfe am Helden- und Kreaturenbogen sowie den GM-Szenenknopf. Verknüpfte Tokens desselben Actors zählen einmal, unverknüpfte Token-Actors einzeln. Zeige an, was verarbeitet oder übersprungen wurde.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `effect-decrement` beschreibt die manuelle Effektrunde, ihre Grenzen und die Szenenverarbeitung.

## Impact

- `scripts/utilities.js` ersetzt den bisherigen Zeitpfad durch einen gemeinsamen Dienst in `scripts/components/effect-time-advance.js`. Die Sheet-Handler in `scripts/sheets/alternative-actor-sheet.js` und `scripts/sheets/alternative-creature-sheet.js` sowie der bestehende `getSceneControlButtons`-Hook in `module.js` verwenden dieselbe Logik.
- Die Hinweise am Zeitknopf in `templates/sheets/character/tabs/effects-tab.hbs` und `templates/sheets/npc/tabs/creature-kampf-tab.hbs` erklären den manuellen Schritt. Keine neuen Kampf-Hooks. Der Karten- und Filter-Change `align-ilaris-effect-display` hat keine fachliche Abhängigkeit zu diesem Change.

## Testing Impact

- Node-Tests für Phasen, Effektfilter, Zustandsquellen, Actor-Deduplizierung, Berechtigungen und Teilfehler.
- Foundry-V14-Testwelt mit GM und Besitzer, zwei verknüpften Tokens, zwei synthetischen Actors und einem nicht beteiligten Actor. Ilaris `e2e-043` und `e2e-034` liefern Referenzfälle für Nachbrennen und Beschwörungen. Einen laufenden Kampf und beide Knopfvarianten abdecken.
