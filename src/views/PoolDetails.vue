<template>
  <div class="pool-details-page">
    <div class="details-container">
      <!-- Header -->
      <div class="details-header">
        <button @click="goBack" class="back-btn">← Back to Pools</button>
        <button @click="disconnect" class="disconnect-btn">Disconnect</button>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="loading-card">
        <div class="spinner"></div>
        <p>Loading pool details...</p>
      </div>

      <!-- Pool Details -->
      <div v-else class="details-content">
        <!-- Pool Header Card -->
        <div class="pool-header-card">
          <div class="token-pair-display">
            <div class="token-icons-large">
              <img v-if="poolData.token0Logo" :src="poolData.token0Logo" class="token-icon-large" />
              <div v-else class="token-icon-placeholder-large">{{ poolData.token0Symbol?.charAt(0) }}</div>
              <img v-if="poolData.token1Logo" :src="poolData.token1Logo" class="token-icon-large overlap" />
              <div v-else class="token-icon-placeholder-large overlap">{{ poolData.token1Symbol?.charAt(0) }}</div>
            </div>
            <div class="pair-title">
              <h1>{{ poolData.token0Symbol }} / {{ poolData.token1Symbol }}</h1>
              <p class="pair-address">{{ formatAddress(pairAddress) }}</p>
            </div>
          </div>
        </div>

        <!-- Stats Grid -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-label">Total Liquidity</div>
            <div class="stat-value">${{ totalLiquidityUSD }}</div>
            <div class="stat-detail">
              {{ poolData.reserve0Formatted }} {{ poolData.token0Symbol }} +
              {{ poolData.reserve1Formatted }} {{ poolData.token1Symbol }}
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-label">24h Volume</div>
            <div class="stat-value">${{ volume24h }}</div>
            <div class="stat-detail">{{ volumeChange }}% from yesterday</div>
          </div>

          <div class="stat-card">
            <div class="stat-label">24h Fees</div>
            <div class="stat-value">${{ fees24h }}</div>
            <div class="stat-detail">0.3% trading fee</div>
          </div>

          <div class="stat-card">
            <div class="stat-label">APR</div>
            <div class="stat-value">{{ apr }}%</div>
            <div class="stat-detail">Based on 24h fees</div>
          </div>
        </div>

        <!-- Your Position Card -->
        <div class="position-card">
          <div class="card-header">
            <h2>Your Liquidity Position</h2>
            <div class="position-value">${{ yourPositionUSD }}</div>
          </div>

          <div class="position-details">
            <div class="detail-row">
              <span class="detail-label">Your Pool Share</span>
              <span class="detail-value">{{ poolData.sharePercent }}%</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">LP Tokens</span>
              <span class="detail-value">{{ poolData.lpBalance }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Pooled {{ poolData.token0Symbol }}</span>
              <span class="detail-value">{{ yourToken0Amount }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Pooled {{ poolData.token1Symbol }}</span>
              <span class="detail-value">{{ yourToken1Amount }}</span>
            </div>
          </div>

          <div class="position-actions">
            <button @click="goToAddLiquidity" class="action-btn primary">
              Add More Liquidity
            </button>
            <button @click="showRemove = true" class="action-btn secondary">
              Remove Liquidity
            </button>
          </div>
        </div>

        <!-- Pool Info Card -->
        <div class="info-card">
          <h3>Pool Information</h3>

          <div class="info-section">
            <div class="info-row">
              <span class="info-label">Pool Address</span>
              <span class="info-value mono">{{ formatAddress(pairAddress) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">{{ poolData.token0Symbol }} Address</span>
              <span class="info-value mono">{{ formatAddress(poolData.token0Address) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">{{ poolData.token1Symbol }} Address</span>
              <span class="info-value mono">{{ formatAddress(poolData.token1Address) }}</span>
            </div>
          </div>

          <div class="info-section">
            <h4>Current Price</h4>
            <div class="price-display">
              <div class="price-item">
                <span class="price-label">1 {{ poolData.token0Symbol }} =</span>
                <span class="price-value">{{ token0Price }} {{ poolData.token1Symbol }}</span>
              </div>
              <div class="price-item">
                <span class="price-label">1 {{ poolData.token1Symbol }} =</span>
                <span class="price-value">{{ token1Price }} {{ poolData.token0Symbol }}</span>
              </div>
            </div>
          </div>

          <div class="info-section">
            <h4>Fees Earned (Estimated)</h4>
            <div class="fees-display">
              <div class="fee-item">
                <span class="fee-label">24h Fees</span>
                <span class="fee-value">${{ yourFees24h }}</span>
              </div>
              <div class="fee-item">
                <span class="fee-label">Total Fees Earned</span>
                <span class="fee-value">${{ yourFeesTotal }}</span>
              </div>
            </div>
            <p class="fee-note">* Fees are automatically reinvested into the pool</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Remove Liquidity Modal -->
    <div v-if="showRemove" class="modal-overlay" @click="showRemove = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Remove Liquidity</h3>
          <button @click="showRemove = false" class="close-btn">✕</button>
        </div>
        <div class="modal-body">
          <p class="modal-description">Remove liquidity to receive tokens back</p>

          <div class="remove-amount-section">
            <div class="amount-header">
              <span>Amount to Remove</span>
              <span>{{ removePercent }}%</span>
            </div>
            <input v-model="removePercent" type="range" min="0" max="100" class="slider" />
            <div class="preset-buttons">
              <button @click="removePercent = 25" class="preset-btn">25%</button>
              <button @click="removePercent = 50" class="preset-btn">50%</button>
              <button @click="removePercent = 75" class="preset-btn">75%</button>
              <button @click="removePercent = 100" class="preset-btn">MAX</button>
            </div>
          </div>

          <div class="receive-section">
            <div class="receive-title">You will receive:</div>
            <div class="receive-item">
              <span>{{ removeToken0Amount }} {{ poolData.token0Symbol }}</span>
            </div>
            <div class="receive-item">
              <span>{{ removeToken1Amount }} {{ poolData.token1Symbol }}</span>
            </div>
          </div>

          <button @click="removeLiquidity" :disabled="removePercent <= 0 || isRemoving" class="modal-action-btn"
            :class="{ disabled: removePercent <= 0 || isRemoving }">
            {{ isRemoving ? 'Removing...' : 'Remove Liquidity' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Contract, formatUnits, parseUnits, JsonRpcProvider } from 'ethers'
import { TOBISWAP_CONFIG, PAIR_ABI, ROUTER_ABI, ERC20_APPROVE_ABI } from '../contracts/tobiswap.js'

const router = useRouter()
const route = useRoute()
const walletStore = inject('walletStore')

const pairAddress = ref(route.params.address || '')

// Public provider for read-only operations
function getPublicProvider() {
  return new JsonRpcProvider('http://rpctest.evozscan.com')
}
const isLoading = ref(true)
const poolData = ref({})
const showRemove = ref(false)
const removePercent = ref(0)
const isRemoving = ref(false)

// Mock data (in production, fetch from API/subgraph)
const volume24h = ref('125,430')
const volumeChange = ref('+12.5')
const fees24h = ref('376.29')
const apr = ref('45.2')

onMounted(async () => {
  console.log('Pool details mounted, loading data...')

  // Load pool details without requiring wallet
  // User position will be shown only if wallet is connected
  await loadPoolDetails()
})

const totalLiquidityUSD = computed(() => {
  // Mock calculation
  return '523,450'
})

const yourPositionUSD = computed(() => {
  // Mock calculation
  const share = parseFloat(poolData.value.sharePercent || 0) / 100
  const totalLiq = parseFloat(totalLiquidityUSD.value.replace(/,/g, ''))
  return (totalLiq * share).toFixed(2)
})

const yourToken0Amount = computed(() => {
  if (!poolData.value.reserve0Formatted || !poolData.value.sharePercent) return '0'
  const share = parseFloat(poolData.value.sharePercent) / 100
  return (parseFloat(poolData.value.reserve0Formatted) * share).toFixed(6)
})

const yourToken1Amount = computed(() => {
  if (!poolData.value.reserve1Formatted || !poolData.value.sharePercent) return '0'
  const share = parseFloat(poolData.value.sharePercent) / 100
  return (parseFloat(poolData.value.reserve1Formatted) * share).toFixed(6)
})

const token0Price = computed(() => {
  if (!poolData.value.reserve0Formatted || !poolData.value.reserve1Formatted) return '0'
  return (parseFloat(poolData.value.reserve1Formatted) / parseFloat(poolData.value.reserve0Formatted)).toFixed(6)
})

const token1Price = computed(() => {
  if (!poolData.value.reserve0Formatted || !poolData.value.reserve1Formatted) return '0'
  return (parseFloat(poolData.value.reserve0Formatted) / parseFloat(poolData.value.reserve1Formatted)).toFixed(6)
})

const yourFees24h = computed(() => {
  const share = parseFloat(poolData.value.sharePercent || 0) / 100
  const totalFees = parseFloat(fees24h.value.replace(/,/g, ''))
  return (totalFees * share).toFixed(2)
})

const yourFeesTotal = computed(() => {
  // Mock calculation - in production, track from events
  return (parseFloat(yourFees24h.value) * 30).toFixed(2)
})

const removeToken0Amount = computed(() => {
  return (parseFloat(yourToken0Amount.value) * removePercent.value / 100).toFixed(6)
})

const removeToken1Amount = computed(() => {
  return (parseFloat(yourToken1Amount.value) * removePercent.value / 100).toFixed(6)
})

async function loadPoolDetails() {
  isLoading.value = true

  try {
    // Use public provider for read-only operations
    const provider = getPublicProvider()
    const pairContract = new Contract(pairAddress.value, PAIR_ABI, provider)

    // Get pair data (basic info doesn't need wallet)
    const [token0Addr, token1Addr, reserves, totalSupply] = await Promise.all([
      pairContract.token0(),
      pairContract.token1(),
      pairContract.getReserves(),
      pairContract.totalSupply()
    ])

    // Get user's LP balance only if wallet connected
    let lpBalance = 0n
    if (walletStore.isConnected && walletStore.address) {
      lpBalance = await pairContract.balanceOf(walletStore.address)
    }

    // Find token info
    const token0 = walletStore.tokenList.find(t => t.tokenAddress.toLowerCase() === token0Addr.toLowerCase())
    const token1 = walletStore.tokenList.find(t => t.tokenAddress.toLowerCase() === token1Addr.toLowerCase())

    if (token0 && token1) {
      const reserve0Formatted = formatUnits(reserves[0], token0.decimals)
      const reserve1Formatted = formatUnits(reserves[1], token1.decimals)
      const sharePercent = (Number(lpBalance) / Number(totalSupply) * 100).toFixed(4)
      const lpBalanceFormatted = (Number(lpBalance) / 1e18).toFixed(6)

      poolData.value = {
        token0Address: token0Addr,
        token1Address: token1Addr,
        token0Symbol: token0.symbol,
        token1Symbol: token1.symbol,
        token0Logo: token0.logoLink,
        token1Logo: token1.logoLink,
        token0Decimals: token0.decimals,
        token1Decimals: token1.decimals,
        reserve0: reserves[0],
        reserve1: reserves[1],
        reserve0Formatted,
        reserve1Formatted,
        lpBalance: lpBalanceFormatted,
        sharePercent,
        totalSupply
      }
    }
  } catch (error) {
    console.error('Error loading pool details:', error)
  } finally {
    isLoading.value = false
  }
}

async function removeLiquidity() {
  if (removePercent.value <= 0 || isRemoving.value) return

  isRemoving.value = true

  try {
    const provider = walletStore.getProvider()
    const signer = await provider.getSigner()

    console.log('=== REMOVE LIQUIDITY DEBUG ===')
    console.log('Pair Address:', pairAddress.value)
    console.log('Remove Percent:', removePercent.value)
    console.log('LP Balance:', poolData.value.lpBalance)

    // Calculate LP tokens to remove
    const lpBalanceWei = parseUnits(poolData.value.lpBalance, 18)
    const lpToRemove = (lpBalanceWei * BigInt(removePercent.value)) / 100n

    console.log('LP Balance (wei):', lpBalanceWei.toString())
    console.log('LP to Remove (wei):', lpToRemove.toString())

    if (lpToRemove === 0n) {
      alert('⚠️ Amount too small to remove')
      return
    }

    // Get pair contract
    const pairContract = new Contract(pairAddress.value, PAIR_ABI, signer)

    // Step 1: Check LP token allowance
    const allowance = await pairContract.allowance(walletStore.address, TOBISWAP_CONFIG.router)
    console.log('Current Allowance:', allowance.toString())

    if (allowance < lpToRemove) {
      console.log('Approving LP tokens...')
      const approveTx = await pairContract.approve(TOBISWAP_CONFIG.router, lpToRemove)
      console.log('Approval TX:', approveTx.hash)
      await approveTx.wait()
      console.log('✓ LP tokens approved')
    }

    // Step 2: Calculate minimum amounts (with 0.5% slippage)
    const token0Amount = parseUnits(removeToken0Amount.value, poolData.value.token0Decimals || 18)
    const token1Amount = parseUnits(removeToken1Amount.value, poolData.value.token1Decimals || 18)

    const amountAMin = (token0Amount * 995n) / 1000n // 0.5% slippage
    const amountBMin = (token1Amount * 995n) / 1000n // 0.5% slippage

    console.log('Expected Token0:', token0Amount.toString())
    console.log('Expected Token1:', token1Amount.toString())
    console.log('Min Token0:', amountAMin.toString())
    console.log('Min Token1:', amountBMin.toString())

    // Step 3: Remove liquidity via router
    const routerContract = new Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, signer)
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20 // 20 minutes

    console.log('Removing liquidity...')
    console.log('Parameters:', {
      tokenA: poolData.value.token0Address,
      tokenB: poolData.value.token1Address,
      liquidity: lpToRemove.toString(),
      amountAMin: amountAMin.toString(),
      amountBMin: amountBMin.toString(),
      to: walletStore.address,
      deadline
    })

    const tx = await routerContract.removeLiquidity(
      poolData.value.token0Address,
      poolData.value.token1Address,
      lpToRemove,
      amountAMin,
      amountBMin,
      walletStore.address,
      deadline
    )

    console.log('Transaction sent:', tx.hash)
    console.log('Waiting for confirmation...')

    const receipt = await tx.wait()
    console.log('Transaction confirmed!')
    console.log('Gas used:', receipt.gasUsed.toString())

    alert(
      `✅ Liquidity Removed Successfully!\n\n` +
      `Removed: ${removePercent.value}% of your position\n\n` +
      `Received:\n` +
      `${removeToken0Amount.value} ${poolData.value.token0Symbol}\n` +
      `${removeToken1Amount.value} ${poolData.value.token1Symbol}\n\n` +
      `TX: ${tx.hash}\n\n` +
      `View on Explorer: https://testnet.evozscan.com/tx/${tx.hash}`
    )

    // Close modal and reload
    showRemove.value = false
    removePercent.value = 0

    // Reload pool details
    setTimeout(async () => {
      await loadPoolDetails()
    }, 2000)

  } catch (error) {
    console.error('Remove liquidity error:', error)

    if (error.code === 'ACTION_REJECTED') {
      // User rejected, no alert needed
      return
    }

    let errorMessage = '❌ Remove Liquidity Failed\n\n'

    if (error.message.includes('INSUFFICIENT')) {
      errorMessage += 'Insufficient liquidity or balance'
    } else if (error.message.includes('EXPIRED')) {
      errorMessage += 'Transaction deadline expired. Please try again.'
    } else if (error.message) {
      errorMessage += error.message
    } else {
      errorMessage += 'Unknown error. Check console for details.'
    }

    alert(errorMessage)
  } finally {
    isRemoving.value = false
  }
}

function goToAddLiquidity() {
  // Redirect to Pool page with query params to auto-open add liquidity modal
  router.push({
    path: '/pool',
    query: {
      action: 'add',
      tokenA: poolData.value.token0Address,
      tokenB: poolData.value.token1Address
    }
  })
}

function goBack() {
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
</script>

<style scoped>
.pool-details-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
}

.details-container {
  max-width: 1000px;
  margin: 0 auto;
}

.details-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
}

.back-btn,
.disconnect-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.back-btn:hover,
.disconnect-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.loading-card {
  background: white;
  border-radius: 20px;
  padding: 4rem 2rem;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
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

.details-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.pool-header-card {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.token-pair-display {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.token-icons-large {
  display: flex;
  position: relative;
}

.token-icon-large {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 3px solid white;
}

.token-icon-large.overlap {
  margin-left: -20px;
}

.token-icon-placeholder-large {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 2rem;
  border: 3px solid white;
}

.pair-title h1 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 2rem;
}

.pair-address {
  color: #666;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.stat-value {
  color: #333;
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-detail {
  color: #999;
  font-size: 0.85rem;
}

.position-card,
.info-card {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.card-header h2 {
  margin: 0;
  color: #333;
  font-size: 1.5rem;
}

.position-value {
  color: #667eea;
  font-size: 1.75rem;
  font-weight: 700;
}

.position-details {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e9ecef;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-label {
  color: #666;
  font-weight: 600;
}

.detail-value {
  color: #333;
  font-weight: 700;
  font-family: 'Courier New', monospace;
}

.position-actions {
  display: flex;
  gap: 1rem;
}

.action-btn {
  flex: 1;
  padding: 1rem;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.action-btn.secondary {
  background: #e9ecef;
  color: #333;
}

.action-btn.secondary:hover {
  background: #dee2e6;
}

.info-card h3 {
  margin: 0 0 1.5rem 0;
  color: #333;
  font-size: 1.3rem;
}

.info-section {
  margin-bottom: 2rem;
}

.info-section:last-child {
  margin-bottom: 0;
}

.info-section h4 {
  margin: 0 0 1rem 0;
  color: #666;
  font-size: 1rem;
  font-weight: 600;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e9ecef;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: #666;
}

.info-value {
  color: #333;
  font-weight: 600;
}

.info-value.mono {
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
}

.price-display,
.fees-display {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1rem;
}

.price-item,
.fee-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
}

.price-label,
.fee-label {
  color: #666;
}

.price-value,
.fee-value {
  color: #333;
  font-weight: 700;
}

.fee-note {
  color: #999;
  font-size: 0.85rem;
  margin-top: 1rem;
  font-style: italic;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: white;
  border-radius: 20px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f8f9fa;
}

.modal-body {
  padding: 1.5rem;
}

.modal-description {
  color: #666;
  margin-bottom: 1.5rem;
  text-align: center;
}

.remove-amount-section {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.amount-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  font-weight: 600;
  color: #333;
}

.slider {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: #e9ecef;
  outline: none;
  margin-bottom: 1rem;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
}

.preset-buttons {
  display: flex;
  gap: 0.5rem;
}

.preset-btn {
  flex: 1;
  padding: 0.5rem;
  border: 2px solid #e9ecef;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.preset-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.receive-section {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.receive-title {
  color: #666;
  font-weight: 600;
  margin-bottom: 1rem;
}

.receive-item {
  padding: 0.75rem;
  background: white;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

.receive-item:last-child {
  margin-bottom: 0;
}

.modal-action-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.modal-action-btn:hover:not(.disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.modal-action-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
