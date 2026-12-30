export function generateDemoRideDetails(rideId) {
  const normalizedId =
    typeof rideId === 'string'
      ? rideId.replace(/[^a-z\d]/gi, '').toUpperCase()
      : '';
  const code = (normalizedId.slice(0, 8) || '00000000').padEnd(8, '0');
  const firstNames = [
    'Lucas',
    'Marina',
    'Rafael',
    'Amanda',
    'Carlos',
    'Juliana',
  ];
  const lastNames = ['Silva', 'Souza', 'Costa', 'Lima', 'Oliveira', 'Pereira'];
  const vehicles = [
    { make: 'Nissan', model: 'March' },
    { make: 'Chevrolet', model: 'Onix Plus' },
    { make: 'Hyundai', model: 'HB20' },
    { make: 'Volkswagen', model: 'Virtus' },
    { make: 'Fiat', model: 'Cronos' },
    { make: 'Toyota', model: 'Corolla' },
  ];
  const colors = ['Prata', 'Branco', 'Preto', 'Cinza', 'Azul'];
  const plateLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const index = Number.parseInt(code.slice(0, 4), 16) || 0;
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
