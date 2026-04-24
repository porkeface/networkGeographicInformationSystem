import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000',
  timeout: 10000,
});

export const appLayerName = import.meta.env.VITE_GEOSERVER_LAYER ?? 'lab2:xiamen';

export function getApiBaseUrl() {
  return api.defaults.baseURL;
}

export function buildWmtsTileUrl(layerName, z, x, y) {
  return `${getApiBaseUrl()}/wmts/${encodeURIComponent(layerName)}/${z}/${x}/${y}`;
}

export async function fetchHealth() {
  const response = await api.get('/health');
  return response.data;
}

export async function fetchWfsFeatures(bbox) {
  const response = await api.get('/wfs/geojson', {
    params: {
      typename: appLayerName,
      bbox,
    },
  });
  return response.data;
}
