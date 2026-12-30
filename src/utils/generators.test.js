import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import {
  DEMO_VEHICLE_COLORS,
  DEMO_VEHICLE_MODELS,
  generateDemoRideDetails,
  getDemoDriverAvatarFilename,
  getDemoVehicleImageFilename,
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

test('uses a selected vehicle color and randomizes when none is selected', () => {
  const rideId = '9cbf7835-0823-4095-85e0-5ee01aefffd1';

  assert.equal(
    generateDemoRideDetails(rideId, 'Preto').vehicle.color,
    'Preto',
  );
  assert.equal(
    generateDemoRideDetails(rideId, '').vehicle.color,
    generateDemoRideDetails(rideId).vehicle.color,
  );
  assert.throws(() => generateDemoRideDetails(rideId, 'Roxo'), {
    message: 'Cor de veículo de demonstração inválida: Roxo',
  });
});

test('uses a selected vehicle model and randomizes when none is selected', () => {
  const rideId = '9cbf7835-0823-4095-85e0-5ee01aefffd1';
  const selectedVehicle = generateDemoRideDetails(
    rideId,
    'Preto',
    'Dolphin Mini',
  ).vehicle;

  assert.equal(selectedVehicle.make, 'BYD');
  assert.equal(selectedVehicle.model, 'Dolphin Mini');
  assert.equal(selectedVehicle.color, 'Preto');
  assert.equal(
    generateDemoRideDetails(rideId, '', '').vehicle.model,
    generateDemoRideDetails(rideId).vehicle.model,
  );
  assert.throws(
    () => generateDemoRideDetails(rideId, '', 'Modelo inválido'),
    { message: 'Modelo de veículo de demonstração inválido: Modelo inválido' },
  );
  assert.deepEqual(
    new Set(DEMO_VEHICLE_MODELS.map(({ make, model }) => `${make} ${model}`)),
    new Set([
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
    ]),
  );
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

test('prefers neutral vehicle colors and provides matching illustrations', () => {
  const expectedColors = new Set([
    'Branco',
    'Cinza',
    'Preto',
    'Azul',
    'Vermelho',
    'Verde',
    'Amarelo',
    'Prata',
    'Laranja',
  ]);
  const rideIds = Array.from(
    { length: 18 * 32 },
    (_, index) => `${index.toString(16).padStart(4, '0')}-0000`,
  );
  const generatedColors = rideIds.map(
    (rideId) => generateDemoRideDetails(rideId).vehicle.color,
  );

  assert.deepEqual(new Set(DEMO_VEHICLE_COLORS), expectedColors);
  assert.deepEqual(new Set(generatedColors), expectedColors);
  const preferredColorCount = generatedColors.filter((color) =>
    ['Branco', 'Cinza', 'Preto'].includes(color),
  ).length;
  assert.equal(preferredColorCount, (rideIds.length * 2) / 3);
  for (const color of expectedColors) {
    const illustration = new URL(
      `../../public/images/vehicles/${getDemoVehicleImageFilename(color)}`,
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
