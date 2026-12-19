## Context

IAAS `scripts/utilities.js` arbeitet nur auf `actor.effects`, prüft `ownerTurns` und einen positiven Zähler und verarbeitet DOT unabhängig von der Phase. Der Szenenpfad ruft dieselbe Funktion pro Token auf. Die Modul-Hauptspec beschreibt noch die älteren Foundry-Felder `duration.turns` und `duration.rounds`.

Ilaris `scripts/effects/combat-turn-hooks.js` verarbeitet echte Kampfwechsel phasenweise und fasst Updates nach ihrem Dokument-Elternteil zusammen. Seine interne `planOwnerPhase`-Funktion setzt einen Kampfteilnehmer voraus und ist nicht exportiert. `expireEffect` ist exportiert, behandelt aber bei natürlichem Ablauf unter anderem die Detonation einer Zauberkugel. Die Wiederholungsfunktion für Kampfwechsel ist an den internen Kampfzustand gekoppelt. Zustandsquellen werden separat in `scripts/effects/status-conditions.js` geplant. Der ältere dort exportierte Reduktionshelfer überspringt deaktivierte Effekte nicht.

## Goals / Non-Goals

- Eine außerhalb des Kampfes bewusst ausgelöste Effektrunde mit nachvollziehbarer Zusammenfassung anbieten.
- Kampfrunden, Weltzeit, Konzentrationsproben, Ladungsverbrauch und die Darstellung im Effektreiter bleiben bei ihren bestehenden Abläufen.

## Decisions

### Umfang pro Klick

Verarbeite zuerst `turnStart`, danach `turnEnd`. Ein gewöhnlicher positiver `system.ilarisTiming.remaining`-Zähler sinkt nur in seiner konfigurierten Phase. Ermittle die zweite Phase nach Abschluss der ersten neu. Laufender Schaden wird mit Ilaris' vorhandener `IlarisActiveEffect.applyDotDamage` nur für berücksichtigte endphasige Effekte ausgelöst, auch bei deren letztem Zug. Unbegrenzte DOT-Effekte bleiben beim manuellen Schritt ausgenommen. Damit bleibt die Reichweite des bisherigen Knopfs auf zeitgebundene Effekte begrenzt.

Nutze dieselbe Dokumentherkunft wie beim System, einschließlich angewendeter Effekte und zeitgesteuerter Item-Effekte. Prüfe Elternteil, Berechtigung und Effektidentität vor der Mutation. Deaktivierte, unterdrückte und rein ladungsbasierte Effekte werden nicht verändert. Foundrys `duration` wird weder gelesen noch geschrieben: Sie kann weder eine Fortschaltung auslösen noch einen gültigen Ilaris-Zähler blockieren. Ilaris-Zustandsquellen laufen einzeln weiter. Nutze das Systemformat und die verifizierten Helfer für Quellen und Nachbrennen-Folgen. Manuelle Quellen bleiben erhalten. Bei einem gemischten Zustand mit unbekanntem Ablauf überspringe den gesamten Zustand und zeige den Grund an.

### Besondere Abläufe und laufende Kämpfe

Beschwörungen, Zauberkugeln, konzentrationsgebundene und körperliche Anstrengung betreffende Effekte sowie andere Effekte mit besonderer Beendigung werden in diesem Change nicht manuell fortgeschaltet. Melde passende übersprungene Effekte. Eine reine Löschung kann Systemfolgen umgehen. Ein Aufruf von `expireEffect` auf Verdacht kann dagegen Spielzustand oder Tokens verändern. Deshalb weder die Kampfphasenfunktion kopieren noch einen künstlichen Kampfwechsel auslösen.

Ein Actor in einem gestarteten Kampf ist für den manuellen Schritt gesperrt. Beim Szenenklick werden solche Actors übersprungen, weitere geeignete Actors der Szene werden verarbeitet. Ermittle den Kampfbezug anhand des tatsächlichen Actors, auch für synthetische Tokens. Autorisierungs- und Kampfprüfung erfolgen beim Einstieg und vor dem Schreiben.

### Gemeinsamer Schreibpfad

Sheet- und Szeneneinstieg verwenden denselben Dienst. Sheet-Aktion nur mit Besitz und bearbeitbarem Bogen, Szenenaktion nur für die Spielleitung. Dedupliziere anhand der Actor-UUID. Zwei verknüpfte Tokens teilen einen Actor, zwei unverknüpfte behalten ihre synthetischen Actors. Aktive manuelle Vorgänge pro Actor serialisieren beziehungsweise eine erneute überlappende Auslösung ablehnen. Beim Apply den dokumentierten Foundry-V14-Pfad für einen eindeutigen Schreibclient prüfen, damit GM und Besitzer denselben laufenden Schritt nicht parallel starten. Der Schreiber prüft auch den anfragenden Nutzer und den zulässigen Actor. Verwende keine ungeschützte Socket-Schreibanfrage.

