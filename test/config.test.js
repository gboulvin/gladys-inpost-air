import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, parseLockers, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces numeric strings and falls back on garbage', () => {
  const config = normalizeConfig({ poll_frequency: '900', pm25_alert: 'abc', pm10_alert: '' });
  assert.equal(config.poll_frequency, 900);
  assert.equal(config.pm25_alert, DEFAULT_CONFIG.pm25_alert);
  assert.equal(config.pm10_alert, DEFAULT_CONFIG.pm10_alert);
});

test('parseLockers uppercases, dedupes and drops invalid codes', () => {
  assert.deepEqual(parseLockers('poz243m, AJE01BAPP;poz243m  ../x'), ['POZ243M', 'AJE01BAPP']);
  assert.deepEqual(parseLockers(undefined), []);
});

test('parseLockers keeps at most 20 lockers', () => {
  const many = Array.from({ length: 30 }, (_, i) => `LOCK${i}`).join(',');
  assert.equal(parseLockers(many).length, 20);
});
