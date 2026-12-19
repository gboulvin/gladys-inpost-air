// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. This module provides the defaults and
// normalizes the received object, so the rest of the code never meets
// `undefined` or a number typed as a string.
// -----------------------------------------------------------------------------

// A locker code looks like "POZ243M" or "AJE01BAPP". The strict pattern also
// keeps anything exotic out of the URL we build from it.
const LOCKER_CODE = /^[A-Z0-9_-]{3,20}$/;
const MAX_LOCKERS = 20;

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  lockers: '',
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 600,
  // Alert thresholds, in µg/m³ (EU 24 h limit values: 25 for PM2.5, 50 for PM10).
  pm25_alert: 25,
  pm10_alert: 50,
};

/**
 * Turn the free text of the config into a list of unique locker codes.
 * @param {unknown} text codes separated by commas, spaces or semicolons
 * @returns {string[]}
 */
export function parseLockers(text) {
  const codes = String(text ?? '')
    .split(/[\s,;]+/)
    .map((code) => code.trim().toUpperCase())
    .filter((code) => LOCKER_CODE.test(code));
  return [...new Set(codes)].slice(0, MAX_LOCKERS);
}

function numberOr(value, fallback) {
  const number = Number(value);
  return value === undefined || value === null || value === '' || !Number.isFinite(number)
    ? fallback
    : number;
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    lockers: String(raw.lockers ?? DEFAULT_CONFIG.lockers),
    poll_frequency: numberOr(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
    pm25_alert: numberOr(raw.pm25_alert, DEFAULT_CONFIG.pm25_alert),
    pm10_alert: numberOr(raw.pm10_alert, DEFAULT_CONFIG.pm10_alert),
  };
}
