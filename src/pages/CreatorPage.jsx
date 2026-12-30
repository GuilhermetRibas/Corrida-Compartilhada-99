import React, { useState } from 'react';
import { createRide } from '../services/rideCreator.js';
import {
  DEMO_VEHICLE_COLORS,
  DEMO_VEHICLE_MODELS,
} from '../utils/generators.js';
import './CreatorPage.css';

export default function CreatorPage() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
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
        vehicleColor,
        vehicleModel,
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
    <main className="creator-page">
      <div className="creator-page__shell">
        <header className="creator-page__brand">
          <span className="creator-page__brand-mark" aria-hidden="true">
            99
          </span>
          <span className="creator-page__brand-name">Gerador de corridas</span>
          <span className="creator-page__brand-tag">ROTAS REAIS</span>
        </header>

        <section className="creator-page__intro">
          <p className="creator-page__eyebrow">Compartilhe sua viagem</p>
          <h1>
            Sua corrida,
            <br />
            em um link.
          </h1>
          <p className="creator-page__description">
            Escolha a origem e o destino. A gente calcula o trajeto para você
            compartilhar.
          </p>
        </section>

        <section className="creator-card" aria-labelledby="creator-card-title">
          <div className="creator-card__heading">
            <span className="creator-card__step" aria-hidden="true">
              01
            </span>
            <div>
              <h2 id="creator-card-title">Defina o trajeto</h2>
              <p>Onde começa e termina a corrida?</p>
            </div>
          </div>

          <form
            className="creator-form"
            onSubmit={handleSubmit}
            aria-busy={isSaving}
          >
            <label className="creator-field">
              <span className="creator-field__label">
                <span
                  className="creator-field__marker creator-field__marker--origin"
                  aria-hidden="true"
                />
                Endereço de origem
              </span>
              <input
                required
                autoComplete="street-address"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
                placeholder="Rua, número, cidade - UF"
                aria-describedby="creator-address-hint"
              />
            </label>

            <label className="creator-field">
              <span className="creator-field__label">
                <span
                  className="creator-field__marker creator-field__marker--destination"
                  aria-hidden="true"
                />
                Endereço de destino
              </span>
              <input
                required
                autoComplete="street-address"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="Rua, número, cidade - UF"
                aria-describedby="creator-address-hint"
              />
            </label>

            <label className="creator-field">
              <span className="creator-field__label">
                Modelo do carro (opcional)
              </span>
              <select
                value={vehicleModel}
                onChange={(event) => setVehicleModel(event.target.value)}
                aria-describedby="creator-vehicle-hint"
              >
                <option value="">Aleatório</option>
                {DEMO_VEHICLE_MODELS.map(({ make, model }) => (
                  <option key={model} value={model}>
                    {make} {model}
                  </option>
                ))}
              </select>
            </label>

            <label className="creator-field">
              <span className="creator-field__label">
                Cor do carro (opcional)
              </span>
              <select
                value={vehicleColor}
                onChange={(event) => setVehicleColor(event.target.value)}
                aria-describedby="creator-vehicle-hint"
              >
                <option value="">Aleatória</option>
                {DEMO_VEHICLE_COLORS.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
            </label>

            <button
              className="creator-form__submit"
              type="submit"
              disabled={isSaving}
            >
              {isSaving && (
                <span className="creator-form__spinner" aria-hidden="true" />
              )}
              {isSaving ? 'Calculando rota...' : 'Gerar link da corrida'}
            </button>
          </form>

          <p className="creator-card__hint" id="creator-address-hint">
            Os endereços são consultados no OpenStreetMap para encontrar uma
            rota dirigível.
          </p>
          <p className="creator-card__hint" id="creator-vehicle-hint">
            Se deixar o modelo ou a cor como aleatórios, serão escolhidos
            automaticamente.
          </p>
        </section>

        {isSaving && (
          <div className="creator-message creator-message--loading" role="status">
            <span className="creator-form__spinner" aria-hidden="true" />
            <span>Localizando os endereços e calculando o trajeto...</span>
          </div>
        )}

        {error && (
          <div className="creator-message creator-message--error" role="alert">
            <span className="creator-message__icon" aria-hidden="true">
              !
            </span>
            <span>{error}</span>
          </div>
        )}

        {rideResult && (
          <section
            className="creator-result"
            aria-labelledby="creator-result-title"
            aria-live="polite"
          >
            <div className="creator-result__heading">
              <div>
                <p className="creator-result__eyebrow">Tudo pronto</p>
                <h2 id="creator-result-title">Rota calculada</h2>
              </div>
              <span className="creator-result__duration">
                {Math.ceil(rideResult.duration_sec / 60)} min
              </span>
            </div>

            <dl className="creator-result__locations">
              <div>
                <dt>Origem encontrada</dt>
                <dd>{rideResult.origin}</dd>
              </div>
              <div>
                <dt>Destino encontrado</dt>
                <dd>{rideResult.destination}</dd>
              </div>
            </dl>

            <p className="creator-result__link-label">Link para compartilhar</p>
            <a className="creator-result__link" href={rideResult.url}>
              {rideResult.url}
            </a>
            <button
              className="creator-result__copy"
              type="button"
              onClick={handleCopyLink}
            >
              Copiar link
            </button>
            {copyMessage && (
              <p className="creator-result__copy-message" role="status">
                {copyMessage}
              </p>
            )}
          </section>
        )}

        <footer className="creator-page__footer">
          <span className="creator-page__footer-dot" aria-hidden="true" />
          Rota estimada com dados do OpenStreetMap
        </footer>
      </div>
    </main>
  );
}