<script setup>
defineProps({
  apiBaseUrl: {
    type: String,
    required: true,
  },
  layerName: {
    type: String,
    required: true,
  },
  health: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    required: true,
  },
  statusMessage: {
    type: String,
    required: true,
  },
});

defineEmits(['bbox-query', 'clear-query', 'refresh', 'zoom-data', 'reset-view']);
</script>

<template>
  <section class="panel">
    <div class="status-grid">
      <div class="status-item">
        <span class="label">API 节点</span>
        <span class="value">{{ apiBaseUrl }}</span>
      </div>
      <div class="status-item">
        <span class="label">系统状态</span>
        <span :class="['value', health.status === 'ok' ? 'ok' : 'error']">
          {{ health.message }}
        </span>
      </div>
    </div>

    <div class="hint-box" v-if="statusMessage">
      <span class="hint-icon">💡</span>
      <p>{{ statusMessage }}</p>
    </div>

    <div class="button-stack">
      <el-button
        type="primary"
        size="large"
        class="w-full main-btn"
        :loading="loading"
        @click="$emit('bbox-query')"
      >
        🎯 框选查询要素
      </el-button>
      
      <div class="secondary-actions">
        <el-button @click="$emit('clear-query')" title="清除结果">🧹 清除</el-button>
        <el-button @click="$emit('refresh')" title="刷新数据">🔄 刷新</el-button>
      </div>

      <div class="view-actions">
        <el-button plain @click="$emit('zoom-data')">🔍 缩放至数据</el-button>
        <el-button plain @click="$emit('reset-view')">🏠 初始视角</el-button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.status-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.status-item {
  background: #f8fafc;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #edf2f7;
  display: flex;
  flex-direction: column;
}

.label {
  font-size: 11px;
  color: #718096;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.value {
  font-size: 12px;
  font-weight: 600;
  color: #2d3748;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.value.ok { color: #38a169; }
.value.error { color: #e53e3e; }

.hint-box {
  background: #ebf8ff;
  border-left: 4px solid #4299e1;
  padding: 10px 12px;
  border-radius: 6px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.hint-icon { font-size: 16px; }

.hint-box p {
  margin: 0;
  font-size: 12px;
  color: #2b6cb0;
  line-height: 1.4;
}

.button-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.w-full { width: 100%; }

.main-btn {
  height: 44px;
  font-weight: 600;
  border-radius: 10px;
}

.secondary-actions, .view-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.secondary-actions :deep(.el-button),
.view-actions :deep(.el-button) {
  margin-left: 0;
  border-radius: 8px;
}
</style>
