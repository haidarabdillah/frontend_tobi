<template>
  <div v-if="show" class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>Select Token</h3>
        <button @click="$emit('close')" class="close-btn">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="token-list">
        <div v-for="token in tokens" :key="token.tokenAddress" @click="$emit('select', token)" class="token-item">
          <div class="token-icon icon-gradient-eth">
            <img v-if="token.logoLink" :src="token.logoLink" :alt="token.symbol" class="token-logo"
              @error="handleImageError" />
            <span v-else class="token-initial">{{ token.symbol.charAt(0) }}</span>
          </div>
          <div class="token-info">
            <div class="token-name">{{ token.name }}</div>
            <div class="token-symbol-text">{{ token.symbol }}</div>
          </div>
          <div class="token-balance-info">
            <div class="balance-label">Balance</div>
            <div class="balance-value">{{ token.balance }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false
  },
  tokens: {
    type: Array,
    default: () => []
  }
})

defineEmits(['close', 'select'])

function handleImageError(event) {
  event.target.style.display = 'none'
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: rgba(14, 30, 59, 0.95);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  max-width: 400px;
  width: 100%;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 0 40px rgba(26, 75, 255, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  margin: 0;
  color: #F6FAFF;
  font-weight: 700;
}

.close-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.7);
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.token-list {
  overflow-y: auto;
  padding: 1rem;
  max-height: 400px;
}

.token-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.token-item:hover {
  background: rgba(255, 255, 255, 0.05);
}

.token-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.icon-gradient-eth {
  background: linear-gradient(135deg, #A2B2EE, #6978C8);
}

.token-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.token-initial {
  color: rgba(255, 255, 255, 0.8);
  font-weight: 700;
  font-size: 0.875rem;
}

.token-info {
  flex: 1;
  text-align: left;
}

.token-name {
  font-weight: 600;
  color: #F6FAFF;
  margin-bottom: 0.25rem;
}

.token-symbol-text {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.875rem;
}

.token-balance-info {
  text-align: right;
}

.balance-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 0.25rem;
}

.balance-value {
  font-weight: 600;
  color: #E6EEF9;
  font-family: 'Courier New', monospace;
  font-size: 0.875rem;
}
</style>
