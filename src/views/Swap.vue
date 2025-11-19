<template>
  <div class="swap-page">
    <!-- Background -->
    <div class="radial-glow"></div>

    <div class="page-wrapper">
      <!-- Navbar -->
      <SwapNavbar />

      <!-- Main Content -->
      <main class="main-content">
        <div class="swap-container">
          <!-- Swap Card -->
          <div class="swap-card glass-panel">
            <!-- Heading -->
            <div class="card-header">
              <h1 class="card-title">Swap</h1>
              <p class="card-subtitle">Trade tokens in an instant</p>
            </div>

            <!-- From Token -->
            <TokenInput label="From" :token="fromToken" :amount="fromAmount" @update:amount="fromAmount = $event"
              :balance="fromTokenBalance" @selectToken="showFromTokenSelect = true" icon-gradient="icon-gradient-eth"
              icon-name="currency_bitcoin" icon-style="font-variation-settings: 'FILL' 0, 'wght' 700" />

            <!-- Swap Direction Button -->
            <div class="swap-arrow-container">
              <button @click="switchTokens" class="swap-arrow-btn swap-button-glow">
                <span class="material-symbols-outlined">swap_vert</span>
              </button>
            </div>

            <!-- To Token -->
            <TokenInput label="To" :token="toToken" :amount="toAmount" @update:amount="toAmount = $event"
              :balance="toTokenBalance" @selectToken="showToTokenSelect = true" :readonly="true"
              icon-gradient="icon-gradient-usdc" icon-name="paid" icon-style="font-variation-settings: 'FILL' 1" />

            <!-- Warning -->
            <WarningBox :show="fromToken && toToken && !pairExists" title="No Liquidity Pool Available"
              message="This token pair does not have a liquidity pool yet. Please select a different pair." />

            <!-- Price Info -->
            <PriceInfo :show="fromToken && toToken && pairExists && fromAmount" :from-symbol="fromToken?.symbol"
              :to-symbol="toToken?.symbol" :price="midPrice.toFixed(6)" :slippage="slippageTolerance" />

            <!-- Swap Button -->
            <div class="cta-section">
              <button v-if="needsApproval && fromToken && fromAmount" @click="showApprovalModal = true"
                :disabled="!canApprove" class="swap-btn" :class="{ disabled: !canApprove }">
                {{ approveButtonText }}
              </button>
              <button v-else @click="executeSwap" :disabled="!canSwap" class="swap-btn" :class="{ disabled: !canSwap }">
                {{ swapButtonText }}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Token Select Modal -->
    <TokenSelectModal :show="showFromTokenSelect || showToTokenSelect" :tokens="availableTokens" @close="closeModal"
      @select="selectToken" />

    <!-- Approval Modal -->
    <ApprovalModal :show="showApprovalModal" :token-symbol="fromToken?.symbol" :from-amount="fromAmount"
      :selected-amount="approvalAmount" :is-approving="isApproving" @close="showApprovalModal = false"
      @selectAmount="setApprovalAmount" @approve="approveToken" />
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Contract, parseUnits, formatUnits, JsonRpcProvider } from 'ethers'
import { TOBISWAP_CONFIG, ROUTER_ABI, ERC20_APPROVE_ABI, FACTORY_ABI, PAIR_ABI } from '../contracts/tobiswap.js'
import { useTokenRegistry } from '../composables/useTokenRegistry.js'
import SwapNavbar from '../components/swap/SwapNavbar.vue'
import TokenInput from '../components/swap/TokenInput.vue'
import TokenSelectModal from '../components/swap/TokenSelectModal.vue'
import ApprovalModal from '../components/swap/ApprovalModal.vue'
import PriceInfo from '../components/swap/PriceInfo.vue'
import WarningBox from '../components/swap/WarningBox.vue'

const router = useRouter()
const walletStore = inject('walletStore')

const TOBI_ADDRESS = '0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7'
const USDT_ADDRESS = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E'

