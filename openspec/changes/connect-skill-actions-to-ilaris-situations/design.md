## Context

Der lokale Ilaris-Stand ab `ec13bf1f` rendert konfigurierte Situationen als Checkboxen oder als Radios einer exklusiven Gruppe. Die Auswahl wird beim Wurf aus sichtbaren, markierten Formularfeldern gelesen. Die native Vorschau blendet Situationen ohne passenden Modifikator aus. Ein Eintrag in den Welteinstellungen allein reicht deshalb für „Material sammeln“ nicht aus.

## Goals / Non-Goals

- Eine Situationsauswahl für Systemmodifikatoren und IAAS-Aktionsregeln. Schwierigkeit, Materialauswahl, Gegenstandsverbrauch und IAAS-Design bleiben erhalten.
- Weltkonfiguration und Veröffentlichung der Situationen bleiben bei Ilaris. Der Change ergänzt keine neuen Belohnungen, Herstellungs- oder Kaufautomatik.

## Decisions

### Situationsschlüssel in der Welt zuordnen

Die Spielleitung legt „Material sammeln“ und „Gegenstand herstellen“ in den Ilaris-Einstellungen an. „Gegenstand einkaufen“ kann zusätzlich zugeordnet werden. Die Modul-Welteinstellung `skillActionSituations` unter `ilaris-alternative-actor-sheet` bietet die vorhandenen Ilaris-Situationen per Namen zur Auswahl an und speichert ihre Schlüssel. Umbenennungen bleiben damit stabil. Doppelte Zuordnungen beim Speichern ablehnen. Gelöschte Schlüssel sind inaktiv und werden in der Konfiguration als fehlend angezeigt. Die Einrichtung empfiehlt für die Aktionssituationen eine gemeinsame exklusive Gruppe. Andere Situationen bleiben frei kombinierbar.

Die Aktionsregel wird aus der direkt gewählten Situation bestimmt. Von Ilaris eingeschlossene Situationen gelten weiterhin für Systemmodifikatoren. Für IAAS lösen sie allein weder Schwierigkeit noch Belohnung aus. Sind trotz exklusiver Gruppe mehrere zugeordnete Situationen direkt aktiv, wird der Wurf mit einer verständlichen Aufforderung zur Korrektur vor Schips-, Chat- und Inventarfolgen abgebrochen. Eine Welt ohne Zuordnung kann normal würfeln. Für Systemstände ohne konfigurierbare Situationsfelder bleibt der bisherige Aktions-Selektor als Kompatibilitätspfad erhalten, solange kein veröffentlichter Mindeststand mit der Funktion feststeht.

### Native Felder und stabiler Zustand pro Wurf

Im geprüften lokalen Systemstand gibt es keinen Hook vor der Berechnung, der den Relevanzfilter erweitern kann. Die Anbindung umschließt deshalb `_updateSituationVisibility` ausschließlich an der erweiterten Instanz und synchronisiert direkt nach dem nativen Filter. Die neue Integration prüft die registrierte Ilaris-Welteinstellung und die Sichtbarkeitsmethode. Die Modul-Mindestversion bleibt 14.2.1, da der ältere Stand den Kompatibilitätspfad behält.

IAAS hält nur die gemappten Aktionszeilen seiner eigenen Dialoginstanz auch ohne passenden Effekt sichtbar. Zuerst eine System-Erweiterungsstelle suchen. Falls 14.2.1 nur den vorhandenen DOM-/Instanzpfad bietet, die Sichtbarkeit unmittelbar nach Ilaris’ Sichtbarkeitsfilter und vor dem Lesen der Auswahl wiederherstellen. Eine erst nach der Zusammenfassung vorgenommene Korrektur reicht für dieselbe Vorschau nicht. Andere Ilaris-Situationen behalten ihren Filter und ihre Modifikatorlogik.

Den effektiven Aktionskontext und `success_val` vor der nativen Vorschau und unmittelbar vor der nativen Ausführung aus derselben Auswahl ableiten. Bei Material sammeln gilt fest 16. Bei Herstellen und Einkauf ist die Schwierigkeit editierbar, mit Vorgabe 16. Beim Wechsel zu einer ungebundenen Situation wird die IAAS-Schwierigkeit aus der Vorschau entfernt. Beim Start des Wurfs Aktion, Schwierigkeit und Gegenstand festhalten. Änderungen während des Wurfs gelten für die nächste Probe. Den bestehenden Pre-/Post-Hook und die Deduplizierung pro Chatnachricht wiederverwenden.

### Formular und Inventar

Auf unterstützten Systemständen rendert das Modul-Template nur Schwierigkeit und „Benutzter Gegenstand“ als Zusatzfelder. Die Materialauswahl bleibt eine separate Folge eines erfolgreichen Wurfs. Die bestehenden Suchquellen, Namensfilter und Übernahme bleiben erhalten. Einen ausgewählten Inventargegenstand einmal je geposteter Probe verbrauchen, unabhängig von Situation oder Ergebnis. Abbruch, Schips-Veto allein, Wiederholungs-Hook und Materialauswahl getrennt prüfen. Das IAAS-Farbschema gilt für native Situationsfelder und Zusatzfelder. Das Modul verändert nur seine erweiterten Dialoginstanzen.

## Risks / Trade-offs

- Der lokale Versionsstring unterscheidet den neuen Funktionsstand nicht. Eine Laufzeitprüfung der Felder und Einstellungsstruktur schützt den alten Installationsstand. Änderungen an Ilaris-Selektoren und Render-Reihenfolge müssen gegen beide Pfade getestet werden.
- Der Vorgänger-Change beschreibt ein zusätzliches Aktions-Dropdown. Seine Deltas zuerst übernehmen oder vor gemeinsamer Archivierung zusammenführen, damit die endgültige Hauptspec die native Auswahl als Normalfall festhält.

## Testing Strategy

Mit `node:test` die reine Zuordnung und Schwierigkeit prüfen. In Foundry native Einzel- und Gruppenauswahl, Zurücksetzen, einen vollständigen und einen Vorschau-Rerender und das Würfeln direkt nach dem Umschalten testen. Materialgewinn und Inventarverbrauch anhand der vorhandenen Vorgänger-Szenarien prüfen. Einen Systemdialog ohne IAAS-Anbau sowie Hell und Dunkel als Regression abdecken.
