<script setup>
import { computed } from 'vue';

import { useMapStore } from '@/stores/mapStore';

const store = useMapStore();
const layerList = computed(() => store.layers);

function toggleLayer(id, value) {
  store.updateLayer(id, { visible: value });
}

function changeOpacity(id, value) {
  store.updateLayer(id, { opacity: value / 100 });
}
</script>

<template>
  <section class="panel">
    <div class="layer-list">
      <div
        v-for="layer in layerList"
        :key="layer.id"
        :class="['layer-item', { hidden: !layer.visible }]"
      >
        <div class="layer-main">
          <div class="layer-info">
            <span class="layer-name">{{ layer.name }}</span>
            <span class="layer-desc">{{ layer.description }}</span>
          </div>
          <el-switch
            :model-value="layer.visible"
            size="small"
            @change="(value) => toggleLayer(layer.id, value)"
          />
        </div>

        <div v-show="layer.visible" class="layer-settings">
          <div class="setting-row">
            <span class="setting-label">透明度</span>
            <el-slider
              :min="0"
              :max="100"
              :model-value="Math.round(layer.opacity * 100)"
              size="small"
              @input="(value) => changeOpacity(layer.id, value)"
            />
            <span class="setting-value">{{ Math.round(layer.opacity * 100) }}%</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
}

.layer-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.layer-item {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  border: 1px solid #f0f0f0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.layer-item.hidden {
  opacity: 0.7;
  background: #fafafa;
}

.layer-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.layer-info {
  display: flex;
  flex-direction: column;
}

.layer-name {
  font-size: 14px;
  font-weight: 600;
  color: #262626;
}

.layer-desc {
  font-size: 11px;
  color: #8c8c8c;
}

.layer-settings {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed #f0f0f0;
}

.setting-row {
  display: grid;
  grid-template-columns: 45px 1fr 35px;
  align-items: center;
  gap: 10px;
}

.setting-label {
  font-size: 11px;
  color: #595959;
}

.setting-value {
  font-size: 11px;
  color: #8c8c8c;
  text-align: right;
}

:deep(.el-slider) {
  height: 20px;
}

:deep(.el-slider__runway) {
  height: 4px;
  margin: 8px 0;
}

:deep(.el-slider__bar) {
  height: 4px;
}

:deep(.el-slider__button) {
  width: 12px;
  height: 12px;
}
</style>
