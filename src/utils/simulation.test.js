import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getRideSimulation,
  interpolateRouteBearing,
  interpolateRoutePosition,
  normalizePolyline,
} from './simulation.js';

test('normalizes coordinate arrays, GeoJSON, and encoded polylines', () => {
  assert.deepEqual(
    normalizePolyline([
      { lat: 0, lng: 0 },
      { lat: 0, lng: 1 },
    ]),
    [
      { lat: 0, lng: 0 },
      { lat: 0, lng: 1 },
    ],
  );
  assert.deepEqual(
    normalizePolyline({
      type: 'LineString',
      coordinates: [
        [-122.4, 37.8],
        [-122.3, 37.9],
      ],
    })[0],
    { lat: 37.8, lng: -122.4 },
  );

  const encoded = normalizePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@');
  assert.equal(encoded.length, 3);
  assert.ok(Math.abs(encoded[0].lat - 38.5) < 1e-5);
  assert.ok(Math.abs(encoded[0].lng + 120.2) < 1e-5);
  assert.deepEqual(normalizePolyline([{ lat: 91, lng: 0 }, { lat: 0, lng: 1 }]), []);
});

test('interpolates by route distance and computes ride timeline states', () => {
  const route = [
    { lat: 0, lng: 0 },
    { lat: 0, lng: 1 },
  ];
  const start = Date.parse('2026-01-01T00:00:00.000Z');
  const ride = {
    started_at: new Date(start).toISOString(),
    duration_sec: 10,
    polyline: route,
  };

  assert.deepEqual(interpolateRoutePosition(route, 0.5), { lat: 0, lng: 0.5 });
  assert.equal(interpolateRouteBearing(route, 0.5), 90);
  assert.equal(getRideSimulation(ride, start - 1000).status, 'pending');

  const moving = getRideSimulation(ride, start + 5000);
  assert.equal(moving.status, 'in_progress');
  assert.equal(moving.progress, 0.5);
  assert.equal(moving.remainingSeconds, 5);
  assert.deepEqual(moving.position, { lat: 0, lng: 0.5 });
  assert.equal(moving.bearing, 90);

  const completed = getRideSimulation(ride, start + 15000);
  assert.equal(completed.status, 'completed');
  assert.equal(completed.progress, 1);
  assert.equal(completed.remainingSeconds, 0);
  assert.deepEqual(completed.position, route[1]);
});

test('rejects invalid simulation intervals and empty routes', () => {
  const ride = {
    started_at: '2026-01-01T00:00:00.000Z',
    duration_sec: -1,
    polyline: [],
  };

  assert.equal(getRideSimulation(ride), null);
  assert.deepEqual(normalizePolyline([]), []);
  assert.equal(interpolateRoutePosition([], 0.5), null);
  assert.equal(interpolateRouteBearing([], 0.5), null);
});

test('updates bearing when the route turns', () => {
  const route = [
    { lat: 0, lng: 0 },
    { lat: 0, lng: 1 },
    { lat: 1, lng: 1 },
  ];

  assert.equal(interpolateRouteBearing(route, 0.25), 90);
  assert.equal(interpolateRouteBearing(route, 0.75), 0);
});
