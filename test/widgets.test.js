import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { lockerDeviceId } from '../src/devices/locker.js';
import { AIR_QUALITY_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockInpost } from './helpers/inpost.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ lockers: 'POZ243M, AJE01BAPP' });
const widget = WIDGETS[AIR_QUALITY_WIDGET];
const get = (settings = {}, cfg = config) =>
  widget.get(gladys, { settings, language: 'en', units: 'metric', config: cfg });

test('the content is valid and rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await get()), []);
});

test('live tiles reference published features, of the chosen locker', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const chosen = lockerDeviceId(gladys, 'AJE01BAPP');
  const tiles = (await get({ locker: chosen })).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 3);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
    assert.ok(tile.device_feature.startsWith(chosen));
  }
});

test('without a configured locker the widget says so', async () => {
  const content = await get({}, normalizeConfig());
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the refresh button reads the locker and answers a toast', async (t) => {
  mockInpost(t);
  const { action } = (await get()).components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, {
    actionKey: action.key,
    params: action.params,
    settings: {},
    config,
  });
  assert.ok(message.en && message.fr && message.de && message.es);
  assert.equal(gladys.fake.lastState(`${lockerDeviceId(gladys, 'POZ243M')}:pm25`), 12.5);
});

test('the refresh action refuses an unknown action or locker', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /Unknown/);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'refresh', params: { locker: 'ZZZ999' }, config }),
    /not configured/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.ok(fresh.fake.widgetRefreshes.length >= 1);
});
