import React, { useState } from 'react';
import { createRide } from '../services/rideCreator.js';

export default function CreatorPage() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setShareUrl('');
    setCopyMessage('');

    try {
      const result = await createRide({
        origin: origin.trim(),
        destination: destination.trim(),
      });
      setShareUrl(result.url);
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
      await navigator.clipboard.writeText(shareUrl);
      setCopyMessage('Link copiado.');
    } catch {
      setCopyMessage('Não foi possível copiar. Selecione e copie o link acima.');
    }
  }

  return (
    <main>
      <h1>Gerador de corridas 99</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Origem
          <input
            required
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
          />
        </label>
        <label>
          Destino
          <input
            required
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
          />
        </label>
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Salvando...' : 'Gerar link da corrida'}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {shareUrl && (
        <section aria-live="polite">
          <p>Link da corrida:</p>
          <a href={shareUrl}>{shareUrl}</a>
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