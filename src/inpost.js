// -----------------------------------------------------------------------------
// Client of the public InPost points API (the one the InPost app reads, no
// account and no key needed): the air sensors of a Paczkomat parcel locker.
// Node provides `fetch` natively.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'inpost' });

const AIR_SENSORS_URL = 'https://api-pl-points.easypack24.net/v1/points';

/** Thrown when the locker exists but has no air sensor (HTTP 404). */
export class NoAirSensorError extends Error {}

const num = (value) => {
  const number = Number(value);
  return value === null || value === undefined || !Number.isFinite(number) ? undefined : number;
};

/**
 * Reduce the API payload to the readings we publish.
 * @param {any} payload body of `/v1/points/{code}/air-sensors`
 */
export function parseAirData(payload) {
  const current = payload?.current;
  if (!current || !Array.isArray(current.values)) {
    throw new Error('Unexpected air data payload');
  }
  const byName = new Map(current.values.map((entry) => [entry?.name, num(entry?.value)]));
  return {
    pm25: byName.get('PM25'),
    pm10: byName.get('PM10'),
    temperature: byName.get('TEMPERATURE'),
    humidity: byName.get('HUMIDITY'),
    pressure: byName.get('PRESSURE'),
    // Official index label computed by InPost (e.g. "GOOD"), when provided.
    level: typeof current.index?.level === 'string' ? current.index.level : undefined,
    measuredAt: typeof current.tillDateTime === 'string' ? current.tillDateTime : undefined,
  };
}

/**
 * Fetch the current air readings of a locker.
 * @param {string} code locker code, already validated by parseLockers
 */
export async function fetchAirData(code) {
  const url = `${AIR_SENSORS_URL}/${encodeURIComponent(code)}/air-sensors`;
  logger.debug(`GET ${url}`);
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (response.status === 404) {
    throw new NoAirSensorError(`Locker ${code} has no air sensor`);
  }
  if (!response.ok) {
    throw new Error(`InPost HTTP ${response.status}`);
  }
  return parseAirData(await response.json());
}
