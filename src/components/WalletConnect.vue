<template>
  <div class="wallet-container">
    <div class="card">
      <div v-if="!isConnected" class="connect-section">
        <h2>Connect Wallet</h2>
        <p class="description">Hubungkan wallet Anda ke Evoz Testnet</p>

        <div class="button-group">
          <button @click="connectInjected" class="connect-btn injected-btn">
            <span class="btn-icon">🦊</span>
            <span class="btn-text">
              <strong>Browser Wallet</strong>
              <small>MetaMask, Trust Wallet</small>
            </span>
          </button>

          <button @click="connectReown" class="connect-btn wc-btn">
            <span class="btn-icon">📱</span>
            <span class="btn-text">
              <strong>Reown WalletConnect</strong>
              <small>Scan QR Code / Mobile Wallet</small>
            </span>
          </button>
        </div>
      </div>

      <div v-else class="connected-section">
        <h2>✅ Wallet Connected</h2>
        <div class="info-box">
          <div class="info-item">
            <span class="label">Connection:</span>
            <span class="value">{{ connectionType }}</span>
          </div>
          <div class="info-item">
            <span class="label">Address:</span>
            <span class="value">{{ formatAddress(address) }}</span>
          </div>
          <div class="info-item">
            <span class="label">Network:</span>
            <span class="value">{{ chainName }}</span>
          </div>
        </div>

        <div class="balances-section">
          <h3>💰 Your Balances</h3>

          <!-- Native Token Balance -->
          <div class="balance-card native">
            <div class="token-icon">
              <div class="token-logo-placeholder">E</div>
            </div>
            <div class="token-info">
              <div class="token-name">Evoz Testnet</div>
              <div class="token-symbol">EVOZT</div>
            </div>
            <div class="token-balance">
              <div class="balance-amount">{{ balance }}</div>
              <div class="balance-symbol">EVOZT</div>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="isLoadingTokens" class="loading">
            Loading tokens...
          </div>

          <!-- No Tokens -->
          <div v-else-if="tokenList.length === 0" class="no-tokens">
            No tokens registered yet
          </div>

          <!-- ERC20 Token Balances -->
          <div v-else class="token-list">
            <div v-for="token in tokenList" :key="token.tokenAddress" class="balance-card token">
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

        <button @click="disconnect" class="disconnect-btn">
          Disconnect
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { createAppKit } from '@reown/appkit'
import { EthersAdapter } from '@reown/appkit-adapter-ethers'
import { BrowserProvider, Contract, Interface } from 'ethers'

// Ganti dengan Project ID Anda dari https://cloud.reown.com
const projectId = '137c39dd-0af0-4e66-b654-54180f28ae91'

const isConnected = ref(false)
const address = ref('')
const chainName = ref('')
const balance = ref('0')
const connectionType = ref('')
const tokenList = ref([])
const isLoadingTokens = ref(false)

let modal = null
let ethersProvider = null

// Contract Addresses
const TOKEN_REGISTRY_ADDRESS = '0x91dA6CF79a50bCE0CEA64Df7178fEE9EdF9A257A'
const MULTICALL3_ADDRESS = '0xDC30FeA7fc6F860fd711d12044FD7629E8e5Ec63'

// Token Registry ABI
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
          { internalType: 'string', name: 'website', type: 'string' },
          { internalType: 'string', name: 'twitter', type: 'string' },
          { internalType: 'string', name: 'telegram', type: 'string' },
          { internalType: 'string', name: 'describes', type: 'string' }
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

// Multicall3 ABI
const MULTICALL3_ABI = [
  {
    inputs: [
      {
        components: [
          { internalType: 'address', name: 'target', type: 'address' },
          { internalType: 'bytes', name: 'callData', type: 'bytes' }
        ],
        internalType: 'struct Multicall3.Call[]',
        name: 'calls',
        type: 'tuple[]'
      }
    ],
    name: 'aggregate',
    outputs: [
      { internalType: 'uint256', name: 'blockNumber', type: 'uint256' },
      { internalType: 'bytes[]', name: 'returnData', type: 'bytes[]' }
    ],
    stateMutability: 'payable',
    type: 'function'
  },
  {
    inputs: [
      {
        components: [
          { internalType: 'address', name: 'target', type: 'address' },
          { internalType: 'bool', name: 'allowFailure', type: 'bool' },
          { internalType: 'bytes', name: 'callData', type: 'bytes' }
        ],
        internalType: 'struct Multicall3.Call3[]',
        name: 'calls',
        type: 'tuple[]'
      }
    ],
    name: 'aggregate3',
    outputs: [
      {
        components: [
          { internalType: 'bool', name: 'success', type: 'bool' },
          { internalType: 'bytes', name: 'returnData', type: 'bytes' }
        ],
        internalType: 'struct Multicall3.Result[]',
        name: 'returnData',
        type: 'tuple[]'
      }
    ],
    stateMutability: 'view',
    type: 'function'
  }
]

// ERC20 ABI for encoding balanceOf
const ERC20_ABI = [
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
]

// Evoz Testnet Configuration
const EVOZ_TESTNET = {
  chainId: 99199,
  chainIdHex: '0x1837F',
  name: 'Evoz Testnet',
  rpc: 'https://rpctest.evozscan.com',
  symbol: 'EVOZT',
  explorer: 'http://testnet.evozscan.com'
}

// Custom network untuk Reown AppKit
const evozTestnet = {
  id: 99199,
  name: 'Evoz Testnet',
  network: 'evoz-testnet',
  nativeCurrency: {
    name: 'Evoz Testnet',
    symbol: 'EVOZT',
    decimals: 18
  },
  rpcUrls: {
    default: {
      http: ['https://rpctest.evozscan.com']
    },
    public: {
      http: ['https://rpctest.evozscan.com']
    }
  },
  blockExplorers: {
    default: {
      name: 'Evoz Explorer',
      url: 'http://testnet.evozscan.com'
    }
  },
  testnet: true
}

onMounted(async () => {
  // Setup Reown AppKit
  const ethersAdapter = new EthersAdapter()

  modal = createAppKit({
    adapters: [ethersAdapter],
    networks: [evozTestnet],
    projectId,
    metadata: {
      name: 'Vue Reown Wallet',
      description: 'Connect to Evoz Testnet',
      url: window.location.origin,
      icons: ['https://avatars.githubusercontent.com/u/37784886']
    },
    features: {
      analytics: false,
      email: false,
      socials: []
    }
  })

  // Subscribe ke perubahan state
  modal.subscribeState((state) => {
    if (state.open === false && state.selectedNetworkId) {
      updateWalletInfo()
    }
  })

  // Check jika sudah ada koneksi sebelumnya
  const savedInjected = localStorage.getItem('injectedConnected')
  if (window.ethereum && savedInjected === 'true') {
    await connectInjected()
  }
})

async function connectInjected() {
  try {
    if (!window.ethereum) {
      alert('Tidak ada wallet terdeteksi! Install MetaMask atau Trust Wallet.')
      return
    }

    const provider = new BrowserProvider(window.ethereum)

    // Request accounts
    const accounts = await provider.send('eth_requestAccounts', [])
    address.value = accounts[0]

    // Check chain
    const network = await provider.getNetwork()
    const chainId = Number(network.chainId)

    // Jika bukan Evoz Testnet, minta add/switch network
    if (chainId !== EVOZ_TESTNET.chainId) {
      const switched = await switchToEvozTestnet()
      if (!switched) {
        // User membatalkan atau gagal switch
        return
      }
      // Reload network info setelah switch
      const newNetwork = await provider.getNetwork()
      const newChainId = Number(newNetwork.chainId)

      // Validasi apakah sudah benar-benar switch
      if (newChainId !== EVOZ_TESTNET.chainId) {
        alert('Network belum sesuai. Pastikan Anda menggunakan Evoz Testnet dengan RPC: ' + EVOZ_TESTNET.rpc)
        return
      }
    }

    // Validasi RPC URL yang digunakan
    const isValidRPC = await validateRPC(provider)
    if (!isValidRPC) {
      alert(
        'RPC URL tidak sesuai!\n\n' +
        'Silakan tambahkan network Evoz Testnet dengan RPC yang benar:\n' +
        'RPC URL: ' + EVOZ_TESTNET.rpc + '\n' +
        'Chain ID: ' + EVOZ_TESTNET.chainId + '\n\n' +
        'Klik OK untuk menambahkan network dengan RPC yang benar.'
      )
      await addEvozNetwork()
      return
    }

    chainName.value = chainId === 99199 ? 'Evoz Testnet' : `Chain ${chainId}`
    connectionType.value = 'Browser Wallet'

    // Get balance
    ethersProvider = provider
    await updateBalance()

    isConnected.value = true
    localStorage.setItem('injectedConnected', 'true')

    // Listen untuk events
    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

  } catch (error) {
    console.error('Error connecting injected wallet:', error)
    if (error.code !== 4001) { // 4001 = user rejected
      alert('Gagal connect wallet: ' + error.message)
    }
  }
}

async function validateRPC(provider) {
  try {
    // Coba ambil chainId dari provider untuk validasi RPC
    const network = await provider.getNetwork()
    const chainId = Number(network.chainId)

    if (chainId !== EVOZ_TESTNET.chainId) {
      return false
    }

    // Test koneksi ke RPC dengan mencoba get block number
    try {
      await provider.getBlockNumber()
      return true
    } catch (rpcError) {
      console.error('RPC connection error:', rpcError)
      return false
    }
  } catch (error) {
    console.error('Validation error:', error)
    return false
  }
}

async function addEvozNetwork() {
  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: EVOZ_TESTNET.chainIdHex,
        chainName: EVOZ_TESTNET.name,
        nativeCurrency: {
          name: 'Evoz Testnet',
          symbol: EVOZ_TESTNET.symbol,
          decimals: 18
        },
        rpcUrls: [EVOZ_TESTNET.rpc],
        blockExplorerUrls: [EVOZ_TESTNET.explorer]
      }]
    })

    alert('Network berhasil ditambahkan! Silakan connect ulang.')
  } catch (error) {
    console.error('Error adding network:', error)
    if (error.code !== 4001) {
      alert('Gagal menambahkan network: ' + error.message)
    }
  }
}

async function switchToEvozTestnet() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: EVOZ_TESTNET.chainIdHex }]
    })
    return true
  } catch (switchError) {
    // Network belum ada, tambahkan
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: EVOZ_TESTNET.chainIdHex,
            chainName: EVOZ_TESTNET.name,
            nativeCurrency: {
              name: 'Evoz Testnet',
              symbol: EVOZ_TESTNET.symbol,
              decimals: 18
            },
            rpcUrls: [EVOZ_TESTNET.rpc],
            blockExplorerUrls: [EVOZ_TESTNET.explorer]
          }]
        })
        return true
      } catch (addError) {
        if (addError.code === 4001) {
          // User rejected
          return false
        }
        throw addError
      }
    } else if (switchError.code === 4001) {
      // User rejected switch
      return false
    } else {
      throw switchError
    }
  }
}

function connectReown() {
  // Buka Reown AppKit modal
  modal?.open()
}

async function updateWalletInfo() {
  try {
    const walletProvider = modal?.getWalletProvider()
    if (!walletProvider) return

    const provider = new BrowserProvider(walletProvider)
    const signer = await provider.getSigner()
    const addr = await signer.getAddress()

    address.value = addr
    ethersProvider = provider

    const network = await provider.getNetwork()
    const chainId = Number(network.chainId)

    // Validasi network
    if (chainId !== EVOZ_TESTNET.chainId) {
      alert('Network tidak sesuai! Pastikan Anda terhubung ke Evoz Testnet (Chain ID: ' + EVOZ_TESTNET.chainId + ')')
      await disconnect()
      return
    }

    chainName.value = chainId === 99199 ? 'Evoz Testnet' : `Chain ${chainId}`
    connectionType.value = 'Reown WalletConnect'

    await updateBalance()
    isConnected.value = true

  } catch (error) {
    console.error('Error updating wallet info:', error)
  }
}

async function updateBalance() {
  if (!ethersProvider || !address.value) return

  try {
    // Get native token balance (EVOZT)
    const balanceWei = await ethersProvider.getBalance(address.value)
    balance.value = (Number(balanceWei) / 1e18).toFixed(4)

    // Get ERC20 token info and balance
    await getTokenInfo()
  } catch (error) {
    console.error('Error getting balance:', error)
  }
}

