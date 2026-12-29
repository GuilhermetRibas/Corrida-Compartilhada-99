import { supabase } from './supabaseClient.js';

export async function createRide({ origin, destination }) {
  const id = crypto.randomUUID();
  const { error } = await supabase.from('rides').insert({
    id,
    provider: '99',
    pickup: { address: origin },
    dropoff: { address: destination },
    polyline: [],
    duration_sec: 0,
    started_at: new Date().toISOString(),
    driver: {},
    vehicle: {},
  });

  if (error) {
    throw new Error(`Não foi possível salvar a corrida: ${error.message}`);
  }

  const shareUrl = new URL(window.location.href);
  shareUrl.hash = `/r/${id}`;

  return { id, url: shareUrl.toString() };
}

export async function getRideById(id) {
  const { data, error } = await supabase
    .from('rides')
    .select('id, pickup, dropoff')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(`Não foi possível carregar a corrida: ${error.message}`);
  }

  return data;
}