<template>
  <div class="pool-page">
    <!-- Background -->
    <div class="radial-glow"></div>

    <div class="page-wrapper">
      <!-- Navbar -->
      <SwapNavbar />

      <!-- Main Content -->
      <main class="main-content">
        <div class="pool-container">
          <!-- Page Header -->
          <div class="page-header">
            <div>
              <h1 class="page-title">Liquidity Pools</h1>
              <p class="page-subtitle">Add liquidity to earn trading fees</p>
            </div>
            <div class="header-actions">
              <button @click="loadPoolsData" class="refresh-btn" :disabled="isLoading">
                <span class="material-symbols-outlined" :class="{ spinning: isLoading }">refresh</span>
                {{ isLoading ? 'Loading...' : 'Refresh' }}
              </button>
              <button @click="handleAddLiquidityClick" class="add-liquidity-btn">
                <span class="material-symbols-outlined">add</span>
                Add Liquidity
              </button>
            </div>
          </div>

          <!-- Stats Grid -->
          <div class="stats-grid">
            <StatsCard icon="account_balance_wallet" icon-class="icon-blue" label="Total Liquidity"
              :value="isLoading ? 'Loading...' : '$' + formatNumber(totalLiquidity)" />
            <StatsCard icon="currency_exchange" icon-class="icon-green" label="24h Volume"
              :value="isLoading ? 'Loading...' : '$' + formatNumber(volume24h)" />
            <StatsCard icon="trending_up" icon-class="icon-purple" label="Total Fees Earned"
              :value="isLoading ? 'Loading...' : '$' + formatNumber(totalFees)" />
            <StatsCard icon="pool" icon-class="icon-orange" label="Active Pools"
              :value="isLoading ? '...' : activePools.toString()" />
          </div>

          <!-- Tabs -->
          <div class="tabs">
            <button @click="activeTab = 'your'" class="tab-btn" :class="{ active: activeTab === 'your' }">
              Your Liquidity
            </button>
            <button @click="activeTab = 'all'" class="tab-btn" :class="{ active: activeTab === 'all' }">
              All Pools
            </button>
          </div>

          <!-- Your Liquidity -->
          <div v-if="activeTab === 'your'" class="pools-grid">
            <!-- Not Connected State -->
            <div v-if="!walletStore.isConnected" class="empty-state glass-panel">
              <span class="material-symbols-outlined empty-icon">account_balance_wallet</span>
              <h3 class="empty-title">Connect Your Wallet</h3>
              <p class="empty-text">Connect your wallet to view your liquidity positions</p>
            </div>
            <!-- No Liquidity State -->
            <div v-else-if="userPools.length === 0" class="empty-state glass-panel">
              <span class="material-symbols-outlined empty-icon">water_drop</span>
              <h3 class="empty-title">No Liquidity Found</h3>
              <p class="empty-text">Add liquidity to start earning fees from trades</p>
              <button @click="addLiquidity(null)" class="empty-action-btn">
                <span class="material-symbols-outlined">add</span>
                Add Liquidity
              </button>
            </div>
            <!-- User Pools -->
            <LiquidityCard v-else v-for="pool in userPools" :key="pool.pairAddress" :pool="pool" @manage="managePool"
              @add="addLiquidity" @remove="removeLiquidity" />
          </div>

          <!-- All Pools -->
          <div v-if="activeTab === 'all'" class="pools-grid">
            <!-- Loading State -->
            <div v-if="isLoading" class="empty-state glass-panel">
              <span class="material-symbols-outlined empty-icon">hourglass_empty</span>
              <h3 class="empty-title">Loading Pools...</h3>
              <p class="empty-text">Fetching data from blockchain</p>
            </div>
            <!-- No Pools -->
            <div v-else-if="allPools.length === 0" class="empty-state glass-panel">
              <span class="material-symbols-outlined empty-icon">water_drop</span>
              <h3 class="empty-title">No Pools Found</h3>
              <p class="empty-text">No liquidity pools available yet</p>
            </div>
            <!-- Pools List -->
            <LiquidityCard v-else v-for="pool in allPools" :key="pool.pairAddress" :pool="pool" @manage="managePool"
              @add="addLiquidity" @remove="removeLiquidity" />
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import SwapNavbar from '../components/swap/SwapNavbar.vue'
import LiquidityCard from '../components/liquidity/LiquidityCard.vue'
import StatsCard from '../components/liquidity/StatsCard.vue'
import { usePoolData } from '../composables/usePoolData.js'
import { useTokenRegistry } from '../composables/useTokenRegistry.js'

