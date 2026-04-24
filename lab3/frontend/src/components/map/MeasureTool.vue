<script setup>
defineProps({
  activeMode: {
    type: String,
    required: true,
  },
  result: {
    type: Object,
    default: null,
  },
});

defineEmits(['measure', 'clear']);
</script>

<template>
  <section class="panel">
    <div class="measure-grid">
      <el-button
        :class="{ active: activeMode === 'length' }"
        @click="$emit('measure', activeMode === 'length' ? 'none' : 'length')"
      >
        <span class="btn-icon">📏</span>
        距离
      </el-button>
      <el-button
        :class="{ active: activeMode === 'area' }"
        @click="$emit('measure', activeMode === 'area' ? 'none' : 'area')"
      >
        <span class="btn-icon">📐</span>
        面积
      </el-button>
      <el-button
        class="clear-btn"
        @click="$emit('clear')"
      >
        🗑️ 清空
      </el-button>
    </div>

    <div class="result-display" v-if="result">
      <div class="result-header">
        <span class="result-tag">{{ result.mode === 'length' ? '距离' : '面积' }}测量结果</span>
      </div>
      <div class="result-value">{{ result.value }}</div>
    </div>
    <div class="empty-result" v-else-if="activeMode !== 'none'">
      <div class="pulse-icon">📍</div>
      <p>请在地图上点击绘制...</p>
    </div>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.measure-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 0.8fr;
  gap: 8px;
}

.measure-grid :deep(.el-button) {
  margin-left: 0;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.3s;
}

.measure-grid :deep(.el-button.active) {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.btn-icon {
  font-size: 14px;
}

.result-display {
  background: linear-gradient(135deg, #f0f7ff 0%, #e6f7ff 100%);
  border: 1px solid #bae7ff;
  border-radius: 12px;
  padding: 12px;
  text-align: center;
}

.result-tag {
  font-size: 11px;
  background: #1890ff;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  text-transform: uppercase;
}

.result-value {
  font-size: 20px;
  font-weight: 700;
  color: #003a8c;
  margin-top: 8px;
}

.empty-result {
  text-align: center;
  padding: 15px;
  background: #fafafa;
  border-radius: 12px;
  border: 1px dashed #d9d9d9;
}

.pulse-icon {
  font-size: 20px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
  100% { transform: scale(1); opacity: 1; }
}

.empty-result p {
  margin: 5px 0 0;
  font-size: 12px;
  color: #8c8c8c;
}
</style>
