<template>
  <div class="liquidity-card glass-panel">
    <div class="card-header">
      <div class="token-pair">
        <div class="token-icons">
          <div class="token-icon icon-gradient-eth">
            <img v-if="pool.token0Logo" :src="pool.token0Logo" :alt="pool.token0Symbol" class="token-logo" />
            <span v-else class="token-initial">{{ pool.token0Symbol?.charAt(0) }}</span>
          </div>
          <div class="token-icon icon-gradient-usdc overlap">
            <img v-if="pool.token1Logo" :src="pool.token1Logo" :alt="pool.token1Symbol" class="token-logo" />
            <span v-else class="token-initial">{{ pool.token1Symbol?.charAt(0) }}</span>
          </div>
        </div>
        <div class="pair-info">
          <h3 class="pair-name">{{ pool.token0Symbol }} / {{ pool.token1Symbol }}</h3>
          <span class="fee-badge">0.3% Fee</span>
        </div>
      </div>
      <button @click="$emit('manage', pool)" class="manage-btn">
        <span class="material-symbols-outlined">settings</span>
      </button>
    </div>

    <div class="card-body">
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">Your Liquidity</span>
          <span class="info-value">${{ formatNumber(pool.userLiquidityUSD) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">Pool Share</span>
          <span class="info-value">{{ pool.poolShare }}%</span>
        </div>
        <div class="info-item">
          <span class="info-label">{{ pool.token0Symbol }}</span>
          <span class="info-value">{{ formatNumber(pool.token0Amount) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">{{ pool.token1Symbol }}</span>
          <span class="info-value">{{ formatNumber(pool.token1Amount) }}</span>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button @click="$emit('add', pool)" class="action-btn primary">
        <span class="material-symbols-outlined">add</span>
        Add Liquidity
      </button>
      <button @click="$emit('remove', pool)" class="action-btn secondary">
        <span class="material-symbols-outlined">remove</span>
        Remove
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  pool: {
    type: Object,
    required: true
  }
})

defineEmits(['manage', 'add', 'remove'])

function formatNumber(value) {
  if (!value || value === '0') return '0.00'
  const num = parseFloat(value)
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
  return num.toFixed(4)
}
</script>

<style scoped>
.liquidity-card {
  border-radius: 1rem;
  padding: 1.5rem;
  transition: all 0.2s;
}

.liquidity-card:hover {
  box-shadow: 0 0 32px rgba(26, 75, 255, 0.3);
}

.glass-panel {
  background-color: rgba(14, 30, 59, 0.35);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 0 28px rgba(26, 75, 255, 0.22);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.token-pair {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.token-icons {
  display: flex;
  align-items: center;
  position: relative;
}

.token-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 2px solid rgba(14, 30, 59, 0.8);
}

.token-icon.overlap {
  margin-left: -12px;
}

.icon-gradient-eth {
  background: linear-gradient(135deg, #A2B2EE, #6978C8);
}

.icon-gradient-usdc {
  background: linear-gradient(135deg, #74A0E0, #2E6BC8);
}

.token-logo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.token-initial {
  color: white;
  font-weight: 700;
  font-size: 1rem;
}

.pair-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.pair-name {
  font-size: 1.125rem;
  font-weight: 700;
  color: #F6FAFF;
  margin: 0;
}

.fee-badge {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.1);
  padding: 0.125rem 0.5rem;
  border-radius: 0.25rem;
  width: fit-content;
}

.manage-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.manage-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.card-body {
  margin-bottom: 1.5rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

.info-value {
  font-size: 1rem;
  font-weight: 600;
  color: #F6FAFF;
}

.card-footer {
  display: flex;
  gap: 0.75rem;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  border: none;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn.primary {
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
  color: white;
}

.action-btn.primary:hover {
  box-shadow: 0 0 16px rgba(74, 120, 255, 0.6);
  transform: translateY(-1px);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.15);
}

.action-btn .material-symbols-outlined {
  font-size: 1.25rem;
}

@media (max-width: 640px) {
  .info-grid {
    grid-template-columns: 1fr;
  }

  .card-footer {
    flex-direction: column;
  }
}
</style>
