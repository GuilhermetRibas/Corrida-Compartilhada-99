import assert from 'node:assert/strict';
import test from 'node:test';
import { getDrivingRoute } from './routing.js';

test('requests and returns a real driving route as GeoJSON', async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl;
  const geometry = {
    type: 'LineString',
    coordinates: [
      [-46.6559, -23.5614],
      [-46.6412, -23.5631],
    ],
  };

  globalThis.fetch = async (url) => {
    requestUrl = new URL(url);
    return {
      ok: true,
      json: async () => ({
        code: 'Ok',
        routes: [{ geometry, duration: 321.4 }],
      }),
    };
  };

  try {
    const route = await getDrivingRoute(
      { lat: -23.5614, lng: -46.6559 },
      { lat: -23.5631, lng: -46.6412 },
    );

    assert.match(requestUrl.pathname, /-46\.6559,-23\.5614;-46\.6412,-23\.5631$/);
    assert.equal(requestUrl.searchParams.get('geometries'), 'geojson');
    assert.deepEqual(route, { polyline: geometry, duration_sec: 322 });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects a route when the provider cannot find a drivable path', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ code: 'NoRoute', routes: [] }),
  });

  try {
    await assert.rejects(
      getDrivingRoute(
        { lat: -23.5614, lng: -46.6559 },
        { lat: -23.5631, lng: -46.6412 },
      ),
      { message: /Não foi encontrada uma rota dirigível/ },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
