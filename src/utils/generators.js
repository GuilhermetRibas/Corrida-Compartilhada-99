export function generateDemoRideDetails(rideId) {
  const normalizedId =
    typeof rideId === 'string'
      ? rideId.replace(/[^a-z\d]/gi, '').toUpperCase()
      : '';
  const code = (normalizedId.slice(0, 8) || '00000000').padEnd(8, '0');

  return {
    driver: {
      name: `Motorista Demo #${code}`,
      is_demo: true,
    },
    vehicle: {
      make: 'Veículo de demonstração',
      model: 'Sedã de demonstração',
      color: 'Prata',
      plate: `DEMO-${code}`,
      is_demo: true,
    },
  };
}