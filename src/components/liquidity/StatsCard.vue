<template>
  <div class="stats-card glass-panel">
    <div class="stat-icon" :class="iconClass">
      <span class="material-symbols-outlined">{{ icon }}</span>
    </div>
    <div class="stat-content">
      <span class="stat-label">{{ label }}</span>
      <span class="stat-value">{{ value }}</span>
      <span v-if="change" class="stat-change" :class="{ positive: change > 0, negative: change < 0 }">
        <span class="material-symbols-outlined">{{ change > 0 ? 'trending_up' : 'trending_down' }}</span>
        {{ Math.abs(change) }}%
      </span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  icon: {
    type: String,
    required: true
  },
  iconClass: {
    type: String,
    default: 'icon-blue'
  },
  label: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  change: {
    type: Number,
    default: null
  }
})
</script>

<style scoped>
.stats-card {
  border-radius: 1rem;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.2s;
}

.stats-card:hover {
  box-shadow: 0 0 32px rgba(26, 75, 255, 0.3);
}

.glass-panel {
  background-color: rgba(14, 30, 59, 0.35);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 0 28px rgba(26, 75, 255, 0.22);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon.icon-blue {
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
}

.stat-icon.icon-green {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.stat-icon.icon-purple {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.stat-icon.icon-orange {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.stat-icon .material-symbols-outlined {
  font-size: 1.75rem;
  color: white;
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #F6FAFF;
}

.stat-change {
  font-size: 0.75rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.stat-change.positive {
  color: #10b981;
}

.stat-change.negative {
  color: #ef4444;
}

.stat-change .material-symbols-outlined {
  font-size: 1rem;
}
</style>