// Token registry composable
const { tokenRegistry, loadTokenRegistry, getTokenByAddress } = useTokenRegistry()

// Public provider for read-only operations (doesn't need wallet)
function getPublicProvider() {
  return new JsonRpcProvider('http://rpctest.evozscan.com')
}

const fromToken = ref(null)
const toToken = ref(null)
const fromAmount = ref('')
const toAmount = ref('')
const showFromTokenSelect = ref(false)
const showToTokenSelect = ref(false)
const isLoadingPrice = ref(false)
const isSwapping = ref(false)
const priceImpact = ref(0)
const exchangeRate = ref(0)
const pairAddress = ref(null)
const pairExists = ref(false)
const reserves = ref({ reserve0: 0n, reserve1: 0n })
const midPrice = ref(0)
const needsApproval = ref(false)
const currentAllowance = ref(0n)
const slippageTolerance = ref(0.5)
const isCheckingApproval = ref(false)
const showApprovalModal = ref(false)
const approvalAmount = ref('')
const isApproving = ref(false)

const availableTokens = computed(() => {
  // Use token registry (loaded at startup) or wallet tokens
  const tokens = tokenRegistry.value.length > 0
    ? tokenRegistry.value
    : walletStore.tokenList || []

  if (showFromTokenSelect.value && toToken.value) {
    return tokens.filter(t => t.tokenAddress !== toToken.value.tokenAddress)
  } else if (showToTokenSelect.value && fromToken.value) {
    return tokens.filter(t => t.tokenAddress !== fromToken.value.tokenAddress)
  }
  return tokens
})

const fromTokenBalance = computed(() => {
  if (!walletStore.isConnected) return '0.0000'
  return fromToken.value ? fromToken.value.balance : '0.0000'
})

const toTokenBalance = computed(() => {
  if (!walletStore.isConnected) return '0.0000'
  return toToken.value ? toToken.value.balance : '0.0000'
})

const canSwap = computed(() => {
  if (!walletStore.isConnected) return false
  return fromToken.value &&
    toToken.value &&
    pairExists.value &&
    fromAmount.value &&
    parseFloat(fromAmount.value) > 0 &&
    parseFloat(fromAmount.value) <= parseFloat(fromTokenBalance.value) &&
    parseFloat(toAmount.value) > 0 &&
    priceImpact.value <= 15 &&
    !needsApproval.value
})

const canApprove = computed(() => {
  return fromToken.value &&
    fromAmount.value &&
    parseFloat(fromAmount.value) > 0 &&
    !isApproving.value
})

const approveButtonText = computed(() => {
  if (isApproving.value) return 'Approving...'
  if (isCheckingApproval.value) return 'Checking Approval...'
  return `Approve ${fromToken.value?.symbol || 'Token'}`
})

const swapButtonText = computed(() => {
  if (!walletStore.isConnected) return 'Connect Wallet'
  if (isSwapping.value) return 'Swapping...'
  if (!fromToken.value || !toToken.value) return 'Select Tokens'
  if (!pairExists.value) return 'Pair Not Available'
  if (!fromAmount.value || parseFloat(fromAmount.value) <= 0) return 'Enter Amount'
  if (parseFloat(fromAmount.value) > parseFloat(fromTokenBalance.value)) return 'Insufficient Balance'
  if (isLoadingPrice.value) return 'Loading Price...'
  if (priceImpact.value > 15) return 'Price Impact Too High'
  return 'Swap'
})

onMounted(async () => {
  console.log('Swap page mounted, loading token registry...')

  // Load token registry first (doesn't need wallet)
  await loadTokenRegistry()

  // Set default pair TOBI/USDT
  await setDefaultPair()
})

