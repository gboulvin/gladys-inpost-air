import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { lockerDeviceId } from '../src/devices/locker.js';
import { normalizeConfig } from '../src/config.js';
import { mockInpost } from './helpers/inpost.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ lockers: 'POZ243M' });

test('the air_quality_alert data only carries declared keys', async (t) => {
  const { createPoller, buildDiscoveredDevices } = await import('../src/devices/index.js');
  let pm25 = 5;
  mockInpost(t, () => ({
    current: { values: [{ name: 'PM25', value: pm25 }] },
  }));
  const gladys = createFakeGladys();
  const cfg = normalizeConfig({ lockers: 'DECL1' });
  const [device] = buildDiscoveredDevices(gladys, cfg);
  await createPoller()(gladys, device, cfg);
  pm25 = 99;
  await createPoller()(gladys, device, cfg);
  const [{ data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((entry) => entry.key === 'air_quality_alert');
  const declared = [...trigger.fields, ...trigger.variables].map((entry) => entry.key);
  for (const [key, value] of Object.entries(data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared`);
    assert.notEqual(typeof value, 'object');
  }
});

test('refresh_air_data publishes the states and returns declared outputs, no event', async (t) => {
  mockInpost(t);
  const gladys = createFakeGladys();
  const device = lockerDeviceId(gladys, 'POZ243M');
  const outputs = await SCENE_ACTIONS.refresh_air_data(gladys, { fields: { device }, config });
  assert.deepEqual(outputs, {
    pm25: 12.5,
    pm10: 20,
    temperature: 4.2,
    air_quality_level: 'GOOD',
  });
  const declared = manifest.scene_actions[0].outputs.map((o) => o.key);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key));
  assert.equal(gladys.fake.lastState(`${device}:pm25`), 12.5);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('refresh_air_data fails for a device that is not a configured locker', async () => {
  const gladys = createFakeGladys();
  await assert.rejects(
    SCENE_ACTIONS.refresh_air_data(gladys, { fields: { device: 'other' }, config }),
    /not a configured/,
  );
});
