import assert from 'node:assert/strict';
import test from 'node:test';
import { generateDemoRideDetails } from './generators.js';

test('generates stable, visibly fictional driver and vehicle details', () => {
  const rideId = '4eabe4d2-bbd8-43fb-9760-74a0d98cc468';
  const firstResult = generateDemoRideDetails(rideId);
  const secondResult = generateDemoRideDetails(rideId);

  assert.deepEqual(firstResult, secondResult);
  assert.match(firstResult.driver.name, /^Motorista Demo #[A-F0-9]{8}$/);
  assert.equal(firstResult.driver.is_demo, true);
  assert.match(firstResult.vehicle.plate, /^DEMO-[A-F0-9]{8}$/);
  assert.equal(firstResult.vehicle.is_demo, true);
});