async function setDefaultPair() {
  console.log('Setting default pair: TOBI/USDT')

  // Try to get from token registry first
  let tobiToken = getTokenByAddress(TOBI_ADDRESS)
  let usdtToken = getTokenByAddress(USDT_ADDRESS)

  // Fallback to wallet tokens if registry not loaded
  if (!tobiToken && walletStore.tokenList.length > 0) {
    tobiToken = walletStore.tokenList.find(
      token => token.tokenAddress.toLowerCase() === TOBI_ADDRESS.toLowerCase()
    )
  }

  if (!usdtToken && walletStore.tokenList.length > 0) {
    usdtToken = walletStore.tokenList.find(
      token => token.tokenAddress.toLowerCase() === USDT_ADDRESS.toLowerCase()
    )
  }

  // Set tokens
  if (tobiToken) {
    fromToken.value = tobiToken
    console.log('✅ From token set:', tobiToken.symbol)
  } else {
    console.warn('⚠️ TOBI token not found in registry')
  }

  if (usdtToken) {
    toToken.value = usdtToken
    console.log('✅ To token set:', usdtToken.symbol)
  } else {
    console.warn('⚠️ USDT token not found in registry')
  }

  // Check pair availability if both tokens are set
  if (fromToken.value && toToken.value) {
    await checkPairAvailability()
  }
}

async function selectToken(token) {
  if (showFromTokenSelect.value) {
    if (toToken.value && token.tokenAddress === toToken.value.tokenAddress) {
      const temp = fromToken.value
      fromToken.value = token
      toToken.value = temp
    } else {
      fromToken.value = token
    }
    showFromTokenSelect.value = false
    if (toToken.value) await checkPairAvailability()
  } else if (showToTokenSelect.value) {
    if (fromToken.value && token.tokenAddress === fromToken.value.tokenAddress) {
      const temp = toToken.value
      toToken.value = token
      fromToken.value = temp
    } else {
      toToken.value = token
    }
    showToTokenSelect.value = false
    if (fromToken.value) await checkPairAvailability()
  }
}

function closeModal() {
  showFromTokenSelect.value = false
  showToTokenSelect.value = false
}

async function checkPairAvailability() {
  if (!fromToken.value || !toToken.value) return
  try {
    // Use public provider - doesn't need wallet for read-only
    const provider = getPublicProvider()
    const factoryContract = new Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, provider)
    const pair = await factoryContract.getPair(fromToken.value.tokenAddress, toToken.value.tokenAddress)
    pairAddress.value = pair
    pairExists.value = pair !== '0x0000000000000000000000000000000000000000'
    if (pairExists.value) {
      await updateReserves()
      if (fromAmount.value) await calculateToAmount()
    } else {
      toAmount.value = ''
      exchangeRate.value = 0
      priceImpact.value = 0
      reserves.value = { reserve0: 0n, reserve1: 0n }
      midPrice.value = 0
    }
  } catch (error) {
    console.error('Error checking pair:', error)
    pairExists.value = false
  }
}

async function updateReserves() {
  if (!pairAddress.value || !pairExists.value) return
  try {
    // Use public provider - doesn't need wallet for read-only
    const provider = getPublicProvider()
    const pairContract = new Contract(pairAddress.value, PAIR_ABI, provider)
    const [reserve0, reserve1] = await pairContract.getReserves()
    const token0 = await pairContract.token0()
    const isToken0FromToken = token0.toLowerCase() === fromToken.value.tokenAddress.toLowerCase()
    if (isToken0FromToken) {
      reserves.value = { reserve0, reserve1 }
    } else {
      reserves.value = { reserve0: reserve1, reserve1: reserve0 }
    }
    const reserve0Formatted = formatUnits(reserves.value.reserve0, fromToken.value.decimals)
    const reserve1Formatted = formatUnits(reserves.value.reserve1, toToken.value.decimals)
    midPrice.value = parseFloat(reserve1Formatted) / parseFloat(reserve0Formatted)
  } catch (error) {
    console.error('Error getting reserves:', error)
  }
}

