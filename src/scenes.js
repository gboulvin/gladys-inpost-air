// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. The scene TRIGGER is fired by
// the poller (src/devices/locker.js).
//
// Rules: `fields` arrive resolved; resolve scalar `outputs` declared in the
// manifest; a throw fails this action only; never fire a scene event as a
// consequence of an action (a scene bound to it would loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { findLockerCode, refreshLocker } from './devices/locker.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async refresh_air_data(gladys, { fields, config }) {
    logger.info(`Scene action refresh_air_data <- ${fields.device}`);
    const code = findLockerCode(gladys, config, fields.device);
    if (!code) {
      throw new Error('This device is not a configured parcel locker');
    }
    const reading = await refreshLocker(gladys, config, code, { emitEvents: false });
    const outputs = {
      pm25: reading.pm25,
      pm10: reading.pm10,
      temperature: reading.temperature,
      air_quality_level: reading.level,
    };
    // Scalars only, and no undefined value.
    return Object.fromEntries(Object.entries(outputs).filter(([, v]) => v !== undefined));
  },
};
