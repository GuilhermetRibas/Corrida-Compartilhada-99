import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const TILE_LAYER_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_LAYER_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export default function RideMap({ routePoints, vehiclePosition }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const routeLayerRef = useRef(null);
  const originMarkerRef = useRef(null);
  const destinationMarkerRef = useRef(null);
  const vehicleMarkerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return undefined;
    }

    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false,
    });
    L.tileLayer(TILE_LAYER_URL, {
      attribution: TILE_LAYER_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);
    L.control.attribution({ position: 'topright' }).addTo(map);
    mapRef.current = map;

    const resizeMap = () => map.invalidateSize();
    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(resizeMap);

    resizeObserver?.observe(containerRef.current);
    window.addEventListener('resize', resizeMap);
    const resizeTimeout = window.setTimeout(resizeMap, 0);

    return () => {
      window.clearTimeout(resizeTimeout);
      window.removeEventListener('resize', resizeMap);
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      routeLayerRef.current = null;
      originMarkerRef.current = null;
      destinationMarkerRef.current = null;
      vehicleMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || routePoints.length < 2) {
      return;
    }

    routeLayerRef.current?.remove();
    originMarkerRef.current?.remove();
    destinationMarkerRef.current?.remove();
    vehicleMarkerRef.current?.remove();

    const coordinates = routePoints.map(({ lat, lng }) => [lat, lng]);
    const route = L.polyline(coordinates, {
      color: '#2563eb',
      weight: 5,
      opacity: 0.85,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    routeLayerRef.current = route;
    originMarkerRef.current = L.circleMarker(coordinates[0], {
      radius: 7,
      color: '#ffffff',
      weight: 3,
      fillColor: '#16a34a',
      fillOpacity: 1,
    }).addTo(map);
    destinationMarkerRef.current = L.circleMarker(
      coordinates[coordinates.length - 1],
      {
        radius: 7,
        color: '#ffffff',
        weight: 3,
        fillColor: '#dc2626',
        fillOpacity: 1,
      },
    ).addTo(map);
    vehicleMarkerRef.current = L.marker(coordinates[0], {
      icon: L.divIcon({
        className: 'ride-map__vehicle-icon',
        html: '<span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 13l1.2-4A2 2 0 0 1 8.1 7.5h7.8A2 2 0 0 1 17.8 9l1.2 4v5h-2v-1.5H7V18H5v-5zm2.2-1h9.6l-.8-3H8l-.8 3zm.1 2.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm9.4 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg></span>',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      }),
      keyboard: false,
      interactive: false,
      zIndexOffset: 1000,
    }).addTo(map);

    const bounds = route.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
    }
  }, [routePoints]);

  useEffect(() => {
    if (!vehiclePosition || !vehicleMarkerRef.current) {
      return;
    }

    vehicleMarkerRef.current.setLatLng([
      vehiclePosition.lat,
      vehiclePosition.lng,
    ]);
  }, [vehiclePosition]);

  return (
    <div
      ref={containerRef}
      className="ride-viewer__map-canvas"
      role="application"
      aria-label="Mapa da rota da corrida"
    />
  );
}