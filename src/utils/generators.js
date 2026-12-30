const DEMO_DRIVER_AVATAR_COUNT = 6;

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

export function generateDemoRideDetails(rideId) {
  const firstNames = [
    'Lucas',
    'Rafael',
    'Carlos',
    'Gabriel',
    'Felipe',
    'Bruno',
  ];
  const lastNames = ['Silva', 'Souza', 'Costa', 'Lima', 'Oliveira', 'Pereira'];
  const vehicles = [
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
  ];
  const colors = ['Azul', 'Vermelho', 'Verde', 'Amarelo', 'Prata', 'Laranja'];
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
      ...vehicles[(index >> 2) % vehicles.length],
      color: colors[(index >> 5) % colors.length],
      plate,
      is_demo: true,
    },
  };
}
