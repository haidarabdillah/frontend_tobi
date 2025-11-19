<template>
  <div class="connect-page">
    <div class="connect-card">
      <h1>🦊 Connect Your Wallet</h1>
      <p class="subtitle">Choose your preferred connection method to access Evoz Testnet</p>

      <div class="button-group">
        <button @click="connectInjected" class="connect-btn">
          <span class="btn-icon">🦊</span>
          <span class="btn-text">
            <strong>Browser Wallet</strong>
            <small>MetaMask, Trust Wallet Extension</small>
          </span>
        </button>

        <button @click="connectReown" class="connect-btn">
          <span class="btn-icon">📱</span>
          <span class="btn-text">
            <strong>Reown WalletConnect</strong>
            <small>Scan QR Code / Mobile Wallet</small>
          </span>
        </button>
      </div>

      <div class="network-info">
        <h3>Network Information</h3>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">Network:</span>
            <span class="value">Evoz Testnet</span>
          </div>
          <div class="info-item">
            <span class="label">Chain ID:</span>
            <span class="value">99199</span>
          </div>
          <div class="info-item">
            <span class="label">RPC URL:</span>
            <span class="value">http://rpctest.evozscan.com</span>
          </div>
          <div class="info-item">
            <span class="label">Explorer:</span>
            <span class="value">http://testnet.evozscan.com</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { inject } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const walletStore = inject('walletStore')

async function connectInjected() {
  try {
    await walletStore.connectInjected()
    router.push('/dashboard')
  } catch (error) {
    console.error('Connection failed:', error)
  }
}

function connectReown() {
  walletStore.openModal()
}
</script>

<style scoped>
.connect-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.connect-card {
  background: white;
  border-radius: 24px;
  padding: 3rem;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

h1 {
  color: #333;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  text-align: center;
}

.subtitle {
  color: #666;
  text-align: center;
  margin-bottom: 2.5rem;
  font-size: 1.1rem;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.connect-btn {
  background: white;
  color: #333;
  border: 2px solid #e9ecef;
  padding: 1.5rem;
  font-size: 1rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  text-align: left;
}

.connect-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
}

.connect-btn:active {
  transform: translateY(0);
}

.btn-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.btn-text {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.btn-text strong {
  font-size: 1.2rem;
  color: #333;
}

.btn-text small {
  font-size: 0.9rem;
  color: #666;
  font-weight: normal;
}

.network-info {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1.5rem;
}

.network-info h3 {
  color: #333;
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.info-grid {
  display: grid;
  gap: 0.75rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
}

.label {
  color: #666;
  font-weight: 600;
  font-size: 0.9rem;
}

.value {
  color: #333;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  text-align: right;
}
</style>
