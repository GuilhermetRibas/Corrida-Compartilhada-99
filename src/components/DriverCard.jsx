import React from 'react';
import { generateDemoRideDetails } from '../utils/generators.js';

const STATUS_LABELS = {
  pending: 'Aguardando início',
  in_progress: 'Em andamento',
  completed: 'Concluída',
};

function getLocationLabel(location) {
  if (typeof location === 'string' || typeof location === 'number') {
    return String(location);
  }

  if (!location || typeof location !== 'object') {
    return '';
  }

  for (const property of ['address', 'name', 'label', 'description']) {
    if (typeof location[property] === 'string' && location[property].trim()) {
      return location[property].trim();
    }
  }

  const latitude = location.lat ?? location.latitude;
  const longitude = location.lng ?? location.lon ?? location.longitude;
  if (latitude !== undefined && longitude !== undefined) {
    return `${latitude}, ${longitude}`;
  }

  return '';
}

function buildDirectionsFallback(origin, destination) {
  if (!origin || !destination) {
    return '';
  }

  const directionsUrl = new URL('https://www.google.com/maps/dir/');
  directionsUrl.searchParams.set('api', '1');
  directionsUrl.searchParams.set('origin', origin);
  directionsUrl.searchParams.set('destination', destination);
  return directionsUrl.toString();
}

function getAndroidIntentUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return '';
  }

  try {
    const url = new URL(value.trim());
    if (['http:', 'https:', 'intent:'].includes(url.protocol)) {
      return url.toString();
    }
  } catch {
    return '';
  }

  return '';
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) {
    return '—';
  }

  const totalSeconds = Math.max(0, Math.ceil(seconds));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours} h ${String(minutes).padStart(2, '0')} min`;
  }

  if (minutes > 0) {
    return `${minutes} min ${String(remainingSeconds).padStart(2, '0')} s`;
  }

  return `${remainingSeconds} s`;
}

export default function DriverCard({ ride, simulation }) {
  const demoDetails = generateDemoRideDetails(ride.id);
  const originValue = getLocationLabel(ride.pickup);
  const destinationValue = getLocationLabel(ride.dropoff);
  const origin = originValue || 'Origem não informada';
  const destination = destinationValue || 'Destino não informado';
  const androidIntentUrl = getAndroidIntentUrl(ride.android_intent_url);
  const openUrl =
    androidIntentUrl || buildDirectionsFallback(originValue, destinationValue);

  return (
    <section className="ride-card" aria-label="Informações da corrida">
      <div className="ride-card__heading">
        <div>
          <p className="ride-card__eyebrow">Simulação de viagem</p>
          <h1>Sua viagem</h1>
        </div>
        <span
          className={`ride-card__status ride-card__status--${simulation?.status || 'invalid'}`}
        >
          {simulation
            ? STATUS_LABELS[simulation.status]
            : 'Simulação inválida'}
        </span>
      </div>

      <div className="ride-card__demo-notice" role="note">
        <span>DEMO</span>
        <p>
          Motorista e placa são fictícios. Esta tela não representa uma corrida
          real.
        </p>
      </div>

      <dl className="ride-card__locations">
        <div>
          <dt>Origem</dt>
          <dd>{origin}</dd>
        </div>
        <div>
          <dt>Destino</dt>
          <dd>{destination}</dd>
        </div>
      </dl>

      <div className="ride-card__details">
        <div className="ride-card__driver">
          <span className="ride-card__avatar" aria-hidden="true">
            D
          </span>
          <div className="ride-card__person">
            <h2>Motorista de demonstração</h2>
            <p>{demoDetails.driver.name}</p>
          </div>
        </div>
        <div className="ride-card__vehicle">
          <span className="ride-card__vehicle-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 13l1.2-4A2 2 0 0 1 8.1 7.5h7.8A2 2 0 0 1 17.8 9l1.2 4v5h-2v-1.5H7V18H5v-5zm2.2-1h9.6l-.8-3H8l-.8 3zm.1 2.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm9.4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
            </svg>
          </span>
          <div className="ride-card__person">
            <h2>Veículo simulado</h2>
            <p>
              {demoDetails.vehicle.model} · {demoDetails.vehicle.color}
            </p>
          </div>
          <div className="ride-card__plate">
            <span>Placa fictícia</span>
            <strong>{demoDetails.vehicle.plate}</strong>
          </div>
        </div>
      </div>

      {simulation ? (
        <div className="ride-card__progress">
          <div className="ride-card__progress-label">
            <span>Progresso</span>
            <span>{Math.round(simulation.progress * 100)}%</span>
          </div>
          <div
            className="ride-card__progress-track"
            role="progressbar"
            aria-label="Progresso da corrida"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(simulation.progress * 100)}
          >
            <span
              className="ride-card__progress-fill"
              style={{ width: `${simulation.progress * 100}%` }}
            />
          </div>
          <p className="ride-card__remaining">
            Tempo restante: {formatDuration(simulation.remainingSeconds)}
          </p>
        </div>
      ) : (
        <p className="ride-card__invalid">
          Os dados de início ou duração da simulação são inválidos.
        </p>
      )}

      {openUrl && (
        <a
          className="ride-card__open-link"
          href={openUrl}
          target="_blank"
          rel="noreferrer"
        >
          {androidIntentUrl ? 'Abrir no app' : 'Abrir rota no Maps'}
        </a>
      )}
    </section>
  );
}