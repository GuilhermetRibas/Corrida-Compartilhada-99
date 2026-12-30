import React from 'react';
import {
  generateDemoRideDetails,
  getDemoDriverAvatarFilename,
  getDemoVehicleImageFilename,
} from '../utils/generators.js';

export default function DriverCard({ ride }) {
  const details = generateDemoRideDetails(
    ride.id,
    ride.vehicle?.color,
    ride.vehicle?.model,
  );

  return (
    <section className="ride-card" aria-label="Informações da corrida">
      <div className="ride-card__vehicle">
        <span className="ride-card__category">99Pop</span>
        <div className="ride-card__vehicle-info">
          <strong className="ride-card__plate">{details.vehicle.plate}</strong>
          <p>
            {details.vehicle.make} {details.vehicle.model} ·{' '}
            {details.vehicle.color}
          </p>
        </div>
        <img
          className="ride-card__vehicle-art"
          src={`${import.meta.env.BASE_URL}images/vehicles/${getDemoVehicleImageFilename(details.vehicle.color)}`}
          alt={`Ilustração de carro ${details.vehicle.color.toLowerCase()}`}
        />
      </div>

      <div className="ride-card__driver">
        <img
          className="ride-card__avatar"
          src={`${import.meta.env.BASE_URL}images/drivers/${getDemoDriverAvatarFilename(ride.id)}`}
          alt="Foto ilustrativa do motorista"
        />
        <div className="ride-card__driver-info">
          <p className="ride-card__driver-name">
            {details.driver.name.split(/\s+/)[0].toUpperCase()}
            <span aria-hidden="true"> ›</span>
          </p>
          <p className="ride-card__driver-rating">
            <span aria-hidden="true">★</span> {details.driver.rating} ·{' '}
            {details.driver.completedRides.toLocaleString('pt-BR')}+ corridas
          </p>
        </div>
        <div className="ride-card__actions">
          <button
            type="button"
            disabled
            aria-label="Mensagens indisponíveis nesta demonstração"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 5v2h12v-2H6Zm0 4v2h8v-2H6Z" />
            </svg>
          </button>
          <button
            type="button"
            disabled
            aria-label="Ligação indisponível nesta demonstração"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6.6 2 3 4.8-2.1 2.1a15 15 0 0 0 7.6 7.6l2.1-2.1 4.8 3-.7 3.5c-.2 1-1.1 1.7-2.1 1.6C9.8 21.7 2.3 14.2 1.5 4.8 1.4 3.8 2.1 2.9 3.1 2.7L6.6 2Z" />
            </svg>
          </button>
        </div>
      </div>

    </section>
  );
}
