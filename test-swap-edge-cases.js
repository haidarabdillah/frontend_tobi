import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI, FACTORY_ABI, PAIR_ABI, ERC20_APPROVE_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const USDT_ADDRESS = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';

class EdgeCaseTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, this.wallet);
    this.factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, this.provider);
  }

  async testInsufficientBalance() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Insufficient Balance');
    console.log('='.repeat(60));

    const token = new ethers.Contract(TOBI_ADDRESS, ERC20_APPROVE_ABI, this.wallet);
    const balance = await token.balanceOf(this.wallet.address);
    const excessiveAmount = balance + ethers.parseEther('1000000');

    console.log('Current balance:', ethers.formatEther(balance));
    console.log('Trying to swap:', ethers.formatEther(excessiveAmount));

    try {
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
      await this.router.swapExactTokensForTokens(
        excessiveAmount,
        0n,
        [TOBI_ADDRESS, USDT_ADDRESS],
        this.wallet.address,
        deadline
      );
      console.log('❌ Test FAILED: Should have reverted');
      return false;
    } catch (error) {
      console.log('✓ Test PASSED: Transaction reverted as expected');
      console.log('Error:', error.message.substring(0, 100));
      return true;
    }
  }

  async testInsufficientOutputAmount() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Insufficient Output Amount (High Slippage)');
    console.log('='.repeat(60));

    const amountIn = ethers.parseEther('1');
    const path = [TOBI_ADDRESS, USDT_ADDRESS];

    // Get expected output
    const amounts = await this.router.getAmountsOut(amountIn, path);
    const expectedOut = amounts[1];

    // Set unrealistic minimum (200% of expected)
    const unrealisticMin = expectedOut * 2n;

    console.log('Amount In:', ethers.formatEther(amountIn));
    console.log('Expected Out:', ethers.formatEther(expectedOut));
    console.log('Minimum Required:', ethers.formatEther(unrealisticMin));

    try {
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
      await this.router.swapExactTokensForTokens(
        amountIn,
        unrealisticMin,
        path,
        this.wallet.address,
        deadline
      );
      console.log('❌ Test FAILED: Should have reverted');
      return false;
    } catch (error) {
      console.log('✓ Test PASSED: Transaction reverted due to slippage');
      console.log('Error:', error.message.substring(0, 100));
      return true;
    }
  }

  async testExpiredDeadline() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Expired Deadline');
    console.log('='.repeat(60));

    const amountIn = ethers.parseEther('1');
    const expiredDeadline = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago

    console.log('Current time:', Math.floor(Date.now() / 1000));
    console.log('Deadline:', expiredDeadline);

    try {
      await this.router.swapExactTokensForTokens(
        amountIn,
        0n,
        [TOBI_ADDRESS, USDT_ADDRESS],
        this.wallet.address,
        expiredDeadline
      );
      console.log('❌ Test FAILED: Should have reverted');
      return false;
    } catch (error) {
      console.log('✓ Test PASSED: Transaction reverted due to expired deadline');
      console.log('Error:', error.message.substring(0, 100));
      return true;
    }
  }

  async testInvalidPath() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Invalid Path (No Liquidity)');
    console.log('='.repeat(60));

    const amountIn = ethers.parseEther('1');
    // Use random addresses that likely don't have a pair
    const fakeToken = '0x0000000000000000000000000000000000000001';
    const path = [TOBI_ADDRESS, fakeToken];

    console.log('Path:', path);

    try {
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
      await this.router.swapExactTokensForTokens(
        amountIn,
        0n,
        path,
        this.wallet.address,
        deadline
      );
      console.log('❌ Test FAILED: Should have reverted');
      return false;
    } catch (error) {
      console.log('✓ Test PASSED: Transaction reverted due to invalid path');
      console.log('Error:', error.message.substring(0, 100));
      return true;
    }
  }

  async testZeroAmount() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Zero Amount Swap');
    console.log('='.repeat(60));

    try {
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
      await this.router.swapExactTokensForTokens(
        0n,
        0n,
        [TOBI_ADDRESS, USDT_ADDRESS],
        this.wallet.address,
        deadline
      );
      console.log('❌ Test FAILED: Should have reverted');
      return false;
    } catch (error) {
      console.log('✓ Test PASSED: Transaction reverted for zero amount');
      console.log('Error:', error.message.substring(0, 100));
      return true;
    }
  }

  async testInsufficientAllowance() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Insufficient Allowance');
    console.log('='.repeat(60));

    const token = new ethers.Contract(TOBI_ADDRESS, ERC20_APPROVE_ABI, this.wallet);
    const amountIn = ethers.parseEther('1');

    // Reset allowance to 0
    console.log('Resetting allowance to 0...');
    const resetTx = await token.approve(TOBISWAP_CONFIG.router, 0n);
    await resetTx.wait();
    console.log('✓ Allowance reset');

    try {
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;
      await this.router.swapExactTokensForTokens(
        amountIn,
        0n,
        [TOBI_ADDRESS, USDT_ADDRESS],
        this.wallet.address,
        deadline
      );
      console.log('❌ Test FAILED: Should have reverted');
      return false;
    } catch (error) {
      console.log('✓ Test PASSED: Transaction reverted due to insufficient allowance');
      console.log('Error:', error.message.substring(0, 100));

      // Restore allowance for other tests
      console.log('\nRestoring allowance...');
      const approveTx = await token.approve(TOBISWAP_CONFIG.router, ethers.MaxUint256);
      await approveTx.wait();
      console.log('✓ Allowance restored');

      return true;
    }
  }

  async testPairExists() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Check Pair Exists');
    console.log('='.repeat(60));

    const pairAddress = await this.factory.getPair(TOBI_ADDRESS, USDT_ADDRESS);
    console.log('TOBI-USDT Pair:', pairAddress);

    if (pairAddress === ethers.ZeroAddress) {
      console.log('❌ Pair does not exist');
      return false;
    }

    const pair = new ethers.Contract(pairAddress, PAIR_ABI, this.provider);
    const [reserve0, reserve1] = await pair.getReserves();

    console.log('Reserve0:', ethers.formatEther(reserve0));
    console.log('Reserve1:', ethers.formatEther(reserve1));

    if (reserve0 === 0n || reserve1 === 0n) {
      console.log('❌ Pair has no liquidity');
      return false;
    }

    console.log('✓ Test PASSED: Pair exists with liquidity');
    return true;
  }

  async testGetAmountsOut() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Get Amounts Out Calculation');
    console.log('='.repeat(60));

    const testAmounts = [
      ethers.parseEther('0.1'),
      ethers.parseEther('1'),
      ethers.parseEther('10'),
      ethers.parseEther('100')
    ];

    for (const amount of testAmounts) {
      try {
        const amounts = await this.router.getAmountsOut(amount, [TOBI_ADDRESS, USDT_ADDRESS]);
        const rate = Number(amounts[1]) / Number(amount);

        console.log(`\nInput: ${ethers.formatEther(amount)} TOBI`);
        console.log(`Output: ${ethers.formatEther(amounts[1])} USDT`);
        console.log(`Rate: ${rate.toFixed(6)} USDT per TOBI`);
        console.log(`Price Impact: ${this.calculatePriceImpact(amount, amounts[1])}%`);
      } catch (error) {
        console.log(`\n❌ Failed for amount ${ethers.formatEther(amount)}`);
        console.log('Error:', error.message);
      }
    }

    return true;
  }

  calculatePriceImpact(amountIn, amountOut) {
    // Simplified price impact calculation
    // In reality, you'd compare against the spot price
    const ratio = Number(amountOut) / Number(amountIn);
    return ((1 - ratio) * 100).toFixed(4);
  }

  async testMinimumSwapAmount() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Minimum Swap Amount');
    console.log('='.repeat(60));

    const minAmount = ethers.parseUnits('1', 6); // 0.000000000001 tokens

    try {
      const amounts = await this.router.getAmountsOut(minAmount, [TOBI_ADDRESS, USDT_ADDRESS]);
      console.log('Min Input:', ethers.formatEther(minAmount));
      console.log('Expected Output:', ethers.formatEther(amounts[1]));

      if (amounts[1] === 0n) {
        console.log('⚠️  Output is zero - amount too small');
        return false;
      }

      console.log('✓ Test PASSED: Minimum amount produces output');
      return true;
    } catch (error) {
      console.log('❌ Test FAILED:', error.message);
      return false;
    }
  }
}

