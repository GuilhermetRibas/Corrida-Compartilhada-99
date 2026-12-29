import React, {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
} from 'react';
import DriverCard from '../components/DriverCard.jsx';
import { getRideById } from '../services/rideCreator.js';
import {
  getRideSimulation,
  normalizePolyline,
} from '../utils/simulation.js';
import './ViewerPage.css';

const RideMap = lazy(() => import('../components/RideMap.jsx'));

const STATUS_LABELS = {
  pending: 'Simulação aguardando início',
  in_progress: 'Simulação em andamento',
  completed: 'Simulação concluída',
};

export default function ViewerPage({ rideId }) {
  const [ride, setRide] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let isCurrent = true;

    setIsLoading(true);
    setRide(null);
    setError('');

    getRideById(rideId)
      .then((result) => {
        if (isCurrent) setRide(result);
      })
      .catch((loadError) => {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Ocorreu um erro inesperado ao carregar a corrida.',
          );
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [rideId]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const routePoints = useMemo(
    () => normalizePolyline(ride?.polyline),
    [ride?.polyline],
  );
  const simulation = useMemo(
    () => (ride ? getRideSimulation(ride, now, routePoints) : null),
    [ride, now, routePoints],
  );

  if (isLoading) {
    return (
      <main className="ride-viewer ride-viewer--message">
        <p role="status">Carregando corrida...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="ride-viewer ride-viewer--message">
        <p role="alert">{error}</p>
      </main>
    );
  }

  if (!ride) {
    return (
      <main className="ride-viewer ride-viewer--message">
        <p role="status">Corrida não encontrada.</p>
      </main>
    );
  }

  const hasValidRoute = routePoints.length >= 2;
  const statusLabel = simulation
    ? STATUS_LABELS[simulation.status]
    : 'Dados da simulação inválidos';

  return (
    <main className="ride-viewer">
      <div className="ride-viewer__map">
        {hasValidRoute ? (
          <Suspense fallback={<div className="ride-viewer__map-empty" />}>
            <RideMap
              routePoints={routePoints}
              vehiclePosition={simulation?.position ?? routePoints[0]}
            />
          </Suspense>
        ) : (
          <div className="ride-viewer__map-empty" role="status">
            <p>Esta corrida não possui uma rota válida para exibir.</p>
          </div>
        )}
      </div>

      <header className="ride-viewer__top">
        <span
          className={`ride-viewer__status ride-viewer__status--${simulation?.status || 'invalid'}`}
          role="status"
        >
          <span aria-hidden="true" />
          {statusLabel}
        </span>
        <span
          className="ride-viewer__demo-badge"
          aria-label="Demonstração com dados fictícios"
        >
          DEMONSTRAÇÃO
        </span>
        {!hasValidRoute && (
          <span className="ride-viewer__route-warning">
            Rota indisponível
          </span>
        )}
      </header>

      <div className="ride-viewer__bottom-sheet">
        <DriverCard ride={ride} simulation={simulation} />
      </div>
    </main>
  );
}