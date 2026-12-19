## Context

Die lokale Ilaris-Installation meldet `14.2.1` in `system.json`. Laut `CHANGELOG.md` hat 14.0 auf Foundry 14 und native ActiveEffects umgestellt. 14.1 führte Pre-Effekte als Alpha, konfigurierbare Schadenstypen, Würfeldetails und Gunst ein. 14.2 erweiterte die Pre-Effekte zur Beta mit Stapelregeln, Widerstands- und Konzentrationsproben, Zonen und Beschwörungen. Das System-Changelog empfiehlt Synchronisierung oder Neuimport, damit bestehende Charaktere aktualisierte Zauber und Liturgien erhalten. 14.2 ergänzte außerdem zugeordnete, noch nicht erworbene Talente im Fertigkeitsdialog. 14.2.1 korrigiert das Installationspaket mit gebauten Kompendien, die Einzelzielwahl bei Zaubern, manuelle Ausweichwerte und die Schadensanzeige für Ignisphaero.

Der Vergleich von `scripts/dice/wuerfel.js`, `scripts/dice/skill-dialog-options.js`, `scripts/skills/dialogs/fertigkeit.js` und `docs/develop/hooks.md` im installierten System zeigt die konkreten Integrationspunkte. Das Modul fängt aktuell zwei Klickpfade im Heldenbogen ab und baut Talentliste, PW, Vorschau, Schips und Chatversand selbst. Sein lokaler V14-Fix nutzt bereits die Modusregistrierung, liest aber noch `core.rollMode`. Der Systemdialog nutzt `core.messageMode`, deutsche Anzeigenamen und die tatsächlichen Schlüssel der Registrierung, einschließlich `ic`, sofern registriert.

## Goals / Non-Goals

- Profane und freie Fertigkeiten aus dem Modul-Tab verhalten sich bei gleichen Eingaben wie auf dem Ilaris-Bogen. Der zusätzliche Aktionskontext bleibt im selben Dialog verfügbar.
- Die Systemintegration deckt die dokumentierten Proben-Hooks ab. Änderungen an Systemdateien, Weltdatenmigrationen, Kampf- und Zauberlogik sowie eine vollständige Überarbeitung des Effektetabs liegen außerhalb dieses Changes. Die modulinterne Prüfung des alten `core.rollMode` im Initiativedialog ist ein separater Befund.

## Decisions

### Systemdialog öffnen und Modulkontext pro Instanz ergänzen

Den dokumentierten Einstieg `openSkillDialog(actor, options)` verwenden. Für profane Proben die eingebettete Fertigkeits-ID explizit übergeben und den 14.2.1-Aufbau von `buildFertigkeitProbeDialogOptions`, `getOwnedSkillTalents` und `buildAssociatedTalentOptions` aus `scripts/dice/skill-dialog-options.js` wiederverwenden. Diese exportierten Helfer sind versionsgebundene Systemintegration. Sie liefern Kategorie, Attributziele, Situationen und Talentbesitz einschließlich konfigurierter Talentkompendien. Freie Fertigkeiten verwenden wie im System `stufe * 8 - 2`. Fehlende Fertigkeit melden, bevor der Dialog geöffnet wird. Bereits ans System delegierte Proben behalten ihr Routing. Das direkte Kopieren der System-Würfelroutine oder Überschreiben ihrer privaten Methoden würde künftige Regeländerungen erneut duplizieren.

`openSkillDialog` löst den dokumentierten, abbrechbaren `Ilaris.preSkillDialog`-Hook aus. Den zurückgegebenen Dialog nach erfolgreichem Öffnen gezielt erweitern. `null` bedeutet Abbruch. Das Modul verwaltet seinen Zustand pro konkreter Dialoginstanz. Ein beim Modulstart registrierter `Ilaris.postSkillRoll`-Listener verarbeitet ausschließlich zugeordnete Instanzen und höchstens einmal dieselbe gepostete Nachricht. Ilaris bleibt zuständig für Modifier-Resolver, Vorschau, Schips inklusive Pre-Hooks, Roll-Ergebnis und Chat. Die Modulkomponente hat keinen eigenen Würfelauslöser und registriert keine globale Dialog-Manipulation.

### Modulfelder und Ergebnisfolgen

Das Modul-Template enthält nur die Aktion, Schwierigkeit und Gegenstandsauswahl. JavaScript verwaltet deren Zustand, Die konkrete Dialoginstanz erhält die IAAS-Klasse. `styles/module.css` liefert die gemeinsamen Hell-/Dunkel-Farben. `styles/fertigkeit-dialog.css` gestaltet Rahmen, Eingaben, Vorschau und den Zusatzbereich. Die Schwierigkeit wird bei Änderungen vor der nächsten Vorschau und Ausführung an das vom System verwendete `success_val` übergeben. Initialwert ohne Kontext ist `null`. Material sammeln setzt 16 fest, Herstellung und Einkauf starten editierbar bei 16. Die erneute Vorschau wird über die normalen Eingabeereignisse des Dialogs angestoßen. In der Umsetzung zuerst bestätigen, dass der Anbau einen reinen `summaries`-Rerender sowie einen vollständigen Dialog-Rerender mit Eingaben und sauberer Listener-Bindung übersteht. Die Ergänzung wird bei Bedarf instanzbezogen und idempotent erneut eingebaut. Keine globalen Prototypänderungen.

