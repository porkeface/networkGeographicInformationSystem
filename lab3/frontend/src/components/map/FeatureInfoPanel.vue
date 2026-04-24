<script setup>
import { computed } from 'vue';

const props = defineProps({
  feature: {
    type: Object,
    default: null,
  },
});

const entries = computed(() => {
  if (!props.feature?.properties) {
    return [];
  }

  return Object.entries(props.feature.properties);
});
</script>

<template>
  <section class="panel">
    <header class="feature-header">
      <div class="title-wrap">
        <h3>要素详情</h3>
        <span class="type-tag">{{ feature?.geometryType || 'Unknown' }}</span>
      </div>
      <div class="id-badge">ID: {{ feature?.id ?? 'N/A' }}</div>
    </header>

    <div v-if="feature" class="feature-content">
      <el-scrollbar max-height="300px">
        <div class="property-grid">
          <div
            v-for="[key, value] in entries"
            :key="key"
            class="property-card"
          >
            <span class="prop-key">{{ key }}</span>
            <span class="prop-value">{{ value ?? '-' }}</span>
          </div>
        </div>
      </el-scrollbar>
    </div>
    
    <div v-else class="empty-state">
      <div class="empty-icon">📍</div>
      <p>未选中任何要素</p>
      <span>点击地图上的要素查看详细属性</span>
    </div>
  </section>
</template>

<style scoped>
.panel {
  padding: 10px;
}

.feature-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 10px;
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-wrap h3 {
  margin: 0;
  font-size: 16px;
  color: #262626;
}

.type-tag {
  background: #e6f7ff;
  color: #1890ff;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
}

.id-badge {
  font-size: 11px;
  color: #8c8c8c;
  background: #f5f5f5;
  padding: 2px 8px;
  border-radius: 10px;
}

.feature-content {
  padding: 0 5px;
}

.property-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 8px;
  padding: 5px;
}

.property-card {
  background: #fcfcfc;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.prop-key {
  font-size: 10px;
  color: #8c8c8c;
  text-transform: uppercase;
}

.prop-value {
  font-size: 13px;
  color: #262626;
  font-weight: 500;
  word-break: break-all;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 32px;
  margin-bottom: 10px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
  color: #262626;
  font-weight: 600;
}

.empty-state span {
  font-size: 12px;
  color: #8c8c8c;
}

@media (max-width: 500px) {
  .property-grid {
    grid-template-columns: 1fr;
  }
}
</style>
