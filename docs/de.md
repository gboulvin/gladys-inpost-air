# InPost Air

Luftqualität, gemessen von den Sensoren der InPost-Paczkomaten: PM2,5, PM10, Temperatur, Luftfeuchtigkeit und Luftdruck. Die Daten stammen aus der öffentlichen InPost-Points-API (online, nur Polen): kein InPost-Konto und kein API-Schlüssel nötig.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **InPost Air** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie den Code jedes Paczkomaten ein (z. B. `POZ243M`), durch Kommas getrennt. Nur Paczkomaten mit Luftsensor liefern Daten: Mit **Paczkomat testen** prüfen Sie einen Code. Außerdem stellen Sie das Aktualisierungsintervall (60 s bis 1 h) und die Warnschwellen für PM2,5 / PM10 in µg/m³ ein (Standard 25 und 50).

## Geräte

Jeder Paczkomat wird zu einem Gerät (`InPost Paczkomat <Code>`) mit PM2,5, PM10, Temperatur, Luftfeuchtigkeit und Luftdruck samt Verlauf. Starten Sie im Tab **Geräte** der Integration die Suche und erstellen Sie die Geräte.

## Szenen und Dashboards

- **Auslöser** _Luftqualitäts-Warnung_: feuert einmal, wenn PM2,5 oder PM10 die Schwelle überschreitet (Filter: Paczkomat und Schadstoff; Variablen: Schadstoff, Wert, Schwelle, Code).
- **Aktion** _Luftdaten aktualisieren_: liest einen Paczkomaten sofort; Ausgaben PM2,5, PM10, Temperatur und Luftqualitätsstufe.
- **Widget** _Luftqualität eines Paczkomaten_: PM2,5, PM10 und Temperatur live, mit Aktualisieren-Knopf.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-inpost-air/issues).
