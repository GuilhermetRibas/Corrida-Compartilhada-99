import React, { useEffect, useState } from 'react';
import { getRideById } from '../services/rideCreator.js';

export default function ViewerPage({ rideId }) {
  const [ride, setRide] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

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

  return (
    <main style={{ maxWidth: 540, margin: '0 auto', padding: 16, fontFamily: 'system-ui, sans-serif' }}>
      <h1>Visualizador (Celular B)</h1>
      {isLoading && <p>Carregando corrida...</p>}
      {error && <p role="alert">{error}</p>}
      {!isLoading && !error && !ride && <p>Corrida não encontrada.</p>}
      {ride && (
        <>
          <p>ID da corrida: <strong>{ride.id}</strong></p>
          <p>Origem: <strong>{ride.pickup.address}</strong></p>
          <p>Destino: <strong>{ride.dropoff.address}</strong></p>
        </>
      )}
      <p><a href="#/">Voltar para o criador</a></p>
    </main>
  );
}