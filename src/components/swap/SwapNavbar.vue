<template>
  <header class="top-navbar glass-nav">
    <div class="navbar-container">
      <div class="navbar-left">
        <div class="logo-section">
          <div class="logo-icon">
            <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1">
              currency_bitcoin
            </span>
          </div>
          <h2 class="logo-text">DEX</h2>
        </div>
        <nav class="nav-links">
          <router-link to="/swap" class="nav-link" :class="{ active: isActive('/swap') }">Swap</router-link>
          <router-link to="/pool" class="nav-link" :class="{ active: isActive('/pool') }">Liquidity</router-link>
          <a href="#" class="nav-link">Rewards</a>
          <a href="#" class="nav-link">Governance</a>
        </nav>
      </div>
      <div class="navbar-right">
        <div class="icon-buttons">
          <button class="icon-btn">
            <span class="material-symbols-outlined">dark_mode</span>
          </button>
          <button class="icon-btn">
            <span class="material-symbols-outlined">notifications</span>
          </button>
        </div>
        <div class="user-section">
          <button v-if="!walletStore.isConnected" @click="showConnectModal = true" class="connect-wallet-btn">
            <span class="material-symbols-outlined">account_balance_wallet</span>
            Connect Wallet
          </button>
          <div v-else class="connected-wallet">
            <div class="user-avatar"></div>
            <span class="user-address">{{ shortAddress }}</span>
            <button @click="disconnect" class="disconnect-icon-btn" title="Disconnect">
              <span class="material-symbols-outlined">logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>

  </header>

  <!-- Connect Wallet Modal - Teleported to body -->
  <Teleport to="body">
    <div v-if="showConnectModal" class="modal-overlay" @click="showConnectModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Connect Wallet</h3>
          <button @click="showConnectModal = false" class="close-btn">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        <div class="modal-body">
          <p class="modal-description">Choose how you want to connect</p>

          <div class="wallet-options">
            <button @click="connectMetamask" class="wallet-option-btn">
              <div class="wallet-icon metamask-icon">
                <span class="material-symbols-outlined">account_balance_wallet</span>
              </div>
              <div class="wallet-info">
                <span class="wallet-name">MetaMask</span>
                <span class="wallet-desc">Connect using browser wallet</span>
              </div>
              <span class="material-symbols-outlined arrow">chevron_right</span>
            </button>

            <button @click="connectReown" class="wallet-option-btn">
              <div class="wallet-icon reown-icon">
                <span class="material-symbols-outlined">qr_code_2</span>
              </div>
              <div class="wallet-info">
                <span class="wallet-name">WalletConnect</span>
                <span class="wallet-desc">Scan with mobile wallet</span>
              </div>
              <span class="material-symbols-outlined arrow">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const walletStore = inject('walletStore')
const route = useRoute()
const router = useRouter()

const showConnectModal = ref(false)

const shortAddress = computed(() => {
  if (!walletStore.address) return ''
  return `${walletStore.address.slice(0, 6)}...${walletStore.address.slice(-4)}`
})

function isActive(path) {
  return route.path === path
}

async function connectMetamask() {
  try {
    showConnectModal.value = false
    await walletStore.connectInjected()
  } catch (error) {
    console.error('Failed to connect MetaMask:', error)
    alert('Failed to connect MetaMask. Please make sure MetaMask is installed.')
  }
}

function connectReown() {
  showConnectModal.value = false
  walletStore.openModal()
}

function disconnect() {
  walletStore.disconnect()
}
</script>

<style scoped>
.top-navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  width: 100%;
  padding: 0.75rem 1.5rem;
}

.glass-nav {
  background-color: rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(18px);
}

.navbar-container {
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 2.5rem;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: white;
  flex-shrink: 0;
}

.logo-icon {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.logo-icon .material-symbols-outlined {
  font-size: 1.25rem;
}

.logo-text {
  font-size: 1.125rem;
  font-weight: 700;
  margin: 0;
  white-space: nowrap;
}

.nav-links {
  display: none;
  align-items: center;
  gap: 2.25rem;
  flex-wrap: nowrap;
}

@media (min-width: 768px) {
  .nav-links {
    display: flex;
  }
}

.nav-link {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s;
  position: relative;
  white-space: nowrap;
}

.nav-link:hover {
  color: white;
}

.nav-link.active {
  color: white;
  font-weight: 700;
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: 2px;
  background-color: rgba(26, 75, 255, 0.75);
  box-shadow: 0 0 8px rgba(26, 75, 255, 0.5);
  border-radius: 1px;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.icon-buttons {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.icon-btn {
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.3);
  border: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.2s;
}

.icon-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.icon-btn .material-symbols-outlined {
  font-size: 1.25rem;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

.connect-wallet-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
  color: white;
  border: none;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.connect-wallet-btn:hover {
  box-shadow: 0 0 16px rgba(74, 120, 255, 0.6);
  transform: translateY(-1px);
}

.connect-wallet-btn .material-symbols-outlined {
  font-size: 1.125rem;
}

.connected-wallet {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-avatar {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  flex-shrink: 0;
}

.user-address {
  display: none;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
  white-space: nowrap;
}

@media (min-width: 1024px) {
  .user-address {
    display: block;
  }
}

.disconnect-icon-btn {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.2s;
}

.disconnect-icon-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.disconnect-icon-btn .material-symbols-outlined {
  font-size: 1.125rem;
}

@media (max-width: 640px) {
  .navbar-container {
    gap: 0.5rem;
  }

  .navbar-left {
    gap: 1rem;
  }

  .logo-text {
    font-size: 1rem;
  }

  .connect-wallet-btn {
    padding: 0.5rem 1rem;
    font-size: 0.75rem;
  }

  .connect-wallet-btn .material-symbols-outlined {
    font-size: 1rem;
  }
}
</style>

<!-- Unscoped styles for teleported modal -->
<style>
/* Modal styles - not scoped so they work with Teleport */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99999;
  padding: 1rem;
  overflow-y: auto;
}

.modal-content {
  background: rgba(14, 30, 59, 0.98);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  max-width: 420px;
  width: 100%;
  box-shadow: 0 0 40px rgba(26, 75, 255, 0.4);
  margin: auto;
  position: relative;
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
  font-size: 1.25rem;
}

.modal-content .close-btn {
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

.modal-content .close-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.modal-body {
  padding: 1.5rem;
}

.modal-description {
  color: rgba(255, 255, 255, 0.7);
  margin: 0 0 1.5rem 0;
  font-size: 0.875rem;
}

.wallet-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.wallet-option-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
  width: 100%;
}

.wallet-option-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: #4A78FF;
  transform: translateY(-2px);
}

.wallet-icon {
  width: 48px;
  height: 48px;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metamask-icon {
  background: linear-gradient(135deg, #f6851b 0%, #e2761b 100%);
}

.reown-icon {
  background: linear-gradient(135deg, #3b99fc 0%, #2d7dd2 100%);
}

.wallet-icon .material-symbols-outlined {
  font-size: 1.75rem;
  color: white;
}

.wallet-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.wallet-name {
  font-size: 1rem;
  font-weight: 600;
  color: #F6FAFF;
}

.wallet-desc {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.6);
}

.wallet-option-btn .arrow {
  color: rgba(255, 255, 255, 0.4);
  font-size: 1.5rem;
}
</style>
