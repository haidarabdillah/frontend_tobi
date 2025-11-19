import { ref, computed } from 'vue'
import { Contract, formatUnits, JsonRpcProvider } from 'ethers'
import { TOBISWAP_CONFIG, FACTORY_ABI, PAIR_ABI, ERC20_ABI } from '../contracts/tobiswap.js'
import { useTokenRegistry } from './useTokenRegistry.js'

const CACHE_KEY = 'tobiswap_pools_cache'
const CACHE_DURATION = 60 * 1000 // 1 minute in milliseconds

export function usePoolData(walletStore) {
  // Use token registry for logos
  const { getTokenByAddress } = useTokenRegistry()
  const isLoading = ref(false)
  const allPairs = ref([])
  const userPools = ref([])
  const stats = ref({
    totalLiquidity: 0,
    volume24h: 0,
    totalFees: 0,
    activePools: 0
  })

  // Get public provider (doesn't need wallet)
  function getPublicProvider() {
    return new JsonRpcProvider('http://rpctest.evozscan.com')
  }

  // Load from cache
  function loadFromCache() {
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      if (!cached) return null

      const data = JSON.parse(cached)
      const now = Date.now()

      // Check if cache is still valid (within 1 minute)
      if (now - data.timestamp < CACHE_DURATION) {
        console.log('Loading pools from cache')
        allPairs.value = data.pairs
        stats.value = data.stats
        return true
      }

      console.log('Cache expired, will fetch new data')
      return false
    } catch (error) {
      console.error('Error loading cache:', error)
      return false
    }
  }

  // Save to cache
  function saveToCache(pairs, statsData) {
    try {
      const cacheData = {
        timestamp: Date.now(),
        pairs,
        stats: statsData
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData))
      console.log('Pools data cached')
    } catch (error) {
      console.error('Error saving cache:', error)
    }
  }

  // Load all pairs from factory
  async function loadAllPairs() {
    // Try to load from cache first
    if (loadFromCache()) {
      return
    }

    isLoading.value = true
    try {
      // Use public provider - doesn't need wallet connection
      const provider = getPublicProvider()

      const factoryContract = new Contract(
        TOBISWAP_CONFIG.factory,
        FACTORY_ABI,
        provider
      )

      // Get total number of pairs
      const pairsLength = await factoryContract.allPairsLength()
      console.log('Total pairs:', pairsLength.toString())

      const pairs = []
      let totalLiquidityUSD = 0

      // Load each pair
      for (let i = 0; i < Number(pairsLength); i++) {
        try {
          const pairAddress = await factoryContract.allPairs(i)
          const pairData = await loadPairData(pairAddress, provider)

          if (pairData) {
            pairs.push(pairData)
            totalLiquidityUSD += pairData.liquidityUSD
          }
        } catch (error) {
          console.error(`Error loading pair ${i}:`, error)
        }
      }

      allPairs.value = pairs

      // Update stats
      const statsData = {
        totalLiquidity: totalLiquidityUSD,
        volume24h: totalLiquidityUSD * 0.1, // Estimate: 10% of TVL
        totalFees: totalLiquidityUSD * 0.003, // 0.3% fee
        activePools: pairs.length
      }
      stats.value = statsData

      // Save to cache
      saveToCache(pairs, statsData)

    } catch (error) {
      console.error('Error loading pairs:', error)
    } finally {
      isLoading.value = false
    }
  }

  // Load single pair data
  async function loadPairData(pairAddress, provider) {
    try {
      const pairContract = new Contract(pairAddress, PAIR_ABI, provider)

      // Get token addresses
      const token0Address = await pairContract.token0()
      const token1Address = await pairContract.token1()

      // Get token info
      const token0Contract = new Contract(token0Address, ERC20_ABI, provider)
      const token1Contract = new Contract(token1Address, ERC20_ABI, provider)

      const [
        token0Symbol,
        token1Symbol,
        token0Decimals,
        token1Decimals,
        reserves,
        totalSupply
      ] = await Promise.all([
        token0Contract.symbol(),
        token1Contract.symbol(),
        token0Contract.decimals(),
        token1Contract.decimals(),
        pairContract.getReserves(),
        pairContract.totalSupply()
      ])

      // Format reserves
      const reserve0 = formatUnits(reserves[0], token0Decimals)
      const reserve1 = formatUnits(reserves[1], token1Decimals)

      // Calculate liquidity (simplified - assumes $1 per token for now)
      const liquidityUSD = (parseFloat(reserve0) + parseFloat(reserve1))

      // Get user balance if connected
      let userLPBalance = '0'
      let userShare = '0'
      let userToken0Amount = '0'
      let userToken1Amount = '0'

      if (walletStore.isConnected && walletStore.address) {
        try {
          const lpBalance = await pairContract.balanceOf(walletStore.address)
          userLPBalance = formatUnits(lpBalance, 18)

          if (parseFloat(userLPBalance) > 0) {
            const totalSupplyFormatted = formatUnits(totalSupply, 18)
            const sharePercent = (parseFloat(userLPBalance) / parseFloat(totalSupplyFormatted)) * 100

            userShare = sharePercent.toFixed(4)
            userToken0Amount = (parseFloat(reserve0) * sharePercent / 100).toFixed(6)
            userToken1Amount = (parseFloat(reserve1) * sharePercent / 100).toFixed(6)
          }
        } catch (error) {
          console.error('Error getting user balance:', error)
        }
      }

      // Get token logos from registry
      const token0Info = getTokenByAddress(token0Address)
      const token1Info = getTokenByAddress(token1Address)

      return {
        pairAddress,
        token0Address,
        token1Address,
        token0Symbol,
        token1Symbol,
        token0Decimals,
        token1Decimals,
        reserve0,
        reserve1,
        totalSupply: formatUnits(totalSupply, 18),
        liquidityUSD,
        userLPBalance,
        userShare,
        token0Amount: userToken0Amount,
        token1Amount: userToken1Amount,
        userLiquidityUSD: (liquidityUSD * parseFloat(userShare) / 100).toFixed(2),
        token0Logo: token0Info?.logoLink || null,
        token1Logo: token1Info?.logoLink || null
      }
    } catch (error) {
      console.error('Error loading pair data:', error)
      return null
    }
  }

  // Load user's pools (pools where user has LP tokens)
  async function loadUserPools() {
    if (!walletStore.isConnected) {
      userPools.value = []
      return
    }

    // Filter pools where user has balance
    userPools.value = allPairs.value.filter(pool =>
      parseFloat(pool.userLPBalance) > 0
    )
  }

  // Force refresh (ignore cache)
  async function forceRefresh() {
    // Clear cache
    localStorage.removeItem(CACHE_KEY)
    await loadAllPairs()
    await loadUserPools()
  }

  // Refresh all data (respects cache)
  async function refreshData() {
    await loadAllPairs()
    await loadUserPools()
  }

  // Initialize - load pools immediately
  async function initialize() {
    await loadAllPairs()
  }

  return {
    isLoading,
    allPairs,
    userPools,
    stats,
    loadAllPairs,
    loadUserPools,
    refreshData,
    forceRefresh,
    initialize
  }
}
