## Why

Die automatische Fernkampfoption sucht bisher nur in einem fest verdrahteten Modulkompendium. Liegt die Waffe in einem von Ilaris konfigurierten Welt- oder Systemkompendium, wird sie trotz vorhandener Vorlage nicht gefunden.

## What Changes

- Die Suche berücksichtigt ausschließlich die in Ilaris ausgewählten Waffenkompendien, in konfigurierter Reihenfolge, und sucht nach exaktem Namen und Typ `fernkampfwaffe`.
- Die Erstellung funktioniert für berechtigte Spieler und Spielleitungen ohne Duplikate bei mehreren verbundenen Clients. Die Verknüpfung und das bestehende Löschverhalten bleiben erhalten.
- Nicht verfügbare Kompendien und fehlende oder mehrdeutige Treffer werden verständlich behandelt.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `fernkampfoption-auto-add`: Konfigurierte Quellen, eindeutige Client-Zuständigkeit und Behandlung mehrerer Treffer.

## Impact

- Modulweit: `module.js` nutzt den bestehenden `createItem`-Hook; `deleteItem` und der Waffenbau-Dialog behalten ihre bestehenden Verträge.
- Featurelogik: `scripts/utilities.js`, gegebenenfalls neuer Helfer `scripts/components/fernkampfoption.js`.
- Foundry `game.settings`, `game.packs`, Compendium-Indizes und Embedded-Document-APIs; keine Änderung am Ilaris-System.

## Testing Impact

Neue Node-Tests für mehrere konfigurierte Packs, Weltkompendien, fehlende Packs, gleiche Namen, Verknüpfung und gleichzeitige Clients. Ein Live-Test in Foundry V14 mit GM und Spieler überprüft Import, Dublettenschutz, beide Löschrichtungen und den bestehenden Waffenbau-Dialog.
