// -----------------------------------------------------------------------------
// Device registry: the lockers listed in the config become Gladys devices.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { buildDevices, findLockerCode, refreshLocker } from './locker.js';

export const SCENE_TRIGGER_KEYS = ['air_quality_alert'];

export function buildDiscoveredDevices(gladys, config) {
  return buildDevices(gladys, config);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 600 s interval does not slip to 660 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read the locker behind the device at the
 * refresh interval of the config (`poll_frequency`, seconds). Resolves `true`
 * when read, `false` when skipped. A failed read is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const code = findLockerCode(gladys, config, device.external_id);
    if (!code) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(code);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await refreshLocker(gladys, config, code, { emitEvents: true });
    lastReads.set(code, now);
    return true;
  };
}
