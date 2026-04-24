import { defineStore } from 'pinia';
import { ref, shallowRef } from 'vue';

export const useMapStore = defineStore('map', () => {
  const map = shallowRef(null);
  const layers = ref([
    {
      id: 'base',
      name: 'OSM 底图',
      description: '基础在线底图',
      visible: true,
      opacity: 1,
    },
    {
      id: 'wmts',
      name: 'GeoServer WMTS',
      description: '通过 FastAPI /wmts 代理加载',
      visible: true,
      opacity: 0.82,
    },
    {
      id: 'wfs',
      name: 'GeoJSON 要素',
      description: '通过 FastAPI /wfs/geojson 动态加载',
      visible: true,
      opacity: 1,
    },
    {
      id: 'query',
      name: '查询结果',
      description: '框选查询高亮图层',
      visible: true,
      opacity: 1,
    },
  ]);
  const selectedFeature = ref(null);
  const measurement = ref(null);
  const health = ref({
    status: 'pending',
    message: '正在检测后端连接...',
  });

  function setMap(instance) {
    map.value = instance;
  }

  function updateLayer(id, patch) {
    const layer = layers.value.find((item) => item.id === id);
    if (!layer) {
      return;
    }
    Object.assign(layer, patch);
  }

  function setSelectedFeature(feature) {
    selectedFeature.value = feature;
  }

  function setMeasurement(payload) {
    measurement.value = payload;
  }

  function setHealth(payload) {
    health.value = payload;
  }

  return {
    health,
    layers,
    map,
    measurement,
    selectedFeature,
    setHealth,
    setMap,
    setMeasurement,
    setSelectedFeature,
    updateLayer,
  };
});
