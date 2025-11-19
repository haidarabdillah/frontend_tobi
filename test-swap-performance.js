import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI, PAIR_ABI, ERC20_APPROVE_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const USDT_ADDRESS = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';

class PerformanceTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, this.wallet);
  }

  async compareSwapMethods() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Compare Swap Methods (Router vs Direct Pair)');
    console.log('='.repeat(60));

    const amountIn = ethers.parseEther('1');
    const path = [TOBI_ADDRESS, USDT_ADDRESS];

    // Method 1: Router swap
    console.log('\n📊 Method 1: Router Swap');
    const routerResult = await this.testRouterSwap(amountIn, path);

    await new Promise(resolve => setTimeout(resolve, 2000));

    // Method 2: Direct pair swap
    console.log('\n📊 Method 2: Direct Pair Swap');
    const directResult = await this.testDirectPairSwap(amountIn);

    // Comparison
    console.log('\n' + '='.repeat(60));
    console.log('📈 COMPARISON');
    console.log('='.repeat(60));

    if (routerResult.success && directResult.success) {
      console.log('\nGas Usage:');
      console.log(`Router: ${routerResult.gasUsed}`);
      console.log(`Direct: ${directResult.gasUsed}`);
      console.log(`Savings: ${routerResult.gasUsed - directResult.gasUsed} (${((1 - Number(directResult.gasUsed) / Number(routerResult.gasUsed)) * 100).toFixed(2)}%)`);

      console.log('\nExecution Time:');
      console.log(`Router: ${routerResult.executionTime}ms`);
      console.log(`Direct: ${directResult.executionTime}ms`);
    }

    return { routerResult, directResult };
  }

  async testRouterSwap(amountIn, path) {
    const token = new ethers.Contract(path[0], ERC20_APPROVE_ABI, this.wallet);

    // Approve
    const allowance = await token.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
    if (allowance < amountIn) {
      const approveTx = await token.approve(TOBISWAP_CONFIG.router, ethers.MaxUint256);
      await approveTx.wait();
    }

    try {
      const startTime = Date.now();
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

      const tx = await this.router.swapExactTokensForTokens(
        amountIn,
        0n,
        path,
        this.wallet.address,
        deadline
      );

      const receipt = await tx.wait();
      const executionTime = Date.now() - startTime;

      console.log('✓ Success');
      console.log('Gas Used:', receipt.gasUsed.toString());
      console.log('Execution Time:', executionTime, 'ms');
      console.log('TX Hash:', tx.hash);

      return {
        success: true,
        gasUsed: receipt.gasUsed,
        executionTime,
        txHash: tx.hash
      };
    } catch (error) {
      console.log('❌ Failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  async testDirectPairSwap(amountIn) {
    const pairAddr = TOBISWAP_CONFIG.pairTobiUsdt || TOBISWAP_CONFIG.pair;
    const pair = new ethers.Contract(pairAddr, PAIR_ABI, this.wallet);
    const token = new ethers.Contract(TOBI_ADDRESS, ERC20_APPROVE_ABI, this.wallet);

    try {
      const startTime = Date.now();

      // Get reserves
      const [reserve0, reserve1] = await pair.getReserves();
      const token0 = await pair.token0();

      const isTobiToken0 = token0.toLowerCase() === TOBI_ADDRESS.toLowerCase();
      const reserveIn = isTobiToken0 ? reserve0 : reserve1;
      const reserveOut = isTobiToken0 ? reserve1 : reserve0;

      // Calculate output
      const amountInWithFee = amountIn * 997n;
      const numerator = amountInWithFee * reserveOut;
      const denominator = reserveIn * 1000n + amountInWithFee;
      const amountOut = numerator / denominator;

      // Transfer to pair
      const pairAddr = TOBISWAP_CONFIG.pairTobiUsdt || TOBISWAP_CONFIG.pair;
      const transferTx = await token.transfer(pairAddr, amountIn);
      await transferTx.wait();

      // Swap
      const amount0Out = isTobiToken0 ? 0n : amountOut;
      const amount1Out = isTobiToken0 ? amountOut : 0n;

      const swapTx = await pair.swap(amount0Out, amount1Out, this.wallet.address, '0x');
      const receipt = await swapTx.wait();
      const executionTime = Date.now() - startTime;

      console.log('✓ Success');
      console.log('Gas Used:', receipt.gasUsed.toString());
      console.log('Execution Time:', executionTime, 'ms');
      console.log('TX Hash:', swapTx.hash);

      return {
        success: true,
        gasUsed: receipt.gasUsed,
        executionTime,
        txHash: swapTx.hash
      };
    } catch (error) {
      console.log('❌ Failed:', error.message);
      return { success: false, error: error.message };
    }
  }

  async testBatchSwaps() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Batch Swaps Performance');
    console.log('='.repeat(60));

    const swapCount = 5;
    const amountIn = ethers.parseEther('0.1');
    const results = [];

    console.log(`\nExecuting ${swapCount} swaps sequentially...\n`);

    for (let i = 0; i < swapCount; i++) {
      console.log(`Swap ${i + 1}/${swapCount}:`);

      try {
        const startTime = Date.now();
        const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

        const tx = await this.router.swapExactTokensForTokens(
          amountIn,
          0n,
          [TOBI_ADDRESS, USDT_ADDRESS],
          this.wallet.address,
          deadline
        );

        const receipt = await tx.wait();
        const executionTime = Date.now() - startTime;

        console.log(`  ✓ Gas: ${receipt.gasUsed}, Time: ${executionTime}ms`);

        results.push({
          success: true,
          gasUsed: receipt.gasUsed,
          executionTime
        });
      } catch (error) {
        console.log(`  ❌ Failed: ${error.message}`);
        results.push({ success: false });
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Statistics
    const successful = results.filter(r => r.success);
    if (successful.length > 0) {
      const avgGas = successful.reduce((sum, r) => sum + Number(r.gasUsed), 0) / successful.length;
      const avgTime = successful.reduce((sum, r) => sum + r.executionTime, 0) / successful.length;

      console.log('\n📊 Statistics:');
      console.log(`Successful: ${successful.length}/${swapCount}`);
      console.log(`Average Gas: ${avgGas.toFixed(0)}`);
      console.log(`Average Time: ${avgTime.toFixed(0)}ms`);
      console.log(`Total Time: ${results.reduce((sum, r) => sum + (r.executionTime || 0), 0)}ms`);
    }

    return results;
  }

  async testPriceImpact() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Price Impact Analysis');
    console.log('='.repeat(60));

    const amounts = [
      { label: '0.1 TOBI', value: ethers.parseEther('0.1') },
      { label: '1 TOBI', value: ethers.parseEther('1') },
      { label: '10 TOBI', value: ethers.parseEther('10') },
      { label: '50 TOBI', value: ethers.parseEther('50') },
      { label: '100 TOBI', value: ethers.parseEther('100') }
    ];

    console.log('\n📊 Price Impact for Different Amounts:\n');

    let baseRate = null;

    for (const amount of amounts) {
      try {
        const amounts = await this.router.getAmountsOut(
          amount.value,
          [TOBI_ADDRESS, USDT_ADDRESS]
        );

        const rate = Number(amounts[1]) / Number(amount.value);

        if (!baseRate) baseRate = rate;
        const priceImpact = ((baseRate - rate) / baseRate * 100);

        console.log(`${amount.label}:`);
        console.log(`  Output: ${ethers.formatEther(amounts[1])} USDT`);
        console.log(`  Rate: ${rate.toFixed(6)} USDT/TOBI`);
        console.log(`  Price Impact: ${priceImpact.toFixed(4)}%`);
        console.log();
      } catch (error) {
        console.log(`${amount.label}: ❌ ${error.message}\n`);
      }
    }
  }

  async testGasEstimation() {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Gas Estimation');
    console.log('='.repeat(60));

    const amountIn = ethers.parseEther('1');
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

    try {
      const estimatedGas = await this.router.swapExactTokensForTokens.estimateGas(
        amountIn,
        0n,
        [TOBI_ADDRESS, USDT_ADDRESS],
        this.wallet.address,
        deadline
      );

      console.log('\n📊 Gas Estimation:');
      console.log('Estimated Gas:', estimatedGas.toString());
      console.log('With 20% buffer:', (estimatedGas * 120n / 100n).toString());

      // Get current gas price
      const feeData = await this.provider.getFeeData();
      console.log('\n💰 Fee Data:');
      console.log('Gas Price:', ethers.formatUnits(feeData.gasPrice, 'gwei'), 'gwei');

      const estimatedCost = estimatedGas * feeData.gasPrice;
      console.log('Estimated Cost:', ethers.formatEther(estimatedCost), 'ETH');

      return {
        success: true,
        estimatedGas,
        gasPrice: feeData.gasPrice,
        estimatedCost
      };
    } catch (error) {
      console.log('❌ Estimation failed:', error.message);
      return { success: false, error: error.message };
    }
  }
}

async function runPerformanceTests() {
  console.log('⚡ Starting Performance Tests\n');

  const tester = new PerformanceTester();

  // Run tests
  await tester.testGasEstimation();
  await new Promise(resolve => setTimeout(resolve, 2000));

  await tester.testPriceImpact();
  await new Promise(resolve => setTimeout(resolve, 2000));

  await tester.compareSwapMethods();
  await new Promise(resolve => setTimeout(resolve, 2000));

  await tester.testBatchSwaps();

  console.log('\n✅ Performance tests completed');
}

runPerformanceTests().catch(console.error);