async function calculateToAmount() {
  if (!fromAmount.value || !fromToken.value || !toToken.value || !pairExists.value) {
    toAmount.value = ''
    exchangeRate.value = 0
    priceImpact.value = 0
    return
  }
  const amount = parseFloat(fromAmount.value)
  if (amount <= 0) {
    toAmount.value = ''
    exchangeRate.value = 0
    priceImpact.value = 0
    return
  }
  isLoadingPrice.value = true
  try {
    // Use public provider for price calculation - doesn't need wallet
    const provider = getPublicProvider()
    const amountStr = String(fromAmount.value)
    const fromDecimals = Number(fromToken.value.decimals)
    const toDecimals = Number(toToken.value.decimals)
    const amountIn = parseUnits(amountStr, fromDecimals)
    const reserve0 = BigInt(reserves.value.reserve0.toString())
    const reserve1 = BigInt(reserves.value.reserve1.toString())
    const amountInWithFee = amountIn * 997n
    const numerator = amountInWithFee * reserve1
    const denominator = reserve0 * 1000n + amountInWithFee
    const amountOut = numerator / denominator
    const formattedAmount = formatUnits(amountOut, toDecimals)
    toAmount.value = parseFloat(formattedAmount).toFixed(6)
    const executionPrice = parseFloat(formattedAmount) / amount
    exchangeRate.value = executionPrice.toFixed(6)
    if (midPrice.value > 0) {
      const impact = Math.abs((midPrice.value - executionPrice) / midPrice.value * 100)
      priceImpact.value = impact
    } else {
      priceImpact.value = 0
    }
  } catch (error) {
    console.error('Error calculating price:', error)
    toAmount.value = '0.0'
    exchangeRate.value = 0
    priceImpact.value = 0
  } finally {
    isLoadingPrice.value = false
  }
}

let debounceTimer = null
watch(fromAmount, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    await calculateToAmount()
    await checkApproval()
  }, 500)
})

watch([fromToken, toToken], async () => {
  if (fromToken.value && toToken.value) {
    await checkApproval()
  }
})

async function checkApproval() {
  if (!fromToken.value || !fromAmount.value || parseFloat(fromAmount.value) <= 0) {
    needsApproval.value = false
    return
  }
  isCheckingApproval.value = true
  try {
    const provider = walletStore.getProvider()
    if (!provider) return
    const tokenContract = new Contract(fromToken.value.tokenAddress, ERC20_APPROVE_ABI, provider)
    const allowance = await tokenContract.allowance(walletStore.address, TOBISWAP_CONFIG.router)
    currentAllowance.value = allowance
    const amountStr = String(fromAmount.value)
    const decimals = Number(fromToken.value.decimals)
    const amountNeeded = parseUnits(amountStr, decimals)
    needsApproval.value = allowance < amountNeeded
  } catch (error) {
    console.error('Error checking approval:', error)
    needsApproval.value = true
  } finally {
    isCheckingApproval.value = false
  }
}

function setApprovalAmount(type) {
  if (type === 'exact') {
    approvalAmount.value = fromAmount.value
  } else if (type === 'max') {
    approvalAmount.value = 'max'
  }
}

async function approveToken() {
  if (!fromToken.value || !approvalAmount.value || isApproving.value) return
  isApproving.value = true
  try {
    const provider = walletStore.getProvider()
    const signer = await provider.getSigner()
    const tokenContract = new Contract(fromToken.value.tokenAddress, ERC20_APPROVE_ABI, signer)
    let amountToApprove
    if (approvalAmount.value === 'max') {
      amountToApprove = BigInt('0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff')
    } else {
      const decimals = Number(fromToken.value.decimals)
      amountToApprove = parseUnits(String(approvalAmount.value), decimals)
    }
    const tx = await tokenContract.approve(TOBISWAP_CONFIG.router, amountToApprove)
    await tx.wait()
    alert(`✅ Approval Successful!\n\nYou can now swap ${fromToken.value.symbol}`)
    showApprovalModal.value = false
    await checkApproval()
  } catch (error) {
    console.error('Approval error:', error)
    let errorMessage = 'Approval failed: '
    if (error.code === 'ACTION_REJECTED') {
      errorMessage += 'Transaction rejected by user'
    } else {
      errorMessage += error.message || 'Unknown error'
    }
    alert(errorMessage)
  } finally {
    isApproving.value = false
  }
}