Bündele gewöhnliche Zählerupdates und Abläufe pro Phase und Elternteil über `updateEmbeddedDocuments` und `deleteEmbeddedDocuments`. Halte Quellenänderungen und Abschlussfolgen in eindeutiger Reihenfolge. Einen Teilfehler mit bereits erledigten Schritten melden, niemals den ganzen Schritt automatisch erneut aufrufen. Nach einem in derselben Ausführung erkannten Fehler nach bereits angewandtem DOT oder Nachbrennen den Vorgang nicht stillschweigend neu starten. Beim Szenenschritt können unabhängige Actors nach einem Einzelfehler weiter verarbeitet werden.

### Verifizierte Integration (Foundry V14 / Ilaris 14.2.1)

Der Schreiber ist `game.users.activeGM`, andernfalls der von `getDesignatedUser` ermittelte aktive Besitzer. Ein entfernter Sheet-Auftrag benutzt `User.query` / `CONFIG.queries`; nutze ausschließlich den von Foundry im Handler übergebenen Benutzer, keine Identität aus der Anfrage. Der Szenenlauf wird lokal von der aktiven Spielleitung ausgeführt; eine zweite Spielleitung erhält einen Hinweis statt eines Schreibauftrags. Vor den einzelnen Schreiboperationen werden Schreiber, Besitzerrechte und Kampfteilnahme erneut geprüft. Bei Kontaktverlust gibt es keinen automatischen Wiederholungsversuch.

Ilaris 14.2.1 exportiert aus `status-conditions.js` das Lesen von Quellen sowie getrennte Wund- und Chat-Helfer. Der Ilaris-Planer hat keinen Effektfilter-Parameter, daher planen wir Quellen des zulässigen Actor-Effekts selbst. Eine Quelle läuft in ihrer gespeicherten Phase ab; nativer Standard für Nachbrennen ist `turnStart`. Bekannte Typen sind `manual`, `preEffect` und `nachbrennen`. Unbekannte Typen, Konzentrations-/Zonenquellen und Quellen, die mit einer unzulässigen Effektanwendung verbunden sind, sperren den gemischten Zustand. Für gewöhnliche Effekte sind nur unmarkierte oder bekannte, nicht besonders gebundene Systemtypen zulässig. Explizite Ablauf-, Beschwörungs-, Konzentrations- und Zonenmerkmale sowie Anstrengungs- und Vorteilseffekte bleiben unberührt.

- Referenz: [Foundry User.query](https://foundryvtt.com/api/v14/classes/foundry.documents.User.html#query), [CONFIG.queries](https://foundryvtt.com/api/v14/variables/CONFIG.queries.html), [Users](https://foundryvtt.com/api/v14/classes/foundry.documents.collections.Users.html), [Actor](https://foundryvtt.com/api/v14/classes/foundry.documents.Actor.html), [Document](https://foundryvtt.com/api/v14/classes/foundry.abstract.Document.html), [Combat](https://foundryvtt.com/api/v14/classes/foundry.documents.Combat.html).

### UI

Handlebars-Tooltips erklären „Eine Effektrunde außerhalb des Kampfes“. Die Sheet-Handler und der GM-Szenenknopf zeigen eine kurze Ergebnisrückmeldung mit verarbeiteten Actors, veränderten Effekten und Gründen für relevante Auslassungen. Bestehende Styles und Kartenklassifizierung bleiben erhalten.

## Risks / Trade-offs

- Die Systemhelfer sind versionsgebunden. Apply prüft ihre Verfügbarkeit auf dem deklarierten Mindeststand sowie Foundrys dokumentierte Schnittstellen. Sind sichere Zustandsabschlussfolgen auf einem unterstützten Stand nicht verfügbar, bleibt dieser Typ mit Hinweis beim System.
- Ein manueller Schritt ist kein Ersatz für die Encounter-Warteschlange und verspricht bei Client-Absturz keine transaktionale Wiederherstellung. Explizite Teilergebnisse vermeiden eine irreführende Erfolgsmeldung.

## Testing Strategy

Node-Tests mit simulierten Actor-, Item- und Effekt-Dokumenten prüfen Phasenplan, Ausschlüsse, Quellen, Zielauswahl und Fehler nach einem bereits angewandten Schaden. In Foundry V14 beide Einstiege, Berechtigungen und synthetische Actors prüfen. Gegen die Ilaris-Zugtests und Nachbrennen-/Beschwörungsfälle vergleichen. Prüfen, dass ein realer Kampfwechsel seine bestehende Verarbeitung genau einmal ausführt.

## Migration Plan

Keine Datenmigration. Vorhandene Ilaris-Zähler und Zustandsquellen werden gelesen. Die Hauptspec `effect-decrement` wird bei Archivierung auf den tatsächlichen manuellen Ablauf aktualisiert.
