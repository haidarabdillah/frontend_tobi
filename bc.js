import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, PAIR_ABI, ERC20_APPROVE_ABI, FACTORY_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const USDT_ADDRESS = TOBISWAP_CONFIG.usdtAddress;

class DirectSwapTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
  }

  async executeDirectSwap(pairAddress, tokenIn, tokenOut, amountIn, testName) {
    console.log('\n' + '='.repeat(70));
    console.log(`TEST: ${testName}`);
    console.log('='.repeat(70));

    const pair = new ethers.Contract(pairAddress, PAIR_ABI, this.wallet);
    const tokenInContract = new ethers.Contract(tokenIn, ERC20_APPROVE_ABI, this.wallet);
    const tokenOutContract = new ethers.Contract(tokenOut, ERC20_APPROVE_ABI, this.wallet);

    // Get pair info
    const [reserve0, reserve1] = await pair.getReserves();
    const token0 = await pair.token0();
    const token1 = await pair.token1();

    console.log('\n📊 Pair Information:');
    console.log('Pair Address:', pairAddress);
    console.log('Token0:', token0);
    console.log('Token1:', token1);
    console.log('Reserve0:', ethers.formatEther(reserve0));
    console.log('Reserve1:', ethers.formatEther(reserve1));

    // Determine swap direction
    const isToken0 = token0.toLowerCase() === tokenIn.toLowerCase();
    const reserveIn = isToken0 ? reserve0 : reserve1;
    const reserveOut = isToken0 ? reserve1 : reserve0;

    console.log('\n💱 Swap Direction:');
    console.log('Token In:', tokenIn === TOBI_ADDRESS ? 'TOBI' : 'USDT');
    console.log('Token Out:', tokenOut === TOBI_ADDRESS ? 'TOBI' : 'USDT');
    console.log('Reserve In:', ethers.formatEther(reserveIn));
    console.log('Reserve Out:', ethers.formatEther(reserveOut));

    // Calculate expected output (0.3% fee)
    const amountInWithFee = amountIn * 997n;
    const numerator = amountInWithFee * reserveOut;
    const denominator = reserveIn * 1000n + amountInWithFee;
    const expectedOut = numerator / denominator;

    console.log('\n💰 Amounts:');
    console.log('Amount In:', ethers.formatEther(amountIn));
    console.log('Expected Out:', ethers.formatEther(expectedOut));

    const rate = Number(expectedOut) / Number(amountIn);
    console.log('Rate:', rate.toFixed(6));

    // Check initial balances
    const initialBalanceIn = await tokenInContract.balanceOf(this.wallet.address);
    const initialBalanceOut = await tokenOutContract.balanceOf(this.wallet.address);

    console.log('\n📊 Initial Balances:');
    console.log('Balance In:', ethers.formatEther(initialBalanceIn));
    console.log('Balance Out:', ethers.formatEther(initialBalanceOut));

    if (initialBalanceIn < amountIn) {
      console.log('\n❌ Insufficient balance!');
      return { success: false, error: 'Insufficient balance' };
    }

    try {
      // Step 1: Transfer tokens to pair
      console.log('\n🔄 Step 1: Transferring tokens to pair...');
      const transferTx = await tokenInContract.transfer(pairAddress, amountIn);
      console.log('TX Hash:', transferTx.hash);
      await transferTx.wait();
      console.log('✓ Transfer confirmed');

      // Step 2: Execute swap on pair
      console.log('\n🔄 Step 2: Executing swap on pair...');
      const amount0Out = isToken0 ? 0n : expectedOut;
      const amount1Out = isToken0 ? expectedOut : 0n;

      console.log('amount0Out:', amount0Out.toString());
      console.log('amount1Out:', amount1Out.toString());

      const swapTx = await pair.swap(amount0Out, amount1Out, this.wallet.address, '0x');
      console.log('TX Hash:', swapTx.hash);

      const receipt = await swapTx.wait();
      console.log('✓ Swap confirmed!');
      console.log('Gas Used:', receipt.gasUsed.toString());
      console.log('Block:', receipt.blockNumber);

      // Check final balances
      const finalBalanceIn = await tokenInContract.balanceOf(this.wallet.address);
      const finalBalanceOut = await tokenOutContract.balanceOf(this.wallet.address);

      console.log('\n📊 Final Balances:');
      console.log('Balance In:', ethers.formatEther(finalBalanceIn));
      console.log('Balance Out:', ethers.formatEther(finalBalanceOut));

      const actualIn = initialBalanceIn - finalBalanceIn;
      const actualOut = finalBalanceOut - initialBalanceOut;

      console.log('\n📈 Results:');
      console.log('Actual In:', ethers.formatEther(actualIn));
      console.log('Actual Out:', ethers.formatEther(actualOut));
      console.log('Expected Out:', ethers.formatEther(expectedOut));
      console.log('Difference:', ethers.formatEther(actualOut - expectedOut));

      const actualRate = Number(actualOut) / Number(actualIn);
      console.log('Actual Rate:', actualRate.toFixed(6));

      console.log('\n✅ SWAP SUCCESSFUL!');

      return {
        success: true,
        txHash: swapTx.hash,
        amountIn: actualIn,
        amountOut: actualOut,
        expectedOut,
        gasUsed: receipt.gasUsed
      };
    } catch (error) {
      console.log('\n❌ SWAP FAILED!');
      console.log('Error:', error.message);

      if (error.data) {
        console.log('Error data:', error.data);
      }

      return {
        success: false,
        error: error.message
      };
    }
  }
}

