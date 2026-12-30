import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import {
  generateDemoRideDetails,
  getDemoDriverAvatarFilename,
} from './generators.js';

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

test('varies driver names using only the selected masculine names', () => {
  const expectedFirstNames = new Set([
    'Lucas',
    'Rafael',
    'Carlos',
    'Gabriel',
    'Felipe',
    'Bruno',
  ]);
  const rideIds = Array.from(
    { length: expectedFirstNames.size },
    (_, index) => `${index.toString(16).padStart(4, '0')}-0000`,
  );
  const generatedFirstNames = new Set(
    rideIds.map(
      (rideId) => generateDemoRideDetails(rideId).driver.name.split(' ')[0],
    ),
  );

  assert.deepEqual(generatedFirstNames, expectedFirstNames);
});

test('varies vehicle models across the requested fleet', () => {
  const expectedModels = new Set([
    'Chevrolet Onix',
    'Hyundai HB20',
    'Renault Kwid',
    'Fiat Mobi',
    'Fiat Argo',
    'Volkswagen Polo',
    'Volkswagen Gol',
    'Chevrolet Prisma',
    'Hyundai HB20S',
    'Chevrolet Onix Plus',
    'Fiat Cronos',
    'BYD Dolphin Mini',
    'BYD Dolphin',
  ]);
  const rideIds = Array.from(
    { length: expectedModels.size * 4 },
    (_, index) => `${index.toString(16).padStart(4, '0')}-0000`,
  );
  const generatedModels = rideIds.map((rideId) => {
    const { make, model } = generateDemoRideDetails(rideId).vehicle;
    return `${make} ${model}`;
  });

  assert.ok(generatedModels.every((model) => expectedModels.has(model)));
  assert.deepEqual(new Set(generatedModels), expectedModels);
});

test('generates colors with corresponding vehicle illustrations', () => {
  const expectedColors = new Set([
    'Azul',
    'Vermelho',
    'Verde',
    'Amarelo',
    'Prata',
    'Laranja',
  ]);
  const rideIds = Array.from(
    { length: expectedColors.size * 32 },
    (_, index) => `${index.toString(16).padStart(4, '0')}-0000`,
  );
  const generatedColors = rideIds.map(
    (rideId) => generateDemoRideDetails(rideId).vehicle.color,
  );

  assert.deepEqual(new Set(generatedColors), expectedColors);
  for (const color of expectedColors) {
    const illustration = new URL(
      `../../public/images/vehicles/${color.toLowerCase()}.jpg`,
      import.meta.url,
    );
    assert.ok(existsSync(illustration), `Missing illustration for ${color}`);
  }
});

test('assigns stable driver avatars and provides each illustration', () => {
  const rideIds = Array.from(
    { length: 6 },
    (_, index) => `${index.toString(16).padStart(4, '0')}-0000`,
  );
  const avatarFilenames = rideIds.map(getDemoDriverAvatarFilename);

  assert.deepEqual(
    avatarFilenames,
    Array.from({ length: 6 }, (_, index) => `driver-${index + 1}.jpg`),
  );
  for (const filename of avatarFilenames) {
    const illustration = new URL(
      `../../public/images/drivers/${filename}`,
      import.meta.url,
    );
    assert.ok(existsSync(illustration), `Missing avatar ${filename}`);
  }
});
