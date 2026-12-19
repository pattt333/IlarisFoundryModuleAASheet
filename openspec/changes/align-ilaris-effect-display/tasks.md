## 1. Effektaufbereitung und Filter

- [x] 1.1 Systemhelfer, Kontextfelder und geerbte Aktionen für den unterstützten Ilaris-Stand prüfen. Bei Abweichungen die Entscheidung in `openspec/changes/align-ilaris-effect-display/design.md` festhalten.
- [x] 1.2 In `scripts/components/effect-card-data.js` vorbereitete Systemzeilen mit IAAS-Kartendaten anhand der Effekt-ID verbinden.
- [x] 1.3 In `scripts/sheets/alternative-actor-sheet.js` den Part `effects` an die Ilaris-Filteraufbereitung und die Kartenprojektion anbinden. Erneuten Render und Fokus berücksichtigen.
- [x] 1.4 In `scripts/sheets/alternative-creature-sheet.js` die sortierten Systemzeilen für die gemeinsame Karte aufbereiten.

## 2. Karten und Darstellung

- [x] 2.1 In `templates/sheets/character/tabs/effects-tab.hbs` die Filterleiste, Zähler, Leerzustände und „Neuer Effekt“ ergänzen. Effektbibliothek und Zeitknopf erhalten.
- [x] 2.2 In `templates/components/effect-card.hbs` Herkunft, Laufzeit, Ladungen, Regelhinweise und Befreiungsprobe darstellen. Stapelbedienung sowie vorhandene Bearbeitungs- und Löschpfade erhalten.
- [x] 2.3 In `templates/sheets/npc/tabs/creature-kampf-tab.hbs` die sortierte Kartenliste ohne Filterleiste rendern.
- [x] 2.4 In `styles/effect-card.css` und bei Bedarf `styles/creature-sheet.css` Filter und Karten mit den vorhandenen IAAS-Farbvariablen gestalten und Umbrüche bei schmalen Bögen absichern.

## 3. Unit Tests

- [x] 3.1 In `scripts/components/_spec_/effect-card-data.spec.js` ID-Zuordnung, Systemreihenfolge, Restdauer, null verbleibende Ladungen, Stapel und unveränderte Eingabedaten prüfen. Den Test mit `node --test scripts/components/_spec_/effect-card-data.spec.js` ausführen.
- [x] 3.2 In `scripts/components/_spec_/effect-card-data.spec.js` Vorteil ohne Herkunftsflag, fremde Namensgleichheit, kompatible Legacy-Vorlagen und Systemeffekte mit Ladungen oder Zustandsquellen testen. Ablehnung von Mutationen zusätzlich in `scripts/components/_spec_/effect-stack-actions.spec.js` mit gemockten Effektdokumenten prüfen.

## 4. E2E Tests

- [ ] 4.1 Die Delta-Szenarien zum Filtern und Zurücksetzen im Heldenbogen anhand von Ilaris `e2e-055` prüfen. Zwei geöffnete Heldenbögen, Suche nach Herkunft, Fokus nach erneutem Render und unveränderte Effektdokumente abdecken.
- [ ] 4.2 Die Delta-Szenarien zu Falkenauge, Nachbrennen, IAAS-Stapeln und Befreiungsprobe in beiden Bögen in Hell und Dunkel prüfen. Erstellen, Berechtigungen, Effektbibliothek und Zugang zum Zeitknopf ebenfalls prüfen. Ilaris `e2e-043` und `e2e-045` für die Systemabläufe heranziehen.
- [x] 4.3 `npm run lint`, `git diff --check` und die strikte OpenSpec-Validierung ausführen. Bestehende Lintbefunde gesondert dokumentieren.
- [ ] 4.4 Die Delta-Szenarien zum Vorteilsschutz und IAAS-Stapeln in beiden Bögen prüfen. Vorteil ohne Flag, gleichnamigen Fremdeffekt, `+/−`, Drop und das Limit von fünf abdecken.

## 5. Schutz der Effektaktionen

- [x] 5.1 In `scripts/components/effect-card-data.js` geschützte Herkunft und gültige IAAS-Stapel zentral ermitteln. Belegte Legacy-Definitionen in `openspec/changes/align-ilaris-effect-display/design.md` dokumentieren.
- [x] 5.2 In `scripts/utilities.js` dieselbe Prüfung für Erhöhung und automatische Zusammenführung anwenden. Neue IAAS-Stapel kennzeichnen. Gleichnamige Fremdeffekte beim Drop unverändert lassen.
- [x] 5.3 In `scripts/sheets/alternative-actor-sheet.js` und `scripts/sheets/alternative-creature-sheet.js` direkte Bearbeitung, Löschung und Stapeländerung am aktuellen Dokument prüfen. Erlaubte Systemaktionen an Ilaris delegieren.
- [x] 5.4 In `templates/components/effect-card.hbs` Vorteilsschutz und `+/−` aus den aufbereiteten Berechtigungen rendern.

Die Node-Tests und die Handlebars-Vorkompilierung sind bestanden. Der vollständige Repository-Lint meldet bestehende Verstöße. Die neue Effektlogik und ihre Tests sind lintfrei. Die Aufgaben 4.1, 4.2 und 4.4 bleiben offen, da keine lokale Foundry-Testwelt erreichbar war. Die Effektbibliothek bleibt über den vorhandenen Einstieg zugänglich, sofern der Pack in der Welt verfügbar ist.
