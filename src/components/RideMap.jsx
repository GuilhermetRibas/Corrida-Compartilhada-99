import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const TILE_LAYER_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_LAYER_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export default function RideMap({
  routePoints,
  vehiclePosition,
  vehicleBearing,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const routeLayerRef = useRef(null);
  const originMarkerRef = useRef(null);
  const destinationMarkerRef = useRef(null);
  const vehicleMarkerRef = useRef(null);
  const vehicleRotationRef = useRef(null);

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
    vehicleRotationRef.current = null;

    const coordinates = routePoints.map(({ lat, lng }) => [lat, lng]);
    const route = L.polyline(coordinates, {
      color: '#000000',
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
        html: `<img src="${import.meta.env.BASE_URL}images/map-car.png" alt="">`,
        iconSize: [42, 48],
        iconAnchor: [21, 24],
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

    const vehicleImage =
      vehicleMarkerRef.current.getElement()?.querySelector('img');
    if (!vehicleImage) {
      return;
    }

    const desiredRotation = (vehicleBearing ?? 0) + 45;
    const previousRotation = vehicleRotationRef.current;
    const rotation =
      previousRotation === null
        ? desiredRotation
        : previousRotation +
          (((desiredRotation - previousRotation + 180) % 360 + 360) % 360) -
          180;

    vehicleRotationRef.current = rotation;
    vehicleImage.style.transform = `rotate(${rotation}deg)`;
  }, [vehiclePosition, vehicleBearing]);

  return (
    <div
      ref={containerRef}
      className="ride-viewer__map-canvas"
      role="application"
      aria-label="Mapa da rota da corrida"
    />
  );
}