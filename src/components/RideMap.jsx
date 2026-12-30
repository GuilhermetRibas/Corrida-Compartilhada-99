import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

const TILE_LAYER_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const TILE_LAYER_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, USGS, and the GIS User Community';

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
    const endpointIcon = L.divIcon({
      className: 'ride-map__endpoint-icon',
      html: '<svg viewBox="0 0 32 38" aria-hidden="true"><path d="M16 1C7.7 1 1 7.7 1 16c0 7.1 4.6 11.7 10 14.6L16 37l5-6.4C26.4 27.7 31 23.1 31 16 31 7.7 24.3 1 16 1Z" fill="#26343c" stroke="#d8e0e4" stroke-width="1"/><circle cx="16" cy="16" r="3.5" fill="#49c9b0"/></svg>',
      iconSize: [32, 38],
      iconAnchor: [16, 37],
    });
    originMarkerRef.current = L.marker(coordinates[0], {
      icon: endpointIcon,
      keyboard: false,
      interactive: false,
    }).addTo(map);
    destinationMarkerRef.current = L.marker(coordinates[coordinates.length - 1], {
      icon: endpointIcon,
      keyboard: false,
      interactive: false,
    }).addTo(map);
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