<template>
  <div class="dashboard-page">
    <div class="dashboard-container">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <h1>💰 My Wallet</h1>
          <div class="header-actions">
            <button @click="goToSwap" class="swap-btn">
              Swap
            </button>
            <button @click="goToPool" class="pool-btn">
              Pool
            </button>
            <button @click="disconnect" class="disconnect-btn">
              Disconnect
            </button>
          </div>
        </div>
      </div>

      <!-- Wallet Info Card -->
      <div class="wallet-info-card">
        <div class="info-row">
          <span class="label">Address:</span>
          <span class="value">{{ formatAddress(walletStore.address) }}</span>
        </div>
        <div class="info-row">
          <span class="label">Network:</span>
          <span class="value">{{ walletStore.chainName }}</span>
        </div>
        <div class="info-row">
          <span class="label">Connection:</span>
          <span class="value">{{ walletStore.connectionType }}</span>
        </div>
      </div>

      <!-- Balances Section -->
      <div class="balances-section">
        <h2>Your Balances</h2>

        <!-- Native Token -->
        <div class="balance-card native">
          <div class="token-icon">
            <div class="token-logo-placeholder">E</div>
          </div>
          <div class="token-info">
            <div class="token-name">Evoz Testnet</div>
            <div class="token-symbol">EVOZT</div>
          </div>
          <div class="token-balance">
            <div class="balance-amount">{{ walletStore.balance }}</div>
            <div class="balance-symbol">EVOZT</div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="walletStore.isLoadingTokens" class="loading">
          <div class="spinner"></div>
          <p>Loading tokens...</p>
        </div>

        <!-- No Tokens -->
        <div v-else-if="walletStore.tokenList.length === 0" class="no-tokens">
          <p>No tokens registered yet</p>
        </div>

        <!-- Token List -->
        <div v-else class="token-list">
          <div v-for="token in walletStore.tokenList" :key="token.tokenAddress" class="balance-card">
            <div class="token-icon">
              <img v-if="token.logoLink" :src="token.logoLink" :alt="token.symbol" @error="handleImageError" />
              <div class="token-logo-placeholder">
                {{ token.symbol.charAt(0) }}
              </div>
            </div>
            <div class="token-info">
              <div class="token-name">{{ token.name }}</div>
              <div class="token-symbol">{{ token.symbol }}</div>
            </div>
            <div class="token-balance">
              <div class="balance-amount">{{ token.balance }}</div>
              <div class="balance-symbol">{{ token.symbol }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const walletStore = inject('walletStore')

onMounted(() => {
  // Redirect jika belum connect
  if (!walletStore.isConnected) {
    router.push('/')
  }
})

function goToSwap() {
  router.push('/swap')
}

function goToPool() {
  router.push('/pool')
}

function disconnect() {
  walletStore.disconnect()
  router.push('/')
}

function formatAddress(addr) {
  if (!addr) return ''
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

function handleImageError(event) {
  event.target.style.display = 'none'
  const placeholder = event.target.nextElementSibling
  if (placeholder) {
    placeholder.style.display = 'flex'
  }
}
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.dashboard-container {
  max-width: 800px;
  margin: 0 auto;
}

.dashboard-header {
  background: white;
  border-radius: 16px;
  padding: 1.5rem 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.swap-btn,
.pool-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.swap-btn:hover,
.pool-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

h1 {
  color: #333;
  font-size: 2rem;
  margin: 0;
}

h2 {
  color: #333;
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.disconnect-btn {
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.disconnect-btn:hover {
  background: #c82333;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.4);
}

.wallet-info-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e9ecef;
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  color: #666;
  font-weight: 600;
}

.value {
  color: #333;
  font-family: 'Courier New', monospace;
  font-size: 0.95rem;
}

.balances-section {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.balance-card {
  background: #f8f9fa;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  transition: all 0.2s;
}

.balance-card:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.balance-card.native {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.token-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
  background: white;
}

.token-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
}

.token-logo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 1.75rem;
  font-weight: 700;
}

.token-info {
  flex: 1;
  text-align: left;
}

.token-name {
  font-weight: 600;
  color: #333;
  font-size: 1.1rem;
  margin-bottom: 0.25rem;
}

.token-symbol {
  color: #666;
  font-size: 0.9rem;
}

.token-balance {
  text-align: right;
}

.balance-amount {
  font-weight: 700;
  color: #333;
  font-size: 1.3rem;
  font-family: 'Courier New', monospace;
}

.balance-symbol {
  color: #666;
  font-size: 0.9rem;
  margin-top: 0.25rem;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e9ecef;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.no-tokens {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.token-list {
  display: flex;
  flex-direction: column;
}
</style>
