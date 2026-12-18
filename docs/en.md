# InPost Air

Air quality measured by InPost Paczkomat sensors: PM2.5, PM10, temperature, humidity and pressure. Data comes from the public InPost points API (online, Poland only): no InPost account and no API key.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **InPost Air** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the code of each Paczkomat to follow (e.g. `POZ243M`), separated by commas. Only lockers equipped with an air sensor return data: use the **Test a parcel locker** button to check a code. You can also set the refresh interval (60 s to 1 h) and the PM2.5 / PM10 alert thresholds in µg/m³ (defaults 25 and 50).

## Devices

Each locker becomes one device (`InPost Paczkomat <code>`) with PM2.5, PM10, temperature, humidity and pressure, with history. Open the integration's **Devices** tab, scan and create the devices.

## Scenes and dashboards

- **Trigger** _Air quality alert_: fires once when PM2.5 or PM10 rises above its threshold (filter by locker and pollutant; variables: pollutant, value, limit, locker).
- **Action** _Refresh air data_: reads a locker immediately; outputs PM2.5, PM10, temperature and the air quality level.
- **Widget** _Locker air quality_: live PM2.5, PM10 and temperature of a locker, with a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-inpost-air/issues).
