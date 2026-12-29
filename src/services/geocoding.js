const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const MIN_REQUEST_INTERVAL_MS = 1100;
const REQUEST_TIMEOUT_MS = 30000;

let requestQueue = Promise.resolve();
let lastRequestAt = 0;

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function searchAddress(address) {
  const url = new URL(NOMINATIM_URL);
  url.searchParams.set('q', address);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('limit', '1');
  url.searchParams.set('accept-language', 'pt-BR');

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
        'A consulta do endereço demorou demais. Tente novamente.',
        { cause: error },
      );
    }
    throw new Error(
      'Não foi possível consultar o OpenStreetMap. Verifique sua conexão e tente novamente.',
      { cause: error },
    );
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(
      response.status === 429
        ? 'O serviço de endereços está temporariamente limitado. Aguarde um pouco e tente novamente.'
        : `O serviço de endereços respondeu com erro (HTTP ${response.status}).`,
    );
  }

  let results;
  try {
    results = await response.json();
  } catch (error) {
    throw new Error('O serviço de endereços retornou uma resposta inválida.', {
      cause: error,
    });
  }

  const match = Array.isArray(results) ? results[0] : null;
  const lat = Number(match?.lat);
  const lng = Number(match?.lon);

  if (
    !match ||
    typeof match.display_name !== 'string' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    throw new Error(
      `Endereço não encontrado: "${address}". Informe rua, número, cidade e estado.`,
    );
  }

  return { address: match.display_name, lat, lng };
}

export function geocodeAddress(value) {
  const address = typeof value === 'string' ? value.trim() : '';
  if (!address) {
    return Promise.reject(new Error('Informe um endereço para continuar.'));
  }

  const request = requestQueue.then(async () => {
    const delay = MIN_REQUEST_INTERVAL_MS - (Date.now() - lastRequestAt);
    if (lastRequestAt > 0 && delay > 0) {
      await wait(delay);
    }

    lastRequestAt = Date.now();
    return searchAddress(address);
  });

  requestQueue = request.then(
    () => undefined,
    () => undefined,
  );

  return request;
}