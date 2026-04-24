import { onMounted, onUnmounted, ref, watch } from 'vue';
import GeoJSON from 'ol/format/GeoJSON';
import { Draw, defaults as defaultInteractions } from 'ol/interaction';
import { createBox } from 'ol/interaction/Draw';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import Map from 'ol/Map';
import View from 'ol/View';
import { bbox as bboxStrategy } from 'ol/loadingstrategy';
import { defaults as defaultControls, FullScreen, ScaleLine } from 'ol/control';
import { getArea, getLength } from 'ol/sphere';
import OSM from 'ol/source/OSM';
import VectorSource from 'ol/source/Vector';
import XYZ from 'ol/source/XYZ';
import { Fill, Stroke, Style, Circle as CircleStyle } from 'ol/style';

import { appLayerName, buildWmtsTileUrl, fetchHealth, fetchWfsFeatures } from '@/api/geo';
import { useMapStore } from '@/stores/mapStore';
import {
  formatCoordinate3857,
  getDefaultCenter,
  getDefaultZoom,
  isExtentValid,
  toBboxString,
} from '@/utils/projection';

const featureStyle = new Style({
  fill: new Fill({
    color: 'rgba(37, 99, 235, 0.18)',
  }),
  stroke: new Stroke({
    color: '#2563eb',
    width: 2,
  }),
  image: new CircleStyle({
    radius: 6,
    fill: new Fill({ color: '#2563eb' }),
    stroke: new Stroke({ color: '#ffffff', width: 2 }),
  }),
});

const queryStyle = new Style({
  fill: new Fill({
    color: 'rgba(234, 88, 12, 0.2)',
  }),
  stroke: new Stroke({
    color: '#ea580c',
    width: 2,
  }),
  image: new CircleStyle({
    radius: 6,
    fill: new Fill({ color: '#ea580c' }),
    stroke: new Stroke({ color: '#ffffff', width: 2 }),
  }),
});

const measureStyle = new Style({
  fill: new Fill({
    color: 'rgba(220, 38, 38, 0.14)',
  }),
  stroke: new Stroke({
    color: '#dc2626',
    width: 2,
    lineDash: [8, 6],
  }),
  image: new CircleStyle({
    radius: 5,
    fill: new Fill({ color: '#dc2626' }),
    stroke: new Stroke({ color: '#ffffff', width: 2 }),
  }),
});