async function runTests() {
  console.log('🚀 TobiSwap Direct Pair Swap Tests');
  console.log('='.repeat(70));
  console.log('\n⚠️  NOTE: This test uses direct pair.swap() method');
  console.log('   Router contract has issues and is not used here\n');

  const tester = new DirectSwapTester();

  console.log('Wallet:', tester.wallet.address);
  console.log('Network: EVOZ Testnet');
  console.log('RPC:', RPC_URL);

  const tests = [
    {
      name: '1 TOBI → USDT',
      pairAddress: TOBISWAP_CONFIG.pairTobiUsdt,
      tokenIn: TOBI_ADDRESS,
      tokenOut: USDT_ADDRESS,
      amountIn: ethers.parseEther('1')
    },
    {
      name: '1 USDT → TOBI',
      pairAddress: TOBISWAP_CONFIG.pairTobiUsdt,
      tokenIn: USDT_ADDRESS,
      tokenOut: TOBI_ADDRESS,
      amountIn: ethers.parseEther('1')
    },
    {
      name: '10 TOBI → USDT',
      pairAddress: TOBISWAP_CONFIG.pairTobiUsdt,
      tokenIn: TOBI_ADDRESS,
      tokenOut: USDT_ADDRESS,
      amountIn: ethers.parseEther('10')
    },
    {
      name: '0.1 TOBI → USDT (Small Amount)',
      pairAddress: TOBISWAP_CONFIG.pairTobiUsdt,
      tokenIn: TOBI_ADDRESS,
      tokenOut: USDT_ADDRESS,
      amountIn: ethers.parseEther('0.1')
    }
  ];

  const results = [];

  for (const test of tests) {
    const result = await tester.executeDirectSwap(
      test.pairAddress,
      test.tokenIn,
      test.tokenOut,
      test.amountIn,
      test.name
    );

    results.push({
      name: test.name,
      ...result
    });

    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  // Summary
  console.log('\n\n' + '='.repeat(70));
  console.log('📋 TEST SUMMARY');
  console.log('='.repeat(70));

  results.forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.name}`);
    console.log('   Status:', result.success ? '✅ PASSED' : '❌ FAILED');

    if (result.success) {
      console.log('   TX Hash:', result.txHash);
      console.log('   Amount In:', ethers.formatEther(result.amountIn));
      console.log('   Amount Out:', ethers.formatEther(result.amountOut));
      console.log('   Gas Used:', result.gasUsed.toString());
    } else {
      console.log('   Error:', result.error);
    }
  });

  const passed = results.filter(r => r.success).length;
  const total = results.length;
  const passRate = ((passed / total) * 100).toFixed(1);

  console.log('\n' + '='.repeat(70));
  console.log(`🎯 Final Results: ${passed}/${total} tests passed (${passRate}%)`);
  console.log('='.repeat(70));

  if (passed === total) {
    console.log('\n🎉 All tests passed successfully!');
  } else {
    console.log(`\n⚠️  ${total - passed} test(s) failed`);
  }
}

runTests().catch(console.error);
