<template>
  <div class="token-input-section">
    <div class="section-header">
      <span class="label">{{ label }}</span>
      <span class="balance">Balance: {{ balance }}</span>
    </div>
    <div class="input-wrapper">
      <button @click="$emit('selectToken')" class="token-select-btn">
        <div v-if="token" class="token-display">
          <div class="token-icon" :class="iconGradient">
            <img v-if="token.logoLink" :src="token.logoLink" :alt="token.symbol" class="token-logo"
              @error="handleImageError" />
            <span v-else class="material-symbols-outlined token-icon-symbol" :style="iconStyle">
              {{ iconName }}
            </span>
          </div>
          <span class="token-symbol">{{ token.symbol }}</span>
        </div>
        <span v-else class="select-text">Select Token</span>
        <span class="material-symbols-outlined arrow-icon">expand_more</span>
      </button>
      <input :value="amount" @input="$emit('update:amount', $event.target.value)" type="number" placeholder="0.0"
        class="amount-input input-glow" :readonly="readonly" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  token: {
    type: Object,
    default: null
  },
  amount: {
    type: String,
    default: ''
  },
  balance: {
    type: String,
    default: '0.0000'
  },
  readonly: {
    type: Boolean,
    default: false
  },
  iconGradient: {
    type: String,
    default: 'icon-gradient-eth'
  },
  iconName: {
    type: String,
    default: 'currency_bitcoin'
  },
  iconStyle: {
    type: String,
    default: "font-variation-settings: 'FILL' 0, 'wght' 700"
  }
})

defineEmits(['selectToken', 'update:amount'])

function handleImageError(event) {
  event.target.style.display = 'none'
}
</script>

<style scoped>
.token-input-section {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 0.25rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.75rem;
}

.label {
  color: rgba(255, 255, 255, 0.5);
}

.balance {
  color: rgba(255, 255, 255, 0.5);
}

.input-wrapper {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: nowrap;
}

.token-select-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 9999px;
  padding: 0.5rem 1rem 0.5rem 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s;
  flex-shrink: 0;
  white-space: nowrap;
}

.token-select-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.token-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.token-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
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

.token-icon-symbol {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.25rem;
}

.token-symbol {
  font-size: 1rem;
  font-weight: 600;
  color: #E6EEF9;
  white-space: nowrap;
}

.select-text {
  color: #E6EEF9;
  font-weight: 600;
  white-space: nowrap;
}

.arrow-icon {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.875rem;
}

.amount-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 1.875rem;
  font-weight: 600;
  outline: none;
  color: #F6FAFF;
  text-align: right;
  padding: 0;
  min-width: 0;
}

.amount-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.input-glow {
  text-shadow: 0 0 5px rgba(246, 250, 255, 0.3);
}

@media (max-width: 640px) {
  .amount-input {
    font-size: 1.25rem;
  }

  .token-symbol {
    font-size: 0.875rem;
  }
}
</style>
