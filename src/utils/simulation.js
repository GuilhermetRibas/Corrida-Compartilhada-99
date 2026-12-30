const EARTH_RADIUS_METERS = 6371008.8;

function isValidPoint(point) {
  return (
    point &&
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    point.lat >= -90 &&
    point.lat <= 90 &&
    point.lng >= -180 &&
    point.lng <= 180
  );
}

function coordinateValue(value) {
  if (typeof value !== 'number' && typeof value !== 'string') {
    return null;
  }

  if (typeof value === 'string' && value.trim() === '') {
    return null;
  }

  const coordinate = Number(value);
  return Number.isFinite(coordinate) ? coordinate : null;
}

function decodeEncodedPolyline(encoded) {
  const points = [];
  let index = 0;
  let latitude = 0;
  let longitude = 0;

  while (index < encoded.length) {
    const deltas = [];

    for (let coordinate = 0; coordinate < 2; coordinate += 1) {
      let value = 0;
      let shift = 0;
      let byte;

      do {
        if (index >= encoded.length || shift > 30) {
          return [];
        }

        byte = encoded.charCodeAt(index) - 63;
        index += 1;

        if (byte < 0 || byte > 63) {
          return [];
        }

        value += (byte & 0x1f) * 2 ** shift;
        shift += 5;
      } while (byte >= 0x20);

      deltas.push(value % 2 === 1 ? -(value + 1) / 2 : value / 2);
    }

    latitude += deltas[0];
    longitude += deltas[1];
    const point = { lat: latitude / 1e5, lng: longitude / 1e5 };

    if (!isValidPoint(point)) {
      return [];
    }

    points.push(point);
  }

  return points;
}

function normalizeCoordinateArray(coordinates, order) {
  if (!Array.isArray(coordinates)) {
    return [];
  }

  const points = [];

  for (const coordinate of coordinates) {
    let point;

    if (Array.isArray(coordinate) && coordinate.length >= 2) {
      const first = coordinateValue(coordinate[0]);
      const second = coordinateValue(coordinate[1]);

      if (first === null || second === null) {
        return [];
      }

      point =
        order === 'longitude-latitude'
          ? { lat: second, lng: first }
          : { lat: first, lng: second };
    } else if (coordinate && typeof coordinate === 'object') {
      const lat = coordinateValue(
        coordinate.lat ?? coordinate.latitude,
      );
      const lng = coordinateValue(
        coordinate.lng ?? coordinate.lon ?? coordinate.longitude,
      );

      if (lat === null || lng === null) {
        return [];
      }

      point = { lat, lng };
    } else {
      return [];
    }

    if (!isValidPoint(point)) {
      return [];
    }

    const previous = points[points.length - 1];
    if (!previous || previous.lat !== point.lat || previous.lng !== point.lng) {
      points.push(point);
    }
  }

  return points.length >= 2 ? points : [];
}

function normalizePolylineValue(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (!trimmed) {
      return [];
    }

    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        return normalizePolylineValue(JSON.parse(trimmed));
      } catch {
        return [];
      }
    }

    return normalizeCoordinateArray(decodeEncodedPolyline(trimmed), 'latitude-longitude');
  }

  if (Array.isArray(value)) {
    return normalizeCoordinateArray(value, 'latitude-longitude');
  }

  if (!value || typeof value !== 'object') {
    return [];
  }

  if (value.type === 'Feature') {
    return normalizePolylineValue(value.geometry);
  }

  if (value.type === 'FeatureCollection' && Array.isArray(value.features)) {
    const line = value.features.find(
      (feature) => feature?.geometry?.type === 'LineString',
    );
    return line ? normalizePolylineValue(line.geometry) : [];
  }

  if (value.type === 'LineString') {
    return normalizeCoordinateArray(value.coordinates, 'longitude-latitude');
  }

  for (const property of [
    'encoded',
    'encoded_polyline',
    'encodedPolyline',
    'polyline',
    'points',
    'path',
    'coordinates',
  ]) {
    if (value[property] !== undefined) {
      return normalizePolylineValue(value[property]);
    }
  }

  return [];
}