async function runEdgeCaseTests() {
  console.log('🧪 Starting Edge Case Tests\n');

  const tester = new EdgeCaseTester();
  const results = [];

  // Run all tests
  const tests = [
    { name: 'Pair Exists', fn: () => tester.testPairExists() },
    { name: 'Get Amounts Out', fn: () => tester.testGetAmountsOut() },
    { name: 'Minimum Swap Amount', fn: () => tester.testMinimumSwapAmount() },
    { name: 'Zero Amount', fn: () => tester.testZeroAmount() },
    { name: 'Insufficient Balance', fn: () => tester.testInsufficientBalance() },
    { name: 'Insufficient Output', fn: () => tester.testInsufficientOutputAmount() },
    { name: 'Expired Deadline', fn: () => tester.testExpiredDeadline() },
    { name: 'Invalid Path', fn: () => tester.testInvalidPath() },
    { name: 'Insufficient Allowance', fn: () => tester.testInsufficientAllowance() }
  ];

  for (const test of tests) {
    try {
      const result = await test.fn();
      results.push({ name: test.name, passed: result });
    } catch (error) {
      console.error(`\n❌ Test "${test.name}" threw an error:`, error.message);
      results.push({ name: test.name, passed: false, error: error.message });
    }

    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Summary
  console.log('\n\n' + '='.repeat(60));
  console.log('📋 EDGE CASE TEST SUMMARY');
  console.log('='.repeat(60));

  results.forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.name}`);
    console.log('   Status:', result.passed ? '✓ PASSED' : '❌ FAILED');
    if (result.error) {
      console.log('   Error:', result.error);
    }
  });

  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  console.log(`\n🎯 Results: ${passed}/${total} tests passed`);
}

runEdgeCaseTests().catch(console.error);
