const DEMO_DRIVER_AVATAR_COUNT = 6;
export const DEMO_VEHICLE_COLORS = Object.freeze([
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
export const DEMO_VEHICLE_MODELS = Object.freeze([
  { make: 'Chevrolet', model: 'Onix' },
  { make: 'Hyundai', model: 'HB20' },
  { make: 'Renault', model: 'Kwid' },
  { make: 'Fiat', model: 'Mobi' },
  { make: 'Fiat', model: 'Argo' },
  { make: 'Volkswagen', model: 'Polo' },
  { make: 'Volkswagen', model: 'Gol' },
  { make: 'Chevrolet', model: 'Prisma' },
  { make: 'Hyundai', model: 'HB20S' },
  { make: 'Chevrolet', model: 'Onix Plus' },
  { make: 'Fiat', model: 'Cronos' },
  { make: 'BYD', model: 'Dolphin Mini' },
  { make: 'BYD', model: 'Dolphin' },
]);
const DEMO_VEHICLE_IMAGE_FILES = {
  Azul: 'azul.jpg',
  Vermelho: 'vermelho.jpg',
  Verde: 'verde.jpg',
  Amarelo: 'amarelo.jpg',
  Prata: 'prata.jpg',
  Laranja: 'laranja.jpg',
  Branco: 'branco.webp',
  Cinza: 'prata.jpg',
  Preto: 'preto.jpg',
};
const RANDOM_DEMO_VEHICLE_COLORS = [
  'Branco',
  'Branco',
  'Branco',
  'Branco',
  'Cinza',
  'Cinza',
  'Cinza',
  'Cinza',
  'Preto',
  'Preto',
  'Preto',
  'Preto',
  'Azul',
  'Vermelho',
  'Verde',
  'Amarelo',
  'Prata',
  'Laranja',
];

function getDemoRideIndex(rideId) {
  const normalizedId =
    typeof rideId === 'string'
      ? rideId.replace(/[^a-z\d]/gi, '').toUpperCase()
      : '';
  const code = (normalizedId.slice(0, 8) || '00000000').padEnd(8, '0');
  return Number.parseInt(code.slice(0, 4), 16) || 0;
}

export function getDemoDriverAvatarFilename(rideId) {
  const avatarIndex = getDemoRideIndex(rideId) % DEMO_DRIVER_AVATAR_COUNT;
  return `driver-${avatarIndex + 1}.jpg`;
}

export function getDemoVehicleImageFilename(color) {
  if (!Object.hasOwn(DEMO_VEHICLE_IMAGE_FILES, color)) {
    throw new Error(`Cor de veículo de demonstração não suportada: ${color}`);
  }
  return DEMO_VEHICLE_IMAGE_FILES[color];
}

export function generateDemoRideDetails(
  rideId,
  selectedVehicleColor,
  selectedVehicleModel,
) {
  if (
    selectedVehicleColor !== undefined &&
    selectedVehicleColor !== null &&
    selectedVehicleColor !== '' &&
    !DEMO_VEHICLE_COLORS.includes(selectedVehicleColor)
  ) {
    throw new Error(`Cor de veículo de demonstração inválida: ${selectedVehicleColor}`);
  }
  if (
    selectedVehicleModel !== undefined &&
    selectedVehicleModel !== null &&
    selectedVehicleModel !== '' &&
    !DEMO_VEHICLE_MODELS.some(
      (vehicle) => vehicle.model === selectedVehicleModel,
    )
  ) {
    throw new Error(
      `Modelo de veículo de demonstração inválido: ${selectedVehicleModel}`,
    );
  }

  const firstNames = [
    'Lucas',
    'Rafael',
    'Carlos',
    'Gabriel',
    'Felipe',
    'Bruno',
  ];
  const lastNames = ['Silva', 'Souza', 'Costa', 'Lima', 'Oliveira', 'Pereira'];
  const plateLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const index = getDemoRideIndex(rideId);
  const plate =
    `${plateLetters[index % 26]}${plateLetters[(index >> 3) % 26]}${plateLetters[(index >> 6) % 26]}-${String(index % 10000).padStart(4, '0')}`;

  return {
    driver: {
      name: `${firstNames[index % firstNames.length]} ${
        lastNames[(index >> 3) % lastNames.length]
      }`,
      rating: (4.7 + ((index >> 4) % 4) / 10).toFixed(1),
      completedRides: (2 + (index % 9)) * 1000,
      is_demo: true,
    },
    vehicle: {
      ...(DEMO_VEHICLE_MODELS.find(
        (vehicle) => vehicle.model === selectedVehicleModel,
      ) || DEMO_VEHICLE_MODELS[(index >> 2) % DEMO_VEHICLE_MODELS.length]),
      color:
        selectedVehicleColor ||
        RANDOM_DEMO_VEHICLE_COLORS[
          (index >> 5) % RANDOM_DEMO_VEHICLE_COLORS.length
        ],
      plate,
      is_demo: true,
    },
  };
}
