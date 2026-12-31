## Context

Das aktuelle Sheet hat die Blätter `Alchemie und Tränke` (gid 143035513) und `Ausrüstung und Gegenstände` (gid 1452306482). Google-CSV-Export liefert derzeit lesbare Daten und CORS-Header, aber Foundry-CSP und künftige Zugriffsrechte müssen live geprüft werden. `gegenstand` unterstützt `system.preis`, `system.gewicht` und `system.text`; weitere Quellwerte werden strukturiert als Modul-Flag gesichert. `system.text` kann als HTML gerendert werden, daher externe Texte immer escapen.

## Goals / Non-Goals

GM-gesteuerte Vorschau und bestätigter Sheet-Abgleich, Herkunftsflag und ausdrücklich ausgewählte Löschung. Keine stillen Löschungen, keine Waffen-/Rüstungsänderungen, keine Cloud-Anmeldung, kein automatisches Überschreiben unmarkierter Items und keine Änderungen an Actor-Kopien oder Sheet.

## Decisions

Die App liest die beiden als Konstanten konfigurierten Tab-IDs aus einer einstellbaren Spreadsheet-ID über `https://docs.google.com/spreadsheets/d/<id>/export?format=csv&gid=<gid>`; HTML, fehlgeschlagene oder leere CSV und fehlende Pflichtspalten sind Fehler. CSV muss Quotes, Zeilenumbrüche und Dezimalkommas korrekt behandeln. Ist ein Blatt unlesbar oder sind Zeilen ungültig/mehrdeutig, wird die gesamte Vorschau nicht angewendet. Keine Geheimnisse, Tokens oder Weitergabe an Dritte.

Identität ist Sheet-ID + Tab-ID + exakter Name + `gegenstand`; Flag `flags.ilaris-alternative-actor-sheet.sheetSync` enthält diese Werte und originalen strukturierten Datensatz. Duplikate im Sheet oder mehrfach markierte Ziel-Items sind Konflikte, keine Lösch- oder Updatekandidaten; unmarkierte gleichnamige Items nicht automatisch übernehmen oder überschreiben. Herkunft muss auch bei Updates übereinstimmen. Andere Sheet-IDs und andere Packs bleiben unberührt.

Das Modul mappt Name, Kosten und Gewicht in native Felder, Beschreibung/Regeltext/Hohe Qualität als geescapedes `system.text` und Material in vorhandenes crafting-Flag; sämtliche Originalspalten bleiben in sheetSync erhalten. Beschreibungen stellen keine automatisch ausführbaren Effekte dar. Updates ändern nur diese gemanagten Felder und bewahren `quantity`, Bild, Effekte und sonstige Flags. Werte der Vorschau inklusive Änderungen und Quelle werden gezeigt.

Vor Anwenden wird nach ausdrücklicher Auswahl erneut gelesen und ein identischer Snapshot verlangt; sowohl Pack als auch Dokumente sind vor jeder Aktion auf Rechte, Sperre und unveränderten Ausgangsstand zu überprüfen. Nur bestätigte Löschkandidaten mit korrekter Herkunft löschen, unerwartete Abweichungen abbrechen und Fehler melden. Vorschau allein schreibt nie. Netzfehler dürfen nie als leeres Sheet gelten. Diese Maßnahmen mindern, aber beweisen nicht Vollständigkeit von Google-Antworten; daher Vorschau und ausdrückliche Auswahl zwingend.

Foundry-V14 `CompendiumCollection.getDocuments`, `Document.update/delete` und `Item.create` gemäß offizieller API; AppV2 + HBS getrennt, bestehendes Farbschema und Settings-Menü. Keine Änderung des bestehenden Markdown-Importpfads.

## Risks / Trade-offs

- [Freigegebene Sheet-Daten als HTML] → escapen und nur Text rendern.
- [Veränderte Quellen und Löschung] → beide Quellen vollständig prüfen, Snapshots vergleichen, nur explizite Auswahl und passendes Flag.
- [CORS, CSP, Offline oder private Freigabe] → verständlicher Fehler, keine Änderungen; Liveprüfung in Foundry erforderlich.

## Testing Strategy

Node-Tests mit `node:test` und künstlichen Daten; Mock-Aufrufe auf echte Compendium-Dokumente. Live-Test nur in isolierter Foundry-Welt mit GM und Spieler; bestehende Module und Markdown nicht verändern.

## Migration Plan

Unmarkierte existierende Items bleiben unberührt und werden als Konflikte gemeldet; keine automatische Übernahme oder Massenlöschung. GM kann separat über gewünschte Migration entscheiden.