export function normalizePolyline(polyline) {
  return normalizePolylineValue(polyline);
}

function distanceBetween(first, second) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDifference = toRadians(second.lat - first.lat);
  const longitudeDifference = toRadians(second.lng - first.lng);
  const firstLatitude = toRadians(first.lat);
  const secondLatitude = toRadians(second.lat);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_METERS *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

function getRouteSegmentAtProgress(points, progress) {
  if (!Array.isArray(points) || points.length < 2) {
    return null;
  }

  const normalizedProgress = Math.min(1, Math.max(0, Number(progress) || 0));
  const segments = [];
  let totalDistance = 0;

  for (let index = 1; index < points.length; index += 1) {
    const segmentLength = distanceBetween(points[index - 1], points[index]);
    if (segmentLength > 0) {
      segments.push({
        start: points[index - 1],
        end: points[index],
        length: segmentLength,
      });
      totalDistance += segmentLength;
    }
  }

  if (totalDistance === 0) {
    return null;
  }

  const targetDistance = totalDistance * normalizedProgress;
  let distanceBeforeSegment = 0;

  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    const distanceAfterSegment = distanceBeforeSegment + segment.length;

    if (targetDistance < distanceAfterSegment || index === segments.length - 1) {
      return {
        ...segment,
        progress: (targetDistance - distanceBeforeSegment) / segment.length,
      };
    }

    distanceBeforeSegment += segment.length;
  }

  return null;
}

export function interpolateRoutePosition(points, progress) {
  if (!Array.isArray(points) || points.length < 2) {
    return null;
  }

  const segment = getRouteSegmentAtProgress(points, progress);
  if (!segment) {
    return { ...points[0] };
  }

  return {
    lat:
      segment.start.lat +
      (segment.end.lat - segment.start.lat) * segment.progress,
    lng:
      segment.start.lng +
      (segment.end.lng - segment.start.lng) * segment.progress,
  };
}

export function interpolateRouteBearing(points, progress) {
  const segment = getRouteSegmentAtProgress(points, progress);
  if (!segment) {
    return null;
  }

  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const startLatitude = toRadians(segment.start.lat);
  const endLatitude = toRadians(segment.end.lat);
  const longitudeDifference = toRadians(segment.end.lng - segment.start.lng);
  const y = Math.sin(longitudeDifference) * Math.cos(endLatitude);
  const x =
    Math.cos(startLatitude) * Math.sin(endLatitude) -
    Math.sin(startLatitude) * Math.cos(endLatitude) *
      Math.cos(longitudeDifference);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI;

  return (bearing + 360) % 360;
}

export function getRideSimulation(ride, now = Date.now(), routePoints) {
  if (!ride || ride.started_at === null || ride.started_at === undefined) {
    return null;
  }

  const startTime = Date.parse(ride.started_at);
  const durationSeconds = Number(ride.duration_sec);
  const currentTime = now instanceof Date ? now.getTime() : Number(now);

  if (
    !Number.isFinite(startTime) ||
    ride.duration_sec === null ||
    ride.duration_sec === undefined ||
    ride.duration_sec === '' ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds < 0 ||
    !Number.isFinite(currentTime)
  ) {
    return null;
  }

  const endTime = startTime + durationSeconds * 1000;
  if (!Number.isFinite(endTime)) {
    return null;
  }

  const status =
    currentTime < startTime
      ? 'pending'
      : currentTime < endTime
        ? 'in_progress'
        : 'completed';
  const progress =
    durationSeconds === 0
      ? status === 'pending'
        ? 0
        : 1
      : Math.min(1, Math.max(0, (currentTime - startTime) / (durationSeconds * 1000)));
  const points = routePoints ?? normalizePolyline(ride.polyline);

  return {
    status,
    progress,
    remainingSeconds: Math.ceil(Math.max(0, endTime - currentTime) / 1000),
    position: interpolateRoutePosition(points, progress),
    bearing: interpolateRouteBearing(points, progress),
  };
}