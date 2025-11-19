import { ref } from 'vue'
import { Contract, JsonRpcProvider } from 'ethers'

const TOKEN_REGISTRY_ADDRESS = '0x91dA6CF79a50bCE0CEA64Df7178fEE9EdF9A257A'

const TOKEN_REGISTRY_ABI = [
  {
    inputs: [],
    name: 'getTokenList',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'tokenAddress', type: 'address' },
          { internalType: 'string', name: 'name', type: 'string' },
          { internalType: 'string', name: 'symbol', type: 'string' },
          { internalType: 'uint8', name: 'decimals', type: 'uint8' },
          { internalType: 'string', name: 'logoLink', type: 'string' },
          { internalType: 'bool', name: 'isActive', type: 'bool' },
          { internalType: 'string', name: 'website', type: 'string' },
          { internalType: 'string', name: 'twitter', type: 'string' }
        ],
        internalType: 'struct TokenRegistry.TokenInfo[]',
        name: '',
        type: 'tuple[]'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  }
]

// Shared state across all components
const tokenRegistry = ref([])
const isLoading = ref(false)
const isLoaded = ref(false)

// Public provider for read-only operations
function getPublicProvider() {
  return new JsonRpcProvider('http://rpctest.evozscan.com')
}

export function useTokenRegistry() {
  // Load token registry from blockchain
  async function loadTokenRegistry() {
    // If already loaded, return cached data
    if (isLoaded.value) {
      console.log('Token registry already loaded, using cache')
      return tokenRegistry.value
    }

    // If currently loading, wait for it
    if (isLoading.value) {
      console.log('Token registry loading in progress...')
      return tokenRegistry.value
    }

    isLoading.value = true
    console.log('Loading token registry from blockchain...')

    try {
      const provider = getPublicProvider()
      const registryContract = new Contract(
        TOKEN_REGISTRY_ADDRESS,
        TOKEN_REGISTRY_ABI,
        provider
      )

      const tokens = await registryContract.getTokenList()

      // Filter active tokens and format
      const formattedTokens = tokens
        .filter(token => token.isActive)
        .map(token => ({
          tokenAddress: token.tokenAddress,
          name: token.name,
          symbol: token.symbol,
          decimals: Number(token.decimals),
          logoLink: token.logoLink,
          website: token.website,
          twitter: token.twitter,
          balance: '0.0000' // Will be updated when wallet connects
        }))

      tokenRegistry.value = formattedTokens
      isLoaded.value = true

      console.log(`✅ Token registry loaded: ${formattedTokens.length} tokens`)
      return formattedTokens
    } catch (error) {
      console.error('Error loading token registry:', error)
      return []
    } finally {
      isLoading.value = false
    }
  }

  // Get token by address
  function getTokenByAddress(address) {
    if (!address) return null
    return tokenRegistry.value.find(
      token => token.tokenAddress.toLowerCase() === address.toLowerCase()
    )
  }

  // Get token logo by address
  function getTokenLogo(address) {
    const token = getTokenByAddress(address)
    return token?.logoLink || ''
  }

  // Get token info by address
  function getTokenInfo(address) {
    return getTokenByAddress(address)
  }

  // Force refresh registry
  async function refreshRegistry() {
    isLoaded.value = false
    return await loadTokenRegistry()
  }

  return {
    tokenRegistry,
    isLoading,
    isLoaded,
    loadTokenRegistry,
    getTokenByAddress,
    getTokenLogo,
    getTokenInfo,
    refreshRegistry
  }
}
