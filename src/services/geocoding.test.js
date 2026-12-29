import assert from 'node:assert/strict';
import test from 'node:test';
import { geocodeAddress } from './geocoding.js';

test('geocodes an address and requests Brazilian Portuguese results', async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl;

  globalThis.fetch = async (url) => {
    requestUrl = new URL(url);
    return {
      ok: true,
      json: async () => [
        {
          display_name: 'Avenida Paulista, São Paulo, Brasil',
          lat: '-23.5614',
          lon: '-46.6559',
        },
      ],
    };
  };

  try {
    const location = await geocodeAddress(' Avenida Paulista, São Paulo ');

    assert.equal(requestUrl.searchParams.get('q'), 'Avenida Paulista, São Paulo');
    assert.equal(requestUrl.searchParams.get('format'), 'jsonv2');
    assert.equal(requestUrl.searchParams.get('accept-language'), 'pt-BR');
    assert.deepEqual(location, {
      address: 'Avenida Paulista, São Paulo, Brasil',
      lat: -23.5614,
      lng: -46.6559,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects an empty address without calling the geocoder', async () => {
  await assert.rejects(geocodeAddress('  '), {
    message: 'Informe um endereço para continuar.',
  });
});

test('reports a geocoding request timeout clearly', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new DOMException('The operation was aborted', 'AbortError');
  };

  try {
    await assert.rejects(geocodeAddress('Avenida Paulista, São Paulo'), {
      message: 'A consulta do endereço demorou demais. Tente novamente.',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
