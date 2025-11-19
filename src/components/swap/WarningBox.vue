<template>
  <div v-if="show" class="warning-box">
    <div class="warning-icon">⚠️</div>
    <div class="warning-content">
      <div class="warning-title">{{ title }}</div>
      <div class="warning-text">{{ message }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Warning'
  },
  message: {
    type: String,
    default: ''
  }
})
</script>

<style scoped>
.warning-box {
  background: rgba(255, 193, 7, 0.15);
  border: 1px solid rgba(255, 193, 7, 0.3);
  border-radius: 0.75rem;
  padding: 1rem;
  margin: 1rem 0;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.warning-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.warning-content {
  flex: 1;
}

.warning-title {
  color: #ffc107;
  font-weight: 700;
  font-size: 1rem;
  margin-bottom: 0.5rem;
}

.warning-text {
  color: rgba(255, 193, 7, 0.9);
  font-size: 0.875rem;
  line-height: 1.5;
}
</style>