export function useMap(targetRef) {
  const store = useMapStore();
  const mapReady = ref(false);
  const isLoadingFeatures = ref(false);
  const activeMeasureMode = ref('none');
  const statusMessage = ref('地图初始化中...');

  const wfsSource = new VectorSource({
    format: new GeoJSON(),
    strategy: bboxStrategy,
    loader: async (extent, _resolution, projection) => {
      try {
        isLoadingFeatures.value = true;
        statusMessage.value = '正在加载 WFS 要素...';
        const data = await fetchWfsFeatures(toBboxString(extent, projection.getCode()));
        const features = wfsSource
          .getFormat()
          .readFeatures(data, {
            dataProjection: 'EPSG:4326',
            featureProjection: projection.getCode(),
          });
        wfsSource.clear(true);
        wfsSource.addFeatures(features);
        statusMessage.value = `已加载 ${features.length} 个要素`;
      } catch (error) {
        console.error(error);
        statusMessage.value = 'WFS 要素加载失败，请检查后端或图层名';
      } finally {
        isLoadingFeatures.value = false;
      }
    },
  });
  const querySource = new VectorSource();
  const measureSource = new VectorSource();
  const sketchSource = new VectorSource();

  let map;
  let layersById = {};
  let measureDraw = null;
  let bboxDraw = null;

  function clearInteractions() {
    if (measureDraw && map) {
      map.removeInteraction(measureDraw);
      measureDraw = null;
    }
    if (bboxDraw && map) {
      map.removeInteraction(bboxDraw);
      bboxDraw = null;
    }
  }

  function applyLayerState() {
    store.layers.forEach((layerState) => {
      const layer = layersById[layerState.id];
      if (!layer) {
        return;
      }
      layer.setVisible(layerState.visible);
      layer.setOpacity(layerState.opacity);
    });
  }

  function setMeasurementResult(geometry) {
    if (!geometry) {
      store.setMeasurement(null);
      return;
    }
    const isLine = geometry.getType() === 'LineString';
    const rawValue = isLine
      ? getLength(geometry, { projection: 'EPSG:3857' })
      : getArea(geometry, { projection: 'EPSG:3857' });
    const unit = isLine ? (rawValue > 1000 ? 'km' : 'm') : rawValue > 1000000 ? 'km²' : 'm²';
    const value =
      unit === 'km'
        ? rawValue / 1000
        : unit === 'km²'
          ? rawValue / 1000000
          : rawValue;

    store.setMeasurement({
      mode: isLine ? 'length' : 'area',
      value: `${value.toFixed(2)} ${unit}`,
    });
  }

  function bindIdentify() {
    map.on('singleclick', (event) => {
      if (bboxDraw || activeMeasureMode.value !== 'none') {
        return;
      }

      const feature = map.forEachFeatureAtPixel(
        event.pixel,
        (candidate) => candidate,
        {
          layerFilter: (layer) => layer === layersById.wfs || layer === layersById.query,
        }
      );

      if (!feature) {
        store.setSelectedFeature(null);
        statusMessage.value = `当前坐标：${formatCoordinate3857(event.coordinate)}`;
        return;
      }

      const properties = { ...feature.getProperties() };
      delete properties.geometry;
      store.setSelectedFeature({
        id: feature.getId() ?? properties.id ?? null,
        geometryType: feature.getGeometry()?.getType() ?? 'Unknown',
        properties,
      });
      statusMessage.value = '已选中要素，可在右侧查看属性';
    });
  }

  async function checkHealth() {
    try {
      const data = await fetchHealth();
      store.setHealth({
        status: data.status === 'ok' ? 'ok' : 'error',
        message: data.status === 'ok' ? '后端连接正常' : '后端状态异常',
      });
    } catch (error) {
      console.error(error);
      const isCorsError = error?.message?.includes('Network Error') || error?.code === 'ERR_NETWORK';
      store.setHealth({
        status: 'error',
        message: isCorsError
          ? '浏览器访问后端失败，请确认 FastAPI 已重启并允许跨域'
          : '后端请求失败，请检查 FastAPI、GeoServer 和 PostGIS',
      });
    }
  }

  function refreshWfsLayer() {
    querySource.clear();
    wfsSource.clear(true);
    wfsSource.refresh();
  }

  function setMeasureMode(mode) {
    clearInteractions();
    activeMeasureMode.value = mode;
    measureSource.clear();
    store.setMeasurement(null);

    if (mode === 'none') {
      statusMessage.value = '已退出量测模式';
      return;
    }

    measureDraw = new Draw({
      source: measureSource,
      type: mode === 'length' ? 'LineString' : 'Polygon',
      style: measureStyle,
    });

    measureDraw.on('drawstart', () => {
      measureSource.clear();
      statusMessage.value = mode === 'length' ? '开始绘制测距线段' : '开始绘制测面积多边形';
    });

    measureDraw.on('drawend', (event) => {
      setMeasurementResult(event.feature.getGeometry());
      statusMessage.value = '量测完成';
    });

    map.addInteraction(measureDraw);
  }

  async function activateBboxQuery() {
    clearInteractions();
    activeMeasureMode.value = 'none';
    sketchSource.clear();
    statusMessage.value = '拖拽绘制矩形范围后开始查询';

    bboxDraw = new Draw({
      source: sketchSource,
      type: 'Circle',
      geometryFunction: createBox(),
      style: queryStyle,
    });

    bboxDraw.on('drawend', async (event) => {
      try {
        const bbox = toBboxString(event.feature.getGeometry().getExtent());
        statusMessage.value = '正在执行 BBOX 查询...';
        const data = await fetchWfsFeatures(bbox);
        const features = new GeoJSON().readFeatures(data, {
          dataProjection: 'EPSG:4326',
          featureProjection: 'EPSG:3857',
        });
        querySource.clear();
        querySource.addFeatures(features);
        statusMessage.value = `BBOX 查询完成，共 ${features.length} 个要素`;
      } catch (error) {
        console.error(error);
        statusMessage.value = 'BBOX 查询失败';
      } finally {
        if (bboxDraw) {
          map.removeInteraction(bboxDraw);
          bboxDraw = null;
        }
        sketchSource.clear();
      }
    });

    map.addInteraction(bboxDraw);
  }

  function clearQueryResults() {
    querySource.clear();
    sketchSource.clear();
    store.setSelectedFeature(null);
    statusMessage.value = '已清除查询结果';
  }

  function clearMeasurement() {
    setMeasureMode('none');
    measureSource.clear();
    store.setMeasurement(null);
  }

  function zoomToData() {
    const extents = [wfsSource.getExtent(), querySource.getExtent()].filter(isExtentValid);
    if (!extents.length) {
      statusMessage.value = '当前没有可缩放的数据范围';
      return;
    }

    const merged = extents.reduce(
      (result, extent) => [
        Math.min(result[0], extent[0]),
        Math.min(result[1], extent[1]),
        Math.max(result[2], extent[2]),
        Math.max(result[3], extent[3]),
      ],
      extents[0]
    );

    map.getView().fit(merged, {
      duration: 600,
      padding: [60, 60, 60, 420],
      maxZoom: 15,
    });
    statusMessage.value = '已缩放至数据范围';
  }

  function resetView() {
    map.getView().animate({
      center: getDefaultCenter(),
      zoom: getDefaultZoom(),
      duration: 500,
    });
    statusMessage.value = '已回到默认视角';
  }

  onMounted(async () => {
    const baseLayer = new TileLayer({
      source: new OSM(),
    });
    const wmtsLayer = new TileLayer({
      source: new XYZ({
        crossOrigin: 'anonymous',
        tileUrlFunction: (tileCoord) => {
          if (!tileCoord) {
            return '';
          }
          const [z, x, yValue] = tileCoord;
          const y = -yValue - 1;
          return buildWmtsTileUrl(appLayerName, z, x, y);
        },
      }),
    });
    const wfsLayer = new VectorLayer({
      source: wfsSource,
      style: featureStyle,
    });
    const queryLayer = new VectorLayer({
      source: querySource,
      style: queryStyle,
    });
    const sketchLayer = new VectorLayer({
      source: sketchSource,
      style: queryStyle,
    });
    const measureLayer = new VectorLayer({
      source: measureSource,
      style: measureStyle,
    });

    layersById = {
      base: baseLayer,
      wmts: wmtsLayer,
      wfs: wfsLayer,
      query: queryLayer,
    };

    map = new Map({
      target: targetRef.value,
      layers: [baseLayer, wmtsLayer, wfsLayer, queryLayer, sketchLayer, measureLayer],
      view: new View({
        center: getDefaultCenter(),
        zoom: getDefaultZoom(),
        minZoom: 2,
        maxZoom: 19,
      }),
      controls: defaultControls().extend([new ScaleLine(), new FullScreen()]),
      interactions: defaultInteractions(),
    });

    store.setMap(map);
    applyLayerState();
    bindIdentify();
    mapReady.value = true;
    statusMessage.value = '地图初始化完成';

    await checkHealth();
    refreshWfsLayer();
  });

  onUnmounted(() => {
    clearInteractions();
    if (map) {
      map.setTarget(null);
    }
    store.setMap(null);
  });

  watch(
    () => store.layers.map(({ id, visible, opacity }) => ({ id, visible, opacity })),
    () => {
      applyLayerState();
    },
    { deep: true }
  );

  return {
    activeMeasureMode,
    appLayerName,
    clearMeasurement,
    clearQueryResults,
    isLoadingFeatures,
    mapReady,
    refreshWfsLayer,
    resetView,
    setMeasureMode,
    statusMessage,
    activateBboxQuery,
    zoomToData,
  };
}