function switchTokens() {
  const temp = fromToken.value
  fromToken.value = toToken.value
  toToken.value = temp
  const tempAmount = fromAmount.value
  fromAmount.value = toAmount.value
  toAmount.value = tempAmount
}

async function executeSwap() {
  if (!canSwap.value || isSwapping.value) return
  isSwapping.value = true
  try {
    const provider = walletStore.getProvider()
    const signer = await provider.getSigner()
    const fromAmountStr = String(fromAmount.value)
    const fromDecimals = Number(fromToken.value.decimals)
    const toDecimals = Number(toToken.value.decimals)
    const amountIn = parseUnits(fromAmountStr, fromDecimals)
    const expectedOut = parseUnits(String(toAmount.value), toDecimals)
    const slippageMultiplier = BigInt(Math.floor((100 - slippageTolerance.value) * 10))
    const amountOutMin = (expectedOut * slippageMultiplier) / 1000n
    const routerContract = new Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, signer)
    const path = [fromToken.value.tokenAddress, toToken.value.tokenAddress]
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20
    const swapTx = await routerContract.swapExactTokensForTokens(
      amountIn,
      amountOutMin,
      path,
      walletStore.address,
      deadline
    )
    const receipt = await swapTx.wait()
    if (receipt.status === 0) {
      throw new Error('Transaction reverted')
    }
    alert(`✅ Swap Successful!\n\nSwapped: ${fromAmount.value} ${fromToken.value.symbol}\nReceived: ~${toAmount.value} ${toToken.value.symbol}`)
    fromAmount.value = ''
    toAmount.value = ''
    setTimeout(() => window.location.reload(), 2000)
  } catch (error) {
    console.error('Swap error:', error)
    if (error.code !== 'ACTION_REJECTED') {
      alert('❌ Swap Failed\n\n' + (error.message || 'Unknown error'))
    }
  } finally {
    isSwapping.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&display=swap');

* {
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

/* Material Symbols */
.material-symbols-outlined {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 24px;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  font-feature-settings: 'liga';
}

.swap-page {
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
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
}

.swap-container {
  width: 100%;
  max-width: 480px;
}

.glass-panel {
  background-color: rgba(14, 30, 59, 0.35);
  backdrop-filter: blur(22px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 0 28px rgba(26, 75, 255, 0.22);
}

.swap-card {
  border-radius: 24px;
  padding: 1.5rem;
}

.card-header {
  margin-bottom: 1.5rem;
}

.card-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #F6FAFF;
  margin: 0 0 0.25rem 0;
}

.card-subtitle {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.swap-arrow-container {
  display: flex;
  justify-content: center;
  position: relative;
  height: 0.5rem;
}

.swap-arrow-btn {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  color: white;
}

.swap-button-glow {
  box-shadow: 0 0 16px rgba(74, 120, 255, 0.55);
}

.swap-arrow-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translate(-50%, -50%) rotate(180deg);
}

.swap-arrow-btn .material-symbols-outlined {
  font-size: 1.5rem;
}

.cta-section {
  margin-top: 1rem;
}

.swap-btn {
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
  letter-spacing: 0.015em;
}

.swap-btn:hover:not(.disabled) {
  box-shadow: 0 0 20px rgba(74, 120, 255, 0.6);
  transform: translateY(-1px);
}

.swap-btn.disabled {
  background: linear-gradient(to right, #0F1C36, #1A2F5A);
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
