import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, FACTORY_ABI, PAIR_ABI, ERC20_APPROVE_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const USDT_ADDRESS = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';

async function checkPairStatus() {
  console.log('🔍 Checking Pair Status\n');
  console.log('='.repeat(60));

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, provider);

  // Check TOBI-USDT pair
  console.log('\n📊 TOBI-USDT Pair Check');
  console.log('TOBI:', TOBI_ADDRESS);
  console.log('USDT:', USDT_ADDRESS);

  const pairAddress = await factory.getPair(TOBI_ADDRESS, USDT_ADDRESS);
  console.log('\nPair Address:', pairAddress);

  if (pairAddress === ethers.ZeroAddress) {
    console.log('❌ Pair does not exist!');
    console.log('\n💡 Solution: Create pair first using factory.createPair()');
    return;
  }

  console.log('✓ Pair exists');

  // Check pair details
  const pair = new ethers.Contract(pairAddress, PAIR_ABI, provider);

  try {
    const [reserve0, reserve1, timestamp] = await pair.getReserves();
    const token0 = await pair.token0();
    const token1 = await pair.token1();
    const totalSupply = await pair.totalSupply();

    console.log('\n📈 Pair Details:');
    console.log('Token0:', token0);
    console.log('Token1:', token1);
    console.log('Reserve0:', ethers.formatEther(reserve0));
    console.log('Reserve1:', ethers.formatEther(reserve1));
    console.log('Total LP Supply:', ethers.formatEther(totalSupply));
    console.log('Last Update:', new Date(Number(timestamp) * 1000).toLocaleString());

    // Determine which token is which
    const isTobiToken0 = token0.toLowerCase() === TOBI_ADDRESS.toLowerCase();
    const tobiReserve = isTobiToken0 ? reserve0 : reserve1;
    const usdtReserve = isTobiToken0 ? reserve1 : reserve0;

    console.log('\n💰 Token Reserves:');
    console.log('TOBI Reserve:', ethers.formatEther(tobiReserve));
    console.log('USDT Reserve:', ethers.formatEther(usdtReserve));

    if (tobiReserve === 0n || usdtReserve === 0n) {
      console.log('\n❌ No liquidity in pair!');
      console.log('💡 Solution: Add liquidity using router.addLiquidity()');
      return;
    }

    // Calculate price
    const tobiPrice = Number(usdtReserve) / Number(tobiReserve);
    const usdtPrice = Number(tobiReserve) / Number(usdtReserve);

    console.log('\n💵 Current Prices:');
    console.log('1 TOBI =', tobiPrice.toFixed(6), 'USDT');
    console.log('1 USDT =', usdtPrice.toFixed(6), 'TOBI');

    // Test swap calculation
    console.log('\n🧮 Swap Calculations:');

    const testAmounts = [
      ethers.parseEther('0.1'),
      ethers.parseEther('1'),
      ethers.parseEther('10')
    ];

    for (const amountIn of testAmounts) {
      // Calculate output manually
      const amountInWithFee = amountIn * 997n;
      const numerator = amountInWithFee * usdtReserve;
      const denominator = tobiReserve * 1000n + amountInWithFee;
      const amountOut = numerator / denominator;

      const priceImpact = ((Number(amountIn) * tobiPrice - Number(amountOut)) / (Number(amountIn) * tobiPrice) * 100);

      console.log(`\n  ${ethers.formatEther(amountIn)} TOBI →`);
      console.log(`    Output: ${ethers.formatEther(amountOut)} USDT`);
      console.log(`    Price Impact: ${priceImpact.toFixed(4)}%`);
    }

    // Check router
    console.log('\n🔧 Router Check:');
    console.log('Router Address:', TOBISWAP_CONFIG.router);

    const routerCode = await provider.getCode(TOBISWAP_CONFIG.router);
    if (routerCode === '0x') {
      console.log('❌ Router contract not deployed!');
    } else {
      console.log('✓ Router contract exists');
      console.log('Code size:', routerCode.length, 'bytes');
    }

    // Check factory
    console.log('\n🏭 Factory Check:');
    console.log('Factory Address:', TOBISWAP_CONFIG.factory);

    const allPairsLength = await factory.allPairsLength();
    console.log('Total Pairs:', allPairsLength.toString());

    console.log('\n✅ All checks passed! Pair is ready for swaps.');

  } catch (error) {
    console.error('\n❌ Error checking pair:', error.message);
  }
}

// Check all pairs
async function listAllPairs() {
  console.log('\n\n' + '='.repeat(60));
  console.log('📋 All Pairs in Factory');
  console.log('='.repeat(60));

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, provider);

  try {
    const pairsLength = await factory.allPairsLength();
    console.log(`\nTotal Pairs: ${pairsLength}\n`);

    for (let i = 0; i < Math.min(Number(pairsLength), 10); i++) {
      const pairAddress = await factory.allPairs(i);
      const pair = new ethers.Contract(pairAddress, PAIR_ABI, provider);

      const token0 = await pair.token0();
      const token1 = await pair.token1();
      const [reserve0, reserve1] = await pair.getReserves();

      console.log(`Pair ${i + 1}: ${pairAddress}`);
      console.log(`  Token0: ${token0} (${ethers.formatEther(reserve0)})`);
      console.log(`  Token1: ${token1} (${ethers.formatEther(reserve1)})`);
      console.log();
    }

    if (Number(pairsLength) > 10) {
      console.log(`... and ${Number(pairsLength) - 10} more pairs`);
    }
  } catch (error) {
    console.error('Error listing pairs:', error.message);
  }
}

// Run checks
async function main() {
  await checkPairStatus();
  await listAllPairs();
}

main().catch(console.error);
