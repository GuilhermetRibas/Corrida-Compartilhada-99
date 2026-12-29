import React, { useState } from 'react';
import { createRide } from '../services/rideCreator.js';

export default function CreatorPage() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [rideResult, setRideResult] = useState(null);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setRideResult(null);
    setCopyMessage('');

    try {
      const result = await createRide({
        origin: origin.trim(),
        destination: destination.trim(),
      });
      setRideResult(result);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Ocorreu um erro inesperado ao salvar a corrida.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(rideResult.url);
      setCopyMessage('Link copiado.');
    } catch {
      setCopyMessage('Não foi possível copiar. Selecione e copie o link acima.');
    }
  }

  return (
    <main>
      <h1>Gerador de corridas 99</h1>
      <p>
        Informe endereços com rua, número, cidade e estado para calcular uma rota
        real.
      </p>
      <form onSubmit={handleSubmit} aria-busy={isSaving}>
        <label>
          Origem
          <input
            required
            autoComplete="street-address"
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
            placeholder="Rua, número, cidade - UF"
          />
        </label>
        <label>
          Destino
          <input
            required
            autoComplete="street-address"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Rua, número, cidade - UF"
          />
        </label>
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Calculando rota...' : 'Gerar link da corrida'}
        </button>
      </form>
      {isSaving && (
        <p role="status" aria-live="polite">
          Localizando os endereços e calculando o trajeto...
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {rideResult && (
        <section aria-live="polite">
          <p>Origem encontrada: {rideResult.origin}</p>
          <p>Destino encontrado: {rideResult.destination}</p>
          <p>
            Tempo estimado da rota: {Math.ceil(rideResult.duration_sec / 60)} min
          </p>
          <p>Link da corrida:</p>
          <a href={rideResult.url}>{rideResult.url}</a>
          <p>
            <button type="button" onClick={handleCopyLink}>
              Copiar link
            </button>
          </p>
          {copyMessage && <p>{copyMessage}</p>}
        </section>
      )}
    </main>
  );
}