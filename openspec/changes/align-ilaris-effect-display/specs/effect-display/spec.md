## ADDED Requirements

### Requirement: Heldenbogen filtert Effektkarten nach Ilaris-Regeln

Der alternative Effektreiter SHALL die Karten in stabiler Ilaris-Reihenfolge mit temporären Effekten zuerst anzeigen. Er SHALL die Filter Alle, Temporär und Dauerhaft mit Gesamtzählern sowie Herkunftsfilter, Suche nach Name oder Herkunft und Zurücksetzen anbieten. Der Filterzustand SHALL pro geöffnetem Bogen gelten.

#### Scenario: Effekte nach Dauerart und Herkunft filtern

- **WHEN** ein Nutzer „Temporär“ und eine Herkunft auswählt und einen Suchbegriff eingibt
- **THEN** nur passende Karten erscheinen, die Segmentzähler beziehen sich auf den unfiltrierten Bestand und kein Effekt wird verändert

#### Scenario: Filter zurücksetzen

- **WHEN** der Nutzer die Filter zurücksetzt
- **THEN** alle Karten erscheinen wieder in der Ilaris-Reihenfolge

### Requirement: Effektkarten unterscheiden Dauer, Ladungen und Stapel

Die gemeinsame IAAS-Karte SHALL Herkunft und verfügbare Ilaris-Angaben zu Restdauer, Ladungen und Zustandsquellen darstellen. Das Symbol unbegrenzter Dauer SHALL auf von Ilaris als dauerhaft eingestufte Effekte beschränkt sein. Vorhandene IAAS-Stapelanzeige und Stapelaktionen SHALL separat erhalten bleiben.

#### Scenario: Effekt mit Ladungen

- **WHEN** Falkenauge mit verbleibenden Ladungen und ohne Rundendauer angezeigt wird
- **THEN** die Karte erscheint als temporär und zeigt die Ladungsangabe ohne Unendlich-Symbol

#### Scenario: Nachbrennen und IAAS-Stapel

- **WHEN** ein Bogen Nachbrennen und einen IAAS-Stack-Effekt anzeigt
- **THEN** Nachbrennen zeigt die verbleibenden eigenen Züge mit Regelhinweis und der Stack-Effekt behält seine eigenständige Stapelanzeige und Bedienung

### Requirement: Effektkarten bieten die passenden Ilaris-Aktionen an

Der Heldenbogen SHALL berechtigten Nutzern „Neuer Effekt“ anbieten. Karten mit einer Ilaris-Befreiungsprobe SHALL berechtigten Nutzern die vorhandene native Aktion anbieten. Effektbibliothek und „Zeit vorrücken“ SHALL in ihrem bisherigen Berechtigungsumfang verfügbar bleiben.

#### Scenario: Effekt mit Befreiungsprobe

- **WHEN** ein berechtigter Nutzer bei einem entsprechenden Effekt „Befreiungsprobe“ auslöst
- **THEN** Ilaris öffnet die native Probe für genau diesen Effekt

### Requirement: Vorteilseffekte sind im Effektraster geschützt

Beide Bögen SHALL Effekte eines Vorteil-Items oder mit Ilaris-Herkunftsflag für Vorteile als „Vorteil“ anzeigen. Die Einstufung SHALL auch für die Herkunftsfilterung gelten. Vorteilseffekte SHALL im Raster keine direkte Bearbeitungs-, Lösch- oder Stapelaktion anbieten. Item-Effekte SHALL keine direkte Lösch- oder Stapelaktion im Raster anbieten. Die Handler SHALL dieselben Grenzen beim Ausführen prüfen.

#### Scenario: Vorteil ohne Herkunftsflag

- **WHEN** ein angewendeter Effekt an einem Vorteil-Item hängt und kein Herkunftsflag trägt
- **THEN** die Karte zeigt „Vorteil“ mit Schutzhinweis, der Herkunftsfilter findet sie und direkte Modulaktionen ändern den Effekt nicht
