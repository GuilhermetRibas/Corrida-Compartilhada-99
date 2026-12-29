import React from 'react';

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

function getField(record, properties) {
  if (!record || typeof record !== 'object') {
    return '';
  }

  for (const property of properties) {
    const value = record[property];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number') {
      return String(value);
    }
  }

  return '';
}

function getDriverDetails(driver) {
  if (typeof driver === 'string') {
    return driver.trim();
  }

  const name = getField(driver, ['name', 'full_name', 'driver_name']);
  const rating = getField(driver, ['rating', 'score']);
  const details = [
    rating ? `Nota ${rating}` : '',
    getField(driver, ['phone', 'phone_number']),
  ].filter(Boolean);

  if (name && details.length) {
    return `${name} · ${details.join(' · ')}`;
  }

  return name || details.join(' · ') || 'Dados do motorista indisponíveis';
}

function getVehicleDetails(vehicle) {
  if (typeof vehicle === 'string') {
    return vehicle.trim();
  }

  const details = [
    getField(vehicle, ['make', 'brand', 'manufacturer']),
    getField(vehicle, ['model', 'name']),
    getField(vehicle, ['color', 'colour']),
    getField(vehicle, ['plate', 'license_plate', 'registration']),
  ].filter(Boolean);

  return details.join(' · ') || 'Dados do veículo indisponíveis';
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
          <p className="ride-card__eyebrow">
            {ride.provider || 'Corrida compartilhada'}
          </p>
          <h1>Resumo da corrida</h1>
        </div>
        <span
          className={`ride-card__status ride-card__status--${simulation?.status || 'invalid'}`}
        >
          {simulation
            ? STATUS_LABELS[simulation.status]
            : 'Simulação inválida'}
        </span>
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
        <div>
          <h2>Motorista</h2>
          <p>{getDriverDetails(ride.driver)}</p>
        </div>
        <div>
          <h2>Veículo</h2>
          <p>{getVehicleDetails(ride.vehicle)}</p>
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