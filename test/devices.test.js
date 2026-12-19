import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { AIR_QUALITY_ALERT_TRIGGER, lockerDeviceId } from '../src/devices/locker.js';
import { fetchAirData, NoAirSensorError } from '../src/inpost.js';
import { normalizeConfig } from '../src/config.js';
import { AIR_PAYLOAD, mockInpost, withValues } from './helpers/inpost.js';

const config = normalizeConfig({ lockers: 'POZ243M, AJE01BAPP' });

test('one device per configured locker, none without a config', () => {
  const gladys = createFakeGladys();
  assert.equal(buildDiscoveredDevices(gladys, config).length, 2);
  assert.equal(buildDiscoveredDevices(gladys, normalizeConfig()).length, 0);
});

test('the fake Gladys accepts the discovered devices, features are complete', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  for (const device of gladys.fake.discoveredDevices) {
    assert.equal(device.should_poll, true);
    assert.ok(Object.values(DEVICE_POLL_FREQUENCIES).includes(device.poll_frequency));
    for (const feature of device.features) {
      assert.ok(feature.name);
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.equal(feature.read_only, true);
      assert.equal(feature.has_feedback, false);
    }
  }
});

test('the external id is built from the locker code', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.external_id, lockerDeviceId(gladys, 'POZ243M'));
});

test('a poll publishes every reading the API returns', async (t) => {
  mockInpost(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(await pollDevice(gladys, device, config), true);
  const id = device.external_id;
  assert.equal(gladys.fake.lastState(`${id}:pm25`), 12.5);
  assert.equal(gladys.fake.lastState(`${id}:pm10`), 20);
  assert.equal(gladys.fake.lastState(`${id}:temperature`), 4.2);
  assert.equal(gladys.fake.lastState(`${id}:humidity`), 81);
  assert.equal(gladys.fake.lastState(`${id}:pressure`), 1013);
});

test('a missing measurement is simply not published', async (t) => {
  mockInpost(t, () => withValues([{ name: 'PM25', value: 3 }]));
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  await createPoller()(gladys, device, config);
  assert.equal(gladys.fake.states.length, 1);
});

test('the poller ignores a device that is not a configured locker', async () => {
  const gladys = createFakeGladys();
  assert.equal(await createPoller()(gladys, { external_id: 'nope' }, config), false);
});

test('the poller reads at the refresh interval, and retries a failed read', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const fetchMock = mockInpost(t);
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const [device] = buildDiscoveredDevices(gladys, config);
  const cfg = normalizeConfig({ lockers: 'POZ243M', poll_frequency: 300 });

  assert.equal(await pollDevice(gladys, device, cfg), true);
  for (let minute = 1; minute < 5; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await pollDevice(gladys, device, cfg), false, `skipped at ${minute} min`);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  fetchMock.mock.mockImplementation(async () => {
    throw new Error('network down');
  });
  await assert.rejects(pollDevice(gladys, device, cfg), /network down/);
  fetchMock.mock.mockImplementation(async () => ({ ok: true, json: async () => AIR_PAYLOAD }));
  assert.equal(await pollDevice(gladys, device, cfg), true, 'retried at the next poll');
});

test('the alert fires once, on the upward crossing only', async (t) => {
  let pm25 = 10;
  mockInpost(t, () => withValues([{ name: 'PM25', value: pm25 }]));
  const gladys = createFakeGladys();
  const cfg = normalizeConfig({ lockers: 'ALERT1', pm25_alert: 25 });
  const [device] = buildDiscoveredDevices(gladys, cfg);
  const poll = async (value) => {
    pm25 = value;
    await createPollerShared(gladys, device, cfg);
  };
  // A fresh poller each time so the throttle never skips: the crossing state
  // lives with the locker, not with the poller.
  const createPollerShared = (...args) => createPoller()(...args);

  await poll(40); // first read above: not a transition we observed
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await poll(10);
  await poll(30); // below -> above
  assert.equal(gladys.fake.sceneEvents.length, 1);
  await poll(35); // still above
  assert.equal(gladys.fake.sceneEvents.length, 1);

  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, AIR_QUALITY_ALERT_TRIGGER);
  assert.deepEqual(event.data, {
    device: device.external_id,
    pollutant: 'pm25',
    value: 30,
    limit: 25,
    locker: 'ALERT1',
  });
});

test('fetchAirData reports a locker without air sensor', async (t) => {
  mockInpost(t, () => 404);
  await assert.rejects(fetchAirData('POZ243M'), NoAirSensorError);
});

test('fetchAirData rejects an unexpected payload and HTTP errors', async (t) => {
  const fetchMock = mockInpost(t, () => ({ nope: true }));
  await assert.rejects(fetchAirData('POZ243M'), /Unexpected/);
  fetchMock.mock.mockImplementation(async () => ({ ok: false, status: 500 }));
  await assert.rejects(fetchAirData('POZ243M'), /HTTP 500/);
});
