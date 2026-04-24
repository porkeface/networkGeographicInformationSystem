import { fromLonLat, toLonLat, transformExtent } from 'ol/proj';

export function getDefaultCenter() {
  const lon = Number(import.meta.env.VITE_DEFAULT_CENTER_LON ?? 118.1);
  const lat = Number(import.meta.env.VITE_DEFAULT_CENTER_LAT ?? 24.48);
  return fromLonLat([lon, lat]);
}

export function getDefaultZoom() {
  return Number(import.meta.env.VITE_DEFAULT_ZOOM ?? 11);
}

export function toBboxString(extent, sourceProjection = 'EPSG:3857') {
  const transformed = transformExtent(extent, sourceProjection, 'EPSG:4326');
  return transformed.map((value) => Number(value.toFixed(6))).join(',');
}

export function formatCoordinate3857(coordinate) {
  const [lon, lat] = toLonLat(coordinate);
  return `${lon.toFixed(6)}, ${lat.toFixed(6)}`;
}

export function isExtentValid(extent) {
  return extent.every((value) => Number.isFinite(value));
}