const router = useRouter()
const walletStore = inject('walletStore')

// Load token registry for logos
const { loadTokenRegistry } = useTokenRegistry()

const activeTab = ref('your')
const showAddLiquidity = ref(false)

// Use pool data composable for real blockchain data
const {
  isLoading,
  allPairs,
  userPools,
  stats,
  refreshData,
  forceRefresh,
  initialize
} = usePoolData(walletStore)

// Computed values from real data
const totalLiquidity = computed(() => stats.value.totalLiquidity)
const volume24h = computed(() => stats.value.volume24h)
const totalFees = computed(() => stats.value.totalFees)
const activePools = computed(() => stats.value.activePools)

// All pools from blockchain
const allPools = computed(() => allPairs.value)

// Initialize immediately on mount (doesn't wait for wallet)
onMounted(async () => {
  console.log('Pool page mounted, loading token registry and pools...')

  // Load token registry first for logos
  await loadTokenRegistry()

  // Then load pools
  await initialize()
})

// Watch wallet connection changes - only refresh user pools
watch(() => walletStore.isConnected, async (isConnected) => {
  if (isConnected) {
    console.log('Wallet connected, refreshing user pools...')
    // Only refresh user pools, all pools already loaded
    await refreshData()
  }
})

async function loadPoolsData() {
  await forceRefresh() // Force refresh ignoring cache
}

function formatNumber(value) {
  if (!value || value === 0) return '0.00'
  const num = parseFloat(value)
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
  return num.toFixed(2)
}

function managePool(pool) {
  console.log('Manage pool:', pool)
  router.push(`/pool/${pool.pairAddress}`)
}

function handleAddLiquidityClick() {
  if (!walletStore.isConnected) {
    alert('Please connect your wallet first')
    return
  }
  showAddLiquidity.value = true
}

function addLiquidity(pool) {
  if (!walletStore.isConnected) {
    alert('Please connect your wallet first')
    return
  }
  console.log('Add liquidity:', pool)
  if (pool) {
    router.push(`/pool/add/${pool.pairAddress}`)
  } else {
    // Navigate to add liquidity page without specific pair
    router.push('/pool/add')
  }
}

function removeLiquidity(pool) {
  if (!walletStore.isConnected) {
    alert('Please connect your wallet first')
    return
  }
  console.log('Remove liquidity:', pool)
  router.push(`/pool/remove/${pool.pairAddress}`)
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');

* {
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.pool-page {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
  background: linear-gradient(to bottom, #071426, #0A1F3C, #000814);
  color: #E6EEF9;
}

.radial-glow {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 75%;
  height: 50%;
  background: #1A4BFF;
  opacity: 0.1;
  border-radius: 50%;
  filter: blur(150px);
  pointer-events: none;
}

.page-wrapper {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  padding: 2rem 1rem;
}

.pool-container {
  max-width: 1280px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.refresh-btn .material-symbols-outlined {
  font-size: 1.125rem;
}

.refresh-btn .spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #F6FAFF;
  margin: 0 0 0.5rem 0;
}

.page-subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.add-liquidity-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
  color: white;
  border: none;
  border-radius: 9999px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.add-liquidity-btn:hover {
  box-shadow: 0 0 20px rgba(74, 120, 255, 0.6);
  transform: translateY(-1px);
}

.add-liquidity-btn .material-symbols-outlined {
  font-size: 1.25rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.5rem;
  border-radius: 0.75rem;
  width: fit-content;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  color: white;
  background: rgba(255, 255, 255, 0.05);
}

.tab-btn.active {
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
  color: white;
}

.pools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.empty-state {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  border-radius: 1rem;
  text-align: center;
}

.glass-panel {
  background-color: rgba(14, 30, 59, 0.35);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 0 28px rgba(26, 75, 255, 0.22);
}

.empty-icon {
  font-size: 4rem;
  color: rgba(255, 255, 255, 0.3);
  margin-bottom: 1rem;
}

.empty-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #F6FAFF;
  margin: 0 0 0.5rem 0;
}

.empty-text {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 2rem 0;
}

.empty-action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #4A78FF 0%, #1A4BFF 100%);
  color: white;
  border: none;
  border-radius: 9999px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.empty-action-btn:hover {
  box-shadow: 0 0 20px rgba(74, 120, 255, 0.6);
  transform: translateY(-1px);
}

.empty-action-btn .material-symbols-outlined {
  font-size: 1.25rem;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 1.5rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .pools-grid {
    grid-template-columns: 1fr;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
