## Why

Nach Abenteuern soll eine wiederverwendbare Lootbox Belohnungen aus der Preisliste bereitstellen. Die Auswirkung des Abenteuers, die Erfahrung der Gruppe und Gruppen-Vorteile sollen die Ausbeute beeinflussen, ohne zahlreiche manuell gepflegte Boxen zu benötigen.

## What Changes

- Ein GM startet eine anonyme Abenteuer-Auswertung mit zwei Single-Choice-Fragen zu Einfluss auf die Spielwelt und Zufriedenheit mit der eigenen Figur. Nur das Gruppenergebnis ist sichtbar; Spielspaß wird nicht abgefragt. Welt-Impact zählt stärker, als Ausgangspunkt doppelt so stark.
- Eine konfigurierte Item-Piles-Box verwendet beim Platzieren automatisch das zuletzt abgeschlossene Auswertungsergebnis und wird einmalig sowie für jede Platzierung unabhängig befüllt. Ohne abgeschlossenes Ergebnis wird nicht gewürfelt und die Spielleitung erhält einen Hinweis; eine manuelle Zuordnung ist nicht nötig.
- Die Gruppe wird über einen konfigurierten Actor-Ordner und den Typ `held` bestimmt. Die sechs Erfahrungsstufen reichen von keinem Vorteil über Unerfahrener Neuling, Hoffnungsvoller Jungheld, Kompetenter Abenteuerer und Angesehener Veteran bis Berühmter Held. Uneinheitliche oder mehrdeutige Zuordnungen erfordern eine GM-Entscheidung.
- Foundry-Zufallstabellen liefern mehrheitlich Materialien sowie Verbrauchsgüter wie Verbände, Dietriche und Tränke. Belohnungsstufe und Erfahrung beeinflussen Qualitäts- und Mengenchancen; konkrete Werte werden vor Implementierung gemeinsam festgelegt.
- Der Vorteil Lootgoblin bewirkt voraussichtlich einmal pro Gruppe eine zusätzliche, unabhängig gewürfelte Box; seine genaue Regel und Platzierung sind vor Implementierung zu bestätigen.
- Die Lootbox verwendet vorhandene separate Materialartikel der Qualitätsstufen MQ0 bis MQ5. Erstellung, Bepreisung und Import dieser Artikel erfolgen separat und sind nicht Teil dieses Changes.
- Kein KI-Dienst ist erforderlich. Das Feature benötigt ein aktives kompatibles Item Piles; fehlende Voraussetzungen werden verständlich gemeldet.

## Capabilities

### New Capabilities

- `adventure-reward-survey`: Anonyme Gruppenauswertung mit zwei Fragen und stärker gewichtetem Welt-Impact.
- `experience-scaled-lootboxes`: Einmalig befüllte Item-Piles-Kisten mit erfahrungsabhängigen Zufallsfunden und Gruppen-Vorteilen.

### Modified Capabilities

Keine.

## Impact

Modulweite Registrierung und Einstellungen in `module.js`; zu verifizierende Foundry-Hooks `createToken` beziehungsweise dokumentierter Item-Piles-Erstellungshook für das Platzieren, sowie dokumentierte Berechtigungs- und Kommunikationsschnittstellen für die Umfrage. Featurelogik in `scripts/components/lootbox-rewards.js`, `scripts/components/adventure-survey.js`, `scripts/apps/adventure-survey-dialog.js`. UI in `templates/apps/adventure-survey-dialog.hbs`, `styles/adventure-survey-dialog.css`, Stylesheet-Registrierung in `module.json`. Bestehende Ilaris- und Item-Piles-Dateien, die Preisliste und der Preislistenimport bleiben unverändert.

## Testing Impact

Node-Tests für Erfahrungszuordnung, Gruppenvorteil, Antworten, Gewichtung, Wahrscheinlichkeitsgrenzen, Auswahl vorhandener MQ0–MQ5-Artikel, Wiederholungen und fehlende Quellen. Foundry-V14-Live-Test mit kompatiblem Item Piles, GM und mindestens zwei Spieler-Clients, isolierten Actoren, Kisten, Tabellen und Testkompendium: Umfrage, Datenschutz, Szenenplatzierung, unabhängige Lootboxen, gleichzeitige Aktionen, fehlende Module und Qualitätsdaten nach Entnahme. Bestehende E2E-Infrastruktur ist zu prüfen und nur bei real vorhandenem gemeinsamem Setup wiederzuverwenden; kein automatisches Produktionsexperiment.