async function getTokenInfo() {
  isLoadingTokens.value = true

  try {
    // Get token list from registry
    const registryContract = new Contract(TOKEN_REGISTRY_ADDRESS, TOKEN_REGISTRY_ABI, ethersProvider)
    const tokens = await registryContract.getTokenList()

    console.log('Tokens from registry:', tokens.length, tokens)

    if (tokens.length === 0) {
      tokenList.value = []
      return
    }

    // Prepare multicall for all token balances
    const erc20Interface = new Interface(ERC20_ABI)
    const calls = tokens.map((token) => ({
      target: token.tokenAddress,
      allowFailure: false,
      callData: erc20Interface.encodeFunctionData('balanceOf', [address.value])
    }))

    console.log('Multicall calls prepared:', calls.length)

    // Execute multicall - get all balances in one call using aggregate3 (view function)
    const multicallContract = new Contract(MULTICALL3_ADDRESS, MULTICALL3_ABI, ethersProvider)
    const results = await multicallContract.aggregate3(calls)

    console.log('Multicall result:', results.length, results)

    // Decode results and format tokens
    const tokensWithBalance = []

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      const result = results[i]

      try {
        if (!result.success) {
          throw new Error('Call failed')
        }

        const decoded = erc20Interface.decodeFunctionResult('balanceOf', result.returnData)
        const balanceRaw = decoded[0]
        const decimals = Number(token.decimals)
        const formattedBalance = (Number(balanceRaw) / Math.pow(10, decimals)).toFixed(4)

        console.log(`Token ${i}: ${token.symbol}, Balance: ${formattedBalance}`)

        tokensWithBalance.push({
          tokenAddress: token.tokenAddress,
          name: token.name,
          symbol: token.symbol,
          decimals: token.decimals,
          logoLink: token.logoLink,
          website: token.website,
          twitter: token.twitter,
          telegram: token.telegram,
          describes: token.describes,
          balance: formattedBalance
        })
      } catch (error) {
        console.error(`Error decoding balance for token ${i} (${token.symbol}):`, error)
        tokensWithBalance.push({
          tokenAddress: token.tokenAddress,
          name: token.name,
          symbol: token.symbol,
          decimals: token.decimals,
          logoLink: token.logoLink,
          website: token.website,
          twitter: token.twitter,
          telegram: token.telegram,
          describes: token.describes,
          balance: '0.0000'
        })
      }
    }

    console.log('Final token list:', tokensWithBalance.length, tokensWithBalance)
    tokenList.value = tokensWithBalance
  } catch (error) {
    console.error('Error loading token list:', error)
    tokenList.value = []
  } finally {
    isLoadingTokens.value = false
  }
}

function handleImageError(event) {
  event.target.style.display = 'none'
  const placeholder = event.target.nextElementSibling
  if (placeholder) {
    placeholder.style.display = 'flex'
  }
}

async function handleAccountsChanged(accounts) {
  if (accounts.length === 0) {
    disconnect()
  } else {
    address.value = accounts[0]
    await updateBalance()
  }
}

async function handleChainChanged() {
  window.location.reload()
}

async function disconnect() {
  try {
    if (modal) {
      await modal.disconnect()
    }
  } catch (error) {
    console.error('Error disconnecting:', error)
  }

  isConnected.value = false
  address.value = ''
  balance.value = '0'
  connectionType.value = ''
  tokenList.value = []
  ethersProvider = null

  localStorage.removeItem('injectedConnected')
}

function formatAddress(addr) {
  if (!addr) return ''
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}
</script>

<style scoped>
.wallet-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.card {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
}

.connect-section,
.connected-section {
  text-align: center;
}

h2 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.8rem;
}

.description {
  color: #666;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.connect-btn {
  background: white;
  color: #333;
  border: 2px solid #e9ecef;
  padding: 1.2rem 1.5rem;
  font-size: 1rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 1rem;
  text-align: left;
}

.connect-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.connect-btn:active {
  transform: translateY(0);
}

.btn-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.btn-text {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.btn-text strong {
  font-size: 1.1rem;
  color: #333;
}

.btn-text small {
  font-size: 0.85rem;
  color: #666;
  font-weight: normal;
}

.disconnect-btn {
  background: #dc3545;
  color: white;
  border: none;
  padding: 1rem 2.5rem;
  font-size: 1.1rem;
  font-weight: 600;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  margin-top: 1rem;
}

.disconnect-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(220, 53, 69, 0.4);
}

.disconnect-btn:active {
  transform: translateY(0);
}

.info-box {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 1.5rem;
  margin: 1.5rem 0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e9ecef;
}

.info-item:last-child {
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

.tokens-section {
  margin-top: 2rem;
}

.tokens-section h3 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 1rem;
  text-align: left;
}

.loading,
.no-tokens {
  text-align: center;
  padding: 2rem;
  color: #666;
  font-size: 0.95rem;
}

.token-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.token-item {
  background: white;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.2s;
}

.token-item:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.token-logo {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.token-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.token-logo-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
}

.balances-section {
  margin-top: 1.5rem;
}

.balances-section h3 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 1rem;
  text-align: left;
}

.balance-card {
  background: white;
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
  transition: all 0.2s;
}

.balance-card:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.balance-card.native {
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
}

.token-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
}

.token-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
}

.token-info {
  flex: 1;
  text-align: left;
}

.token-name {
  font-weight: 600;
  color: #333;
  font-size: 1rem;
  margin-bottom: 0.25rem;
}

.token-symbol {
  color: #666;
  font-size: 0.85rem;
}

.token-balance {
  text-align: right;
}

.balance-amount {
  font-weight: 700;
  color: #333;
  font-size: 1.1rem;
  font-family: 'Courier New', monospace;
}

.balance-symbol {
  color: #666;
  font-size: 0.85rem;
  margin-top: 0.25rem;
}
</style>
