<script setup>
import { computed, ref } from 'vue';

import { getApiBaseUrl } from '@/api/geo';
import { useMap } from '@/composables/useMap';
import { useMapStore } from '@/stores/mapStore';

import FeatureInfoPanel from './FeatureInfoPanel.vue';
import LayerControl from './LayerControl.vue';
import MeasureTool from './MeasureTool.vue';
import QueryPanel from './QueryPanel.vue';

const targetRef = ref(null);
const store = useMapStore();
const {
  activeMeasureMode,
  activateBboxQuery,
  appLayerName,
  clearMeasurement,
  clearQueryResults,
  isLoadingFeatures,
  mapReady,
  refreshWfsLayer,
  resetView,
  setMeasureMode,
  statusMessage,
  zoomToData,
} = useMap(targetRef);

const apiBaseUrl = getApiBaseUrl();
const selectedFeature = computed(() => store.selectedFeature);
const measurement = computed(() => store.measurement);
const health = computed(() => store.health);

const showQueryPanel = ref(true);
const showLayerControl = ref(true);
</script>

<template>
  <div class="map-wrapper">
    <!-- Main Map Canvas -->
    <div
      ref="targetRef"
      class="map-canvas"
    />

    <!-- Floating Header -->
    <header class="floating-header">
      <div class="logo-area">
        <div class="logo-icon">GIS</div>
        <div class="title-group">
          <h1>WebGIS 实验平台</h1>
          <div class="status-tags">
            <span :class="['tag', mapReady ? 'ready' : 'pending']">
              {{ mapReady ? '● 地图就绪' : '○ 初始化...' }}
            </span>
            <span class="tag layer-tag">图层: {{ appLayerName }}</span>
          </div>
        </div>
      </div>
    </header>

    <!-- Left Controls Container -->
    <div class="controls-left">
      <div class="control-group">
        <div class="control-header" @click="showQueryPanel = !showQueryPanel">
          <span>🔍 查询与量测</span>
          <i :class="['arrow', { expanded: showQueryPanel }]">▾</i>
        </div>
        <div v-show="showQueryPanel" class="control-content">
          <QueryPanel
            :api-base-url="apiBaseUrl"
            :health="health"
            :layer-name="appLayerName"
            :loading="isLoadingFeatures"
            :status-message="statusMessage"
            @bbox-query="activateBboxQuery"
            @clear-query="clearQueryResults"
            @refresh="refreshWfsLayer"
            @reset-view="resetView"
            @zoom-data="zoomToData"
          />
          <MeasureTool
            class="mt-10"
            :active-mode="activeMeasureMode"
            :result="measurement"
            @clear="clearMeasurement"
            @measure="setMeasureMode"
          />
        </div>
      </div>
    </div>

    <!-- Right Controls Container -->
    <div class="controls-right">
      <div class="control-group">
        <div class="control-header" @click="showLayerControl = !showLayerControl">
          <span>📚 图层管理</span>
          <i :class="['arrow', { expanded: showLayerControl }]">▾</i>
        </div>
        <div v-show="showLayerControl" class="control-content">
          <LayerControl />
        </div>
      </div>
    </div>

    <!-- Bottom Feature Info -->
    <transition name="slide-up">
      <div v-if="selectedFeature" class="feature-info-overlay">
        <FeatureInfoPanel :feature="selectedFeature" />
        <button class="close-btn" @click="store.setSelectedFeature(null)">×</button>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.map-wrapper {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background-color: #f0f2f5;
}

.map-canvas {
  width: 100%;
  height: 100%;
}

/* Floating Header Styles */
.floating-header {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 1000;
  pointer-events: none;
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 15px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.3);
  pointer-events: auto;
}

.logo-icon {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-weight: bold;
  font-size: 14px;
}

.title-group h1 {
  margin: 0;
  font-size: 18px;
  color: #1f2d3d;
  font-weight: 700;
}

.status-tags {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  background: #f0f2f5;
  color: #5c6b77;
}

.tag.ready {
  color: #52c41a;
  background: #f6ffed;
}

.tag.pending {
  color: #faad14;
  background: #fffbe6;
}

.tag.layer-tag {
  background: #e6f7ff;
  color: #1890ff;
}

/* Controls Layout */
.controls-left {
  position: absolute;
  top: 110px;
  left: 20px;
  z-index: 1000;
  width: 320px;
  max-height: calc(100vh - 140px);
  overflow-y: auto;
  scrollbar-width: none; /* Firefox */
}

.controls-right {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 1000;
  width: 300px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  scrollbar-width: none;
}

.controls-left::-webkit-scrollbar,
.controls-right::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}

.control-group {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  margin-bottom: 15px;
  overflow: hidden;
}

.control-header {
  padding: 12px 16px;
  font-weight: 600;
  color: #1f2d3d;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  user-select: none;
  background: rgba(255, 255, 255, 0.5);
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.control-header:hover {
  background: rgba(255, 255, 255, 0.8);
}

.arrow {
  transition: transform 0.3s;
  font-style: normal;
}

.arrow.expanded {
  transform: rotate(180deg);
}

.control-content {
  padding: 0;
}

/* Feature Info Overlay */
.feature-info-overlay {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1001;
  width: 500px;
  max-width: 90vw;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(15px);
  border-radius: 20px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.5);
  padding: 5px;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  border: none;
  background: none;
  font-size: 24px;
  color: #909399;
  cursor: pointer;
  line-height: 1;
  padding: 5px;
}

.close-btn:hover {
  color: #f56c6c;
}

.mt-10 {
  margin-top: 10px;
}

/* Transitions */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translate(-50%, 100%);
  opacity: 0;
}

/* Deep overrides for nested panels to remove their own backgrounds/shadows */
:deep(.panel) {
  background: transparent !important;
  box-shadow: none !important;
  border: none !important;
  padding: 15px !important;
}

@media (max-width: 768px) {
  .controls-left, .controls-right {
    width: calc(100vw - 40px);
    left: 20px;
    right: 20px;
  }
  .controls-right {
    top: auto;
    bottom: 20px;
  }
  .feature-info-overlay {
    bottom: 10px;
    width: calc(100vw - 20px);
  }
}
</style>
