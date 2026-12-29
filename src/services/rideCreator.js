import { supabase } from './supabaseClient.js';
import { geocodeAddress } from './geocoding.js';
import { getDrivingRoute } from './routing.js';
import { generateDemoRideDetails } from '../utils/generators.js';

export async function createRide({ origin, destination }) {
  const originAddress = typeof origin === 'string' ? origin.trim() : '';
  const destinationAddress =
    typeof destination === 'string' ? destination.trim() : '';

  if (!originAddress || !destinationAddress) {
    throw new Error('Informe os endereços de origem e destino.');
  }

  const pickup = await geocodeAddress(originAddress);
  const dropoff = await geocodeAddress(destinationAddress);
  const route = await getDrivingRoute(pickup, dropoff);
  const id = crypto.randomUUID();
  const demoDetails = generateDemoRideDetails(id);
  const { error } = await supabase.from('rides').insert({
    id,
    provider: 'Demonstração',
    pickup: {
      address: pickup.address,
      query: originAddress,
      lat: pickup.lat,
      lng: pickup.lng,
    },
    dropoff: {
      address: dropoff.address,
      query: destinationAddress,
      lat: dropoff.lat,
      lng: dropoff.lng,
    },
    polyline: route.polyline,
    duration_sec: route.duration_sec,
    started_at: new Date().toISOString(),
    driver: demoDetails.driver,
    vehicle: demoDetails.vehicle,
  });

  if (error) {
    throw new Error(`Não foi possível salvar a corrida: ${error.message}`);
  }

  const shareUrl = new URL(window.location.href);
  shareUrl.hash = `/r/${id}`;

  return {
    id,
    url: shareUrl.toString(),
    origin: pickup.address,
    destination: dropoff.address,
    duration_sec: route.duration_sec,
  };
}

export async function getRideById(id) {
  const { data, error } = await supabase
    .from('rides')
    .select(
      'id, provider, pickup, dropoff, polyline, duration_sec, started_at, driver, vehicle, android_intent_url',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(`Não foi possível carregar a corrida: ${error.message}`);
  }

  return data;
}