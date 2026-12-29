import { normalizePolyline } from '../utils/simulation.js';

const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';
const REQUEST_TIMEOUT_MS = 15000;

function isValidCoordinate(value, minimum, maximum) {
  return Number.isFinite(value) && value >= minimum && value <= maximum;
}

export async function getDrivingRoute(origin, destination) {
  for (const point of [origin, destination]) {
    if (
      !point ||
      !isValidCoordinate(point.lat, -90, 90) ||
      !isValidCoordinate(point.lng, -180, 180)
    ) {
      throw new Error('Não foi possível calcular a rota: coordenadas inválidas.');
    }
  }

  const coordinates = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
  const url = new URL(`${OSRM_URL}/${coordinates}`);
  url.searchParams.set('overview', 'full');
  url.searchParams.set('geometries', 'geojson');
  url.searchParams.set('steps', 'false');

  let response;
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(
        'O cálculo da rota demorou demais. Tente novamente.',
        { cause: error },
      );
    }
    throw new Error(
      'Não foi possível consultar o serviço de rotas do OpenStreetMap. Verifique sua conexão e tente novamente.',
      { cause: error },
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(
      `O serviço de rotas respondeu com erro (HTTP ${response.status}).`,
    );
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error('O serviço de rotas retornou uma resposta inválida.', {
      cause: error,
    });
  }

  const route = result?.routes?.[0];
  const duration = Number(route?.duration);
  if (
    result?.code !== 'Ok' ||
    !route?.geometry ||
    normalizePolyline(route.geometry).length < 2 ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    throw new Error(
      'Não foi encontrada uma rota dirigível entre esses endereços. Confira os locais e tente novamente.',
    );
  }

  return {
    polyline: route.geometry,
    duration_sec: Math.max(1, Math.ceil(duration)),
  };
}