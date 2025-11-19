<template>
  <div v-if="show" class="modal-overlay" @click="$emit('close')">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>Approve {{ tokenSymbol }}</h3>
        <button @click="$emit('close')" class="close-btn">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
      <div class="modal-body">
        <p class="modal-description">
          Allow the router to use your {{ tokenSymbol }}
        </p>

        <div class="approval-options">
          <div class="approval-option-card" @click="$emit('selectAmount', 'exact')">
            <div class="option-header">
              <input type="radio" :checked="selectedAmount === fromAmount" />
              <span class="option-title">Exact Amount</span>
            </div>
            <div class="option-description">
              Approve only {{ fromAmount }} {{ tokenSymbol }}
            </div>
          </div>

          <div class="approval-option-card" @click="$emit('selectAmount', 'max')">
            <div class="option-header">
              <input type="radio" :checked="selectedAmount === 'max'" />
              <span class="option-title">Maximum Amount</span>
            </div>
            <div class="option-description">
              Approve unlimited {{ tokenSymbol }}
            </div>
          </div>
        </div>

        <button @click="$emit('approve')" :disabled="isApproving || !selectedAmount" class="modal-action-btn"
          :class="{ disabled: isApproving || !selectedAmount }">
          {{ isApproving ? 'Approving...' : 'Approve' }}
        </button>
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
  tokenSymbol: {
    type: String,
    default: ''
  },
  fromAmount: {
    type: String,
    default: ''
  },
  selectedAmount: {
    type: [String, Number],
    default: ''
  },
  isApproving: {
    type: Boolean,
    default: false
  }
})

defineEmits(['close', 'selectAmount', 'approve'])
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

.modal-body {
  padding: 1.5rem;
}

.modal-description {
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 1.5rem;
}

.approval-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.approval-option-card {
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.75rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  background: rgba(255, 255, 255, 0.05);
}

.approval-option-card:hover {
  border-color: #4A78FF;
  background: rgba(74, 120, 255, 0.1);
}

.option-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.option-header input[type="radio"] {
  width: 20px;
  height: 20px;
  cursor: pointer;
  accent-color: #4A78FF;
}

.option-title {
  font-weight: 700;
  color: #F6FAFF;
  font-size: 1rem;
}

.option-description {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.875rem;
  padding-left: 2rem;
}

.modal-action-btn {
  width: 100%;
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 9999px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}

.modal-action-btn:hover:not(.disabled) {
  box-shadow: 0 0 20px rgba(74, 120, 255, 0.6);
}

.modal-action-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
