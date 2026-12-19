## 1. Grundlagen

- [x] 1.1 Foundry-V14-Dokumentation für `createItem`, Nutzeridentität, `CompendiumCollection` und Embedded-Document-Operationen prüfen und Erkenntnisse in `openspec/changes/use-configured-weapon-compendiums/design.md` festhalten.

## 2. Unit Tests

- [x] 2.1 In `scripts/components/_spec_/fernkampfoption.spec.js` Tests für konfigurierte Welt- und Systempacks, exakten Namen/Typ, Reihenfolge, Duplikate, Fehler und gelöschte Nahkampfwaffe erstellen.
- [x] 2.2 In `scripts/components/_spec_/fernkampfoption.spec.js` GM-/Spielerereignisse, mehrere Clients, beidseitige Links, Teilfehler und Waffenbau-Ausnahme testen.

## 3. Implementierung

- [x] 3.1 In `scripts/components/fernkampfoption.js` Einstellung validieren, konfigurierte Kompendien durchsuchen und Ergebnisse einschließlich Mehrdeutigkeit zurückgeben.
- [x] 3.2 In `scripts/utilities.js` die Suche integrieren, Links und bereinigbare Teilerstellung absichern sowie `deleteLinkedWeapon` unverändert erhalten.
- [x] 3.3 In `module.js` die `createItem`- und `deleteItem`-Hooks auf den jeweils auslösenden berechtigten Client beschränken, GM unterstützen und die Waffenbau- und Rekursionsausnahmen bewahren.

## 4. E2E Tests und Validierung

- [ ] 4.1 In `openspec/changes/use-configured-weapon-compendiums/runtime-verification.md` Live-Tests in Foundry V14 mit GM und Spieler, konfiguriertem Weltkompendium, mehreren Clients, beiden Löschrichtungen und Waffenbau-Dialog dokumentieren.
- [x] 4.2 Node-Tests für `scripts/components/_spec_/fernkampfoption.spec.js`, `npm run lint`, `git diff --check` und `openspec validate use-configured-weapon-compendiums --strict` ausführen; Ergebnisse in `openspec/changes/use-configured-weapon-compendiums/runtime-verification.md` festhalten.
