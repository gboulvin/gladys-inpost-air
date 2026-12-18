// -----------------------------------------------------------------------------
// Device type: PACZKOMAT AIR SENSOR. One Gladys device per configured parcel
// locker, polled from the public InPost points API.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { parseLockers } from '../config.js';
import { fetchAirData } from '../inpost.js';

export const DEVICE_TYPE = 'paczkomat';

const logger = createLogger({ name: DEVICE_TYPE });

// Scene trigger key, as declared in the manifest `scene_triggers`. Keys are
// forever: scenes store it.
export const AIR_QUALITY_ALERT_TRIGGER = 'air_quality_alert';

// Feature keys (forever, history is keyed on them) and how to publish each.
export const FEATURE = {
  PM25: 'pm25',
  PM10: 'pm10',
  TEMPERATURE: 'temperature',
  HUMIDITY: 'humidity',
  PRESSURE: 'pressure',
};

const FEATURES = [
  {
    key: FEATURE.PM25,
    name: 'PM2.5',
    category: DEVICE_FEATURE_CATEGORIES.PM25_SENSOR,
    unit: DEVICE_FEATURE_UNITS.MICROGRAM_PER_CUBIC_METER,
    min: 0,
    max: 1000,
  },
  {
    key: FEATURE.PM10,
    name: 'PM10',
    category: DEVICE_FEATURE_CATEGORIES.PM10_SENSOR,
    unit: DEVICE_FEATURE_UNITS.MICROGRAM_PER_CUBIC_METER,
    min: 0,
    max: 1000,
  },
  {
    key: FEATURE.TEMPERATURE,
    name: 'Temperature',
    category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    unit: DEVICE_FEATURE_UNITS.CELSIUS,
    min: -50,
    max: 80,
  },
  {
    key: FEATURE.HUMIDITY,
    name: 'Humidity',
    category: DEVICE_FEATURE_CATEGORIES.HUMIDITY_SENSOR,
    unit: DEVICE_FEATURE_UNITS.PERCENT,
    min: 0,
    max: 100,
  },
  {
    key: FEATURE.PRESSURE,
    name: 'Pressure',
    category: DEVICE_FEATURE_CATEGORIES.PRESSURE_SENSOR,
    unit: DEVICE_FEATURE_UNITS.HECTO_PASCAL,
    min: 800,
    max: 1200,
  },
];

// Pollutants that can raise the alert: reading key -> config key.
export const ALERT_THRESHOLDS = { pm25: 'pm25_alert', pm10: 'pm10_alert' };

// Last reading per locker (for the widget) and whether each pollutant was
// above its threshold at the previous poll (to fire on the crossing only).
export const latestReadings = new Map();
const wasAbove = new Map();

/** The external id of a locker device (the platform id is the locker code). */
export function lockerDeviceId(gladys, code) {
  return gladys.externalIds(DEVICE_TYPE, code).device;
}

/** The locker code behind a Gladys device external_id, if still configured. */
export function findLockerCode(gladys, config, externalId) {
  return parseLockers(config.lockers).find((code) => lockerDeviceId(gladys, code) === externalId);
}

export function buildDevice(gladys, code) {
  const ids = gladys.externalIds(DEVICE_TYPE, code);
  return {
    name: `InPost Paczkomat ${code}`,
    external_id: ids.device,
    // Polled once a minute at most; the user's interval is applied by the
    // poller (createPoller in ./index.js).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: FEATURES.map((f) => ({
      name: f.name,
      external_id: ids.feature(f.key),
      category: f.category,
      type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
      unit: f.unit,
      min: f.min,
      max: f.max,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    })),
  };
}

export function buildDevices(gladys, config) {
  return parseLockers(config.lockers).map((code) => buildDevice(gladys, code));
}

/**
 * Read a locker and publish its states. With `emitEvents`, also fire the
 * alert trigger when a pollutant crosses its threshold upwards. Scene and
 * widget actions pass `false`: an event must never be a consequence of an
 * action received from a scene.
 */
export async function refreshLocker(gladys, config, code, { emitEvents = false } = {}) {
  const ids = gladys.externalIds(DEVICE_TYPE, code);
  const reading = await fetchAirData(code);
  latestReadings.set(code, { ...reading, fetchedAt: Date.now() });

  const states = FEATURES.filter((f) => reading[f.key] !== undefined).map((f) => ({
    device_feature_external_id: ids.feature(f.key),
    state: reading[f.key],
  }));
  if (states.length > 0) {
    await gladys.publishStates(states);
  }
  logger.info(`Read ${code}: PM2.5 ${reading.pm25}, PM10 ${reading.pm10}`);

  if (emitEvents) {
    for (const [pollutant, configKey] of Object.entries(ALERT_THRESHOLDS)) {
      const value = reading[pollutant];
      if (value === undefined) continue;
      const limit = config[configKey];
      const above = value > limit;
      const previous = wasAbove.get(`${code}:${pollutant}`);
      wasAbove.set(`${code}:${pollutant}`, above);
      // Only an observed below -> above transition: the first read after a
      // restart is not a new alert, and a lasting episode fires once.
      if (above && previous === false) {
        await gladys.publishSceneEvent(AIR_QUALITY_ALERT_TRIGGER, {
          device: ids.device,
          pollutant,
          value,
          limit,
          locker: code,
        });
      }
    }
  }
  return reading;
}
