// Fake of the InPost air-sensors endpoint: tests never touch the network.
export const AIR_PAYLOAD = {
  current: {
    fromDateTime: '2026-12-18T10:00:00Z',
    tillDateTime: '2026-12-18T11:00:00Z',
    values: [
      { name: 'PM25', value: 12.5, level: 'GOOD' },
      { name: 'PM10', value: 20, level: 'GOOD' },
      { name: 'TEMPERATURE', value: 4.2 },
      { name: 'HUMIDITY', value: 81 },
      { name: 'PRESSURE', value: 1013 },
    ],
    index: { name: 'CAQI', value: 30, level: 'GOOD' },
  },
};

/** Mock `fetch`: `payload` is read at each call, so tests can change it. */
export function mockInpost(t, getPayload = () => AIR_PAYLOAD) {
  return t.mock.method(globalThis, 'fetch', async (url) => {
    const payload = getPayload(String(url));
    if (payload === 404) return { ok: false, status: 404 };
    return { ok: true, status: 200, json: async () => payload };
  });
}

export const withValues = (values) => ({
  current: { ...AIR_PAYLOAD.current, values },
});
