<template>
  <div v-if="show" class="price-info-grid">
    <div class="price-info-item">
      <p class="info-label">Price</p>
      <p class="info-value">1 {{ fromSymbol }} = {{ price }} {{ toSymbol }}</p>
    </div>
    <div class="price-info-item">
      <p class="info-label">Slippage</p>
      <p class="info-value">{{ slippage }}%</p>
    </div>
    <div class="price-info-item">
      <p class="info-label">Fee</p>
      <p class="info-value">0.3%</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false
  },
  fromSymbol: {
    type: String,
    default: ''
  },
  toSymbol: {
    type: String,
    default: ''
  },
  price: {
    type: String,
    default: '0.000000'
  },
  slippage: {
    type: Number,
    default: 0.5
  }
})
</script>

<style scoped>
.price-info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
  border-radius: 0.75rem;
  padding: 0.75rem;
  margin: 1rem 0;
  text-align: center;
}

.price-info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-label {
  font-size: 0.75rem;
  color: rgba(183, 196, 215, 0.65);
  margin: 0;
}

.info-value {
  font-size: 0.75rem;
  font-weight: 700;
  color: #E6EEF9;
  margin: 0;
  word-break: break-word;
}

@media (max-width: 640px) {
  .price-info-grid {
    grid-template-columns: 1fr;
    text-align: left;
  }

  .price-info-item {
    flex-direction: row;
    justify-content: space-between;
  }
}
</style>
