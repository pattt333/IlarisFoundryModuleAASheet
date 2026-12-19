## Context

Der bestehende `createItem`-Hook läuft auf verbundenen Clients; aktuell werden GM-Clients pauschal ausgeschlossen. Die Suche nutzt nur `ilaris-alternative-actor-sheet.nenneke_regeln-waffen`. Ilaris speichert ausgewählte Waffenpakete als JSON-Array in `game.settings.get('Ilaris', 'waffenPacks')`.

## Goals / Non-Goals

Unterstütze konfigurierte Welt-, System- und Modulkompendien gleichermaßen; ändere weder Ilaris noch bestehende Waffen oder ihre Daten rückwirkend. Das bestehende Verhalten für Helden und der Waffenbau-Dialog bleiben erhalten.

## Decisions

- Lies die aktuelle Einstellung bei jeder Erstellung und iteriere die eindeutigen IDs in ihrer konfigurierten Reihenfolge. Prüfe `game.packs.get`, Dokumenttyp und Berechtigung und lade `getIndex({fields: ['name', 'type']})`. Suche exakt nach Parameter und `fernkampfwaffe`. Bei mehreren Treffern gewinnt der erste in der Einstellung; protokolliere die Mehrdeutigkeit. Andere Pakete werden nicht als Fallback durchsucht.
- Unterscheide fehlende/fehlerhafte Konfiguration, nicht zugängliche Pakete und keinen Treffer. Überspringe einzelne fehlerhafte Pakete und melde Probleme ohne teilweise angelegte Verknüpfungen.
- Nur der aus dem Hook-Ereignis stammende Ersteller-Client verarbeitet die Aktion; verifiziere `userId === game.user.id`, aktive Berechtigung und Actor-Typ. Prüfe den bestehenden Link vor und nach asynchroner Suche erneut und sperre denselben Actor/Item lokal während der Bearbeitung. Ein vorher gelöschtes Item darf keine Fernkampfwaffe erzeugen. Das vermeidet mehrere Clients und wahrt GM-Unterstützung ohne neue Socket-Aufträge. Beim Apply Foundry-V14-Hook-Signatur und Berechtigungen gegen offizielle Dokumentation prüfen.
- Das Kopieren erfolgt über `CompendiumCollection.getDocument` und `Actor.createEmbeddedDocuments`; erstelltes Item und Nahkampfwaffe erhalten die bisherigen beidseitigen Flags. Bei Fehler nach Teilerstellung nur das durch diese Ausführung erzeugte Item nach validierter Zuordnung entfernen; Fehler transparent melden. Der `deleteItem`-Hook wird ebenfalls auf den auslösenden Client beschränkt und unterstützt GM; die rekursive Löschsperre und `weaponBuilderCreated` bleiben erhalten.

Foundry V14 dokumentiert `createDocument(document, options, userId)` als Ereignis auf allen verbundenen Clients; `userId` identifiziert den Auslöser. `CompendiumCollection` stellt `visible`, `getIndex` und `getDocument` bereit, Dokumente `createEmbeddedDocuments` und `deleteEmbeddedDocuments`. Quellen: [Hook](https://foundryvtt.com/api/v14/functions/hookEvents.createDocument.html), [CompendiumCollection](https://foundryvtt.com/api/v14/classes/foundry.documents.collections.CompendiumCollection.html), [Document](https://foundryvtt.com/api/v14/classes/foundry.abstract.Document.html).

## Risks / Trade-offs

- [Gleiche Namen] → Erste konfigurierte Quelle bestimmt die Vorlage; eine Warnung benennt die beteiligten Packs.
- [Ersteller-Client schließt während Suche] → Keine automatische Wiederholung; Hinweis und erneutes Hinzufügen ermöglichen Wiederherstellung.
- [Berechtigungen] → Fehlende Zugriffe nicht mit einem privilegierten Ersatzclient umgehen.

## Testing Strategy

Isolierte Node-Tests simulieren Settings, Packs und Dokumentgrenzen, insbesondere asynchrone Überschneidungen und Abbruchfälle. In einer dedizierten Foundry-V14-Testwelt GM und Besitzer gleichzeitig anmelden, jeweils eine Nahkampfwaffe aus einem konfigurierten Weltkompendium hinzufügen, beide Links und Kaskadenlöschung prüfen. Waffenbau-Dialog und nicht konfigurierte Packs gegenprüfen.

## Migration Plan

Keine Datenmigration. Vorhandene Verknüpfungen bleiben unverändert. Rücknahme betrifft nur die Such- und Hooklogik.

## Open Questions

Keine; die Reihenfolge der Ilaris-Einstellung ist die vorgeschlagene Priorität.
