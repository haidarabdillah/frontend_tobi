import { reactive, markRaw } from 'vue'
import { BrowserProvider, Contract, Interface } from 'ethers'
import { createAppKit } from '@reown/appkit'
import { EthersAdapter } from '@reown/appkit-adapter-ethers'

// Contract Addresses
const TOKEN_REGISTRY_ADDRESS = '0x91dA6CF79a50bCE0CEA64Df7178fEE9EdF9A257A'
const MULTICALL3_ADDRESS = '0xDC30FeA7fc6F860fd711d12044FD7629E8e5Ec63'

// Ganti dengan Project ID Anda dari https://cloud.reown.com
const projectId = '137c39dd-0af0-4e66-b654-54180f28ae91'

// Evoz Testnet Configuration
const EVOZ_TESTNET = {
  chainId: 99199,
  chainIdHex: '0x1839F',
  name: 'Evoz Testnet',
  rpc: 'http://rpctest.evozscan.com',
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
      http: ['http://rpctest.evozscan.com']
    },
    public: {
      http: ['http://rpctest.evozscan.com']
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

// ABIs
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

const MULTICALL3_ABI = [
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

const ERC20_ABI = [
  {
    inputs: [{ internalType: 'address', name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  }
]

// Create wallet store
export const walletStore = reactive({
  isConnected: false,
  address: '',
  chainName: '',
  balance: '0',
  connectionType: '',
  tokenList: [],
  isLoadingTokens: false
})

// Non-reactive references (ethers objects can't be reactive)
let modal = null
let ethersProvider = null

// Initialize Reown AppKit
export function initializeAppKit() {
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
}

// Connect Injected Wallet
export async function connectInjected() {
  try {
    if (!window.ethereum) {
      alert('Tidak ada wallet terdeteksi! Install MetaMask atau Trust Wallet.')
      throw new Error('No wallet detected')
    }

    const provider = new BrowserProvider(window.ethereum)

    // Request accounts
    const accounts = await provider.send('eth_requestAccounts', [])
    walletStore.address = accounts[0]

    // Check chain
    const network = await provider.getNetwork()
    const chainId = Number(network.chainId)

    // Jika bukan Evoz Testnet, minta add/switch network
    if (chainId !== EVOZ_TESTNET.chainId) {
      const switched = await switchToEvozTestnet()
      if (!switched) {
        throw new Error('User rejected network switch')
      }

      const newNetwork = await provider.getNetwork()
      const newChainId = Number(newNetwork.chainId)

      if (newChainId !== EVOZ_TESTNET.chainId) {
        alert('Network belum sesuai. Pastikan Anda menggunakan Evoz Testnet dengan RPC: ' + EVOZ_TESTNET.rpc)
        throw new Error('Wrong network')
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
      throw new Error('Invalid RPC')
    }

    walletStore.chainName = chainId === 99199 ? 'Evoz Testnet' : `Chain ${chainId}`
    walletStore.connectionType = 'Browser Wallet'
    ethersProvider = provider

    await updateBalance()

    walletStore.isConnected = true
    localStorage.setItem('injectedConnected', 'true')

    // Listen untuk events
    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

  } catch (error) {
    console.error('Error connecting injected wallet:', error)
    throw error
  }
}

async function validateRPC(provider) {
  try {
    const network = await provider.getNetwork()
    const chainId = Number(network.chainId)

    if (chainId !== EVOZ_TESTNET.chainId) {
      return false
    }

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
          return false
        }
        throw addError
      }
    } else if (switchError.code === 4001) {
      return false
    } else {
      throw switchError
    }
  }
}

export function openModal() {
  modal?.open()
}

async function updateWalletInfo() {
  try {
    const walletProvider = modal?.getWalletProvider()
    if (!walletProvider) return

    const provider = new BrowserProvider(walletProvider)
    const signer = await provider.getSigner()
    const addr = await signer.getAddress()

    walletStore.address = addr
    ethersProvider = provider

    const network = await provider.getNetwork()
    const chainId = Number(network.chainId)

    if (chainId !== EVOZ_TESTNET.chainId) {
      alert('Network tidak sesuai! Pastikan Anda terhubung ke Evoz Testnet (Chain ID: ' + EVOZ_TESTNET.chainId + ')')
      await disconnect()
      return
    }

    walletStore.chainName = chainId === 99199 ? 'Evoz Testnet' : `Chain ${chainId}`
    walletStore.connectionType = 'Reown WalletConnect'

    await updateBalance()
    walletStore.isConnected = true

  } catch (error) {
    console.error('Error updating wallet info:', error)
  }
}

async function updateBalance() {
  if (!ethersProvider || !walletStore.address) return

  try {
    const balanceWei = await ethersProvider.getBalance(walletStore.address)
    walletStore.balance = (Number(balanceWei) / 1e18).toFixed(4)

    await getTokenInfo()
  } catch (error) {
    console.error('Error getting balance:', error)
  }
}

async function getTokenInfo() {
  walletStore.isLoadingTokens = true

  try {
    const registryContract = new Contract(TOKEN_REGISTRY_ADDRESS, TOKEN_REGISTRY_ABI, ethersProvider)
    const tokens = await registryContract.getTokenList()

    if (tokens.length === 0) {
      walletStore.tokenList = []
      return
    }

    const erc20Interface = new Interface(ERC20_ABI)
    const calls = tokens.map((token) => ({
      target: token.tokenAddress,
      allowFailure: false,
      callData: erc20Interface.encodeFunctionData('balanceOf', [walletStore.address])
    }))

    const multicallContract = new Contract(MULTICALL3_ADDRESS, MULTICALL3_ABI, ethersProvider)
    const results = await multicallContract.aggregate3(calls)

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

    walletStore.tokenList = tokensWithBalance
  } catch (error) {
    console.error('Error loading token list:', error)
    walletStore.tokenList = []
  } finally {
    walletStore.isLoadingTokens = false
  }
}

async function handleAccountsChanged(accounts) {
  if (accounts.length === 0) {
    disconnect()
  } else {
    walletStore.address = accounts[0]
    await updateBalance()
  }
}

function handleChainChanged() {
  window.location.reload()
}

export function disconnect() {
  try {
    if (modal) {
      modal.disconnect()
    }
  } catch (error) {
    console.error('Error disconnecting:', error)
  }

  walletStore.isConnected = false
  walletStore.address = ''
  walletStore.balance = '0'
  walletStore.connectionType = ''
  walletStore.tokenList = []
  ethersProvider = null

  localStorage.removeItem('injectedConnected')
}

// Get provider for external use
export function getProvider() {
  return ethersProvider
}

// Export methods
walletStore.connectInjected = connectInjected
walletStore.openModal = openModal
walletStore.disconnect = disconnect
walletStore.getProvider = getProvider
