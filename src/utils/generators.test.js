import assert from 'node:assert/strict';
import test from 'node:test';
import { generateDemoRideDetails } from './generators.js';

test('generates stable driver and vehicle details', () => {
  const rideId = '4eabe4d2-bbd8-43fb-9760-74a0d98cc468';
  const firstResult = generateDemoRideDetails(rideId);
  const secondResult = generateDemoRideDetails(rideId);

  assert.deepEqual(firstResult, secondResult);
  assert.match(firstResult.driver.name, /^[A-Za-z]+ [A-Za-z]+$/);
  assert.match(firstResult.driver.rating, /^(?:4\.[7-9]|5\.0)$/);
  assert.ok(firstResult.driver.completedRides > 1000);
  assert.ok(firstResult.driver.completedRides <= 10000);
  assert.equal(firstResult.driver.completedRides % 1000, 0);
  assert.equal(firstResult.driver.is_demo, true);
  assert.match(firstResult.vehicle.plate, /^[A-Z]{3}-[0-9]{4}$/);
  assert.equal(firstResult.vehicle.is_demo, true);
});