Den Gegenstand und Kontext zur Probe im `Ilaris.preSkillRoll`-Pfad pro Dialog erfassen und erst beim passenden geposteten Ergebnis verwenden. Ein Abbruch hat keine Modul-Inventarfolge. Der ausgewählte Gegenstand wird wie bisher nach einem geposteten Wurf einmal verbraucht, auch bei Misserfolg. Bei erfolgreichem Material sammeln ohne Patzer bleibt die Auswahl aus den passenden Weltgegenständen und Weltkompendien mit optionaler Übernahme ins Inventar erhalten. Der bestehende Modul-Hook behält Felder einschließlich `rollMode` und wird beim bestätigten Wurf vor den Modul-Inventarfolgen ausgelöst. Das verschiebt ihn gegenüber der bisherigen Auslösung vor der Würfelauswertung.

## Risks / Trade-offs

- Der Systemdialog hat in 14.2.1 keine dokumentierte Einfügestelle für zusätzliche Felder und keinen dokumentierten Hook zum Anreichern seines Chat-Flavors. Die schmale Integration von Formularteil und `success_val` wird gegen 14.2.1 geprüft. Der native Chat zeigt Ergebnis und Schwierigkeit gemäß System. Modulkontext und Gegenstand bleiben im Dialog und Hook-Payload sichtbar. Die bisherigen zusätzlichen Chat-Textzeilen sind bei diesem Ansatz nicht Teil des nativen Flavors.
- Die lokale Hook-Doku nennt im Ergebnis `rollMode`, der 14.2.1-Code liefert `messageMode`. Die Modulkompatibilität übernimmt den tatsächlichen Wert aus `messageMode`. System-Hooks werden nur beobachtet und nicht erneut ausgelöst. Foundrys `Hooks.callAll` wartet nicht auf asynchrone Folgen. Fehler der Modulfolgen lokal behandeln. [Foundry-V14-Hooks](https://foundryvtt.com/api/v14/classes/foundry.helpers.Hooks.html)
- Frühere Ilaris-Versionen sind mit dieser Integration nicht validiert. Im Modulmanifest die System-Mindestversion deklarieren, um den unterstützten Stand klar zu machen. Foundry-Major-Version bleibt 14.
- Systemcode bleibt über die Ilaris-Abhängigkeit eingebunden. Bei der Umsetzung Modulcode wiederverwenden und keine Systemquellen kopieren.

## Testing Strategy

Mit `node:test` isolierte Kontext- und Ergebnisentscheidungen prüfen. Die System-E2E-Fälle `e2e-006` (Talentwahl, Würfel, Chatstandard) und `e2e-019` (freie Fertigkeit) als Referenz für einen manuellen Vergleich im Modul verwenden. Zusätzlich gleichzeitige Dialoge desselben Helden, Vorschau-Rerender, Schips-Veto, abgebrochene Probe, Inventarverbrauch und Materialgewinn prüfen. Für GM-, Blind- und Selbstwürfe die tatsächliche Sichtbarkeit in getrennten GM- und Spieler-Sitzungen kontrollieren.

## Migration Plan

Modul mit deklarierter Ilaris-Mindestversion 14.2.1 aktualisieren. Die Modulerweiterung erfordert keine Konvertierung von Actor-Daten. Zur Rückkehr das vorherige Modul-Release installieren. Die offenen Szenarien des Vorgänger-Changes zur Chat-Sichtbarkeit zusammen mit diesem Change ausführen und die überlappende Delta-Spezifikation vor Archivierung abstimmen.

## Open Questions

Für Apply wurde der Quellcodepfad geprüft. Die echte Testweltprüfung bleibt offen. Der Anbau verwendet `renderFertigkeitDialog` gemäß Foundrys `renderApplicationV2`-Vertrag und wird nur für registrierte Instanzen eingehängt. Ein Eingabeereignis am nativen Würfelmodus stößt die Vorschau an. Die Ilaris-Payloads aus Pre- und Post-Hook teilen in 14.2.1 das Objekt `modifiers` aus demselben Zustands-Snapshot. Ein instanzbezogener Wrapper um `_executeRoll` schützt die Schwierigkeit während der asynchronen Schips-Aktualisierung und verhindert doppelte Eingaben während des Wurfs. Die native Auswertung bleibt im System.

Beim ersten Apply-Schritt in einer Testwelt die Formular-Erweiterung mit Enter, Klickvorschau und erneutem Rendern verifizieren. Wenn `success_val` oder die Einfügestelle für 14.2.1 nicht zuverlässig nutzbar sind, das Design vor der weiteren Umsetzung aktualisieren.
