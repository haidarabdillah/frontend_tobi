import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI, FACTORY_ABI, PAIR_ABI, ERC20_APPROVE_ABI } from './src/contracts/tobiswap.js';
import { TOKEN_REGISTRY_ADDRESS, TOKEN_REGISTRY_ABI, MULTICALL3_ADDRESS, MULTICALL3_ABI } from './src/contracts/tokenRegistry.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

class IntegrationTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, this.wallet);
    this.factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, this.provider);
    this.tokenRegistry = new ethers.Contract(TOKEN_REGISTRY_ADDRESS, TOKEN_REGISTRY_ABI, this.provider);
    this.multicall = new ethers.Contract(MULTICALL3_ADDRESS, MULTICALL3_ABI, this.provider);
  }

  async testFullSwapFlow() {
    console.log('\n' + '='.repeat(60));
    console.log('INTEGRATION TEST: Full Swap Flow');
    console.log('='.repeat(60));

    const TOBI = TOBISWAP_CONFIG.tokenAddress;
    const USDT = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';
    const amountIn = ethers.parseEther('1');

    console.log('\n🔍 Step 1: Get Token List from Registry');
    try {
      const tokenList = await this.tokenRegistry.getTokenList();
      console.log(`✓ Found ${tokenList.length} tokens in registry`);

      const tobiToken = tokenList.find(t => t.tokenAddress.toLowerCase() === TOBI.toLowerCase());
      if (tobiToken) {
        console.log(`  TOBI: ${tobiToken.name} (${tobiToken.symbol})`);
      }
    } catch (error) {
      console.log('⚠️  Token registry not available:', error.message);
    }

    console.log('\n🔍 Step 2: Check Pair Exists');
    const pairAddress = await this.factory.getPair(TOBI, USDT);
    console.log('Pair Address:', pairAddress);

    if (pairAddress === ethers.ZeroAddress) {
      console.log('❌ Pair does not exist');
      return false;
    }

    console.log('\n🔍 Step 3: Get Pair Reserves');
    const pair = new ethers.Contract(pairAddress, PAIR_ABI, this.provider);
    const [reserve0, reserve1] = await pair.getReserves();
    const token0 = await pair.token0();
    const token1 = await pair.token1();

    console.log('Token0:', token0);
    console.log('Token1:', token1);
    console.log('Reserve0:', ethers.formatEther(reserve0));
    console.log('Reserve1:', ethers.formatEther(reserve1));

    console.log('\n🔍 Step 4: Check Token Balances');
    const tobiContract = new ethers.Contract(TOBI, ERC20_APPROVE_ABI, this.wallet);
    const usdtContract = new ethers.Contract(USDT, ERC20_APPROVE_ABI, this.wallet);

    const tobiBalance = await tobiContract.balanceOf(this.wallet.address);
    const usdtBalance = await usdtContract.balanceOf(this.wallet.address);

    console.log('TOBI Balance:', ethers.formatEther(tobiBalance));
    console.log('USDT Balance:', ethers.formatEther(usdtBalance));

    if (tobiBalance < amountIn) {
      console.log('❌ Insufficient TOBI balance');
      return false;
    }

    console.log('\n🔍 Step 5: Check Allowance');
    const allowance = await tobiContract.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
    console.log('Current Allowance:', ethers.formatEther(allowance));

    if (allowance < amountIn) {
      console.log('Approving tokens...');
      const approveTx = await tobiContract.approve(TOBISWAP_CONFIG.router, ethers.MaxUint256);
      await approveTx.wait();
      console.log('✓ Tokens approved');
    }

    console.log('\n🔍 Step 6: Calculate Expected Output');
    const amounts = await this.router.getAmountsOut(amountIn, [TOBI, USDT]);
    const expectedOut = amounts[1];
    console.log('Expected Output:', ethers.formatEther(expectedOut));

    // Calculate price impact
    const isTobiToken0 = token0.toLowerCase() === TOBI.toLowerCase();
    const reserveIn = isTobiToken0 ? reserve0 : reserve1;
    const reserveOut = isTobiToken0 ? reserve1 : reserve0;
    const spotPrice = Number(reserveOut) / Number(reserveIn);
    const executionPrice = Number(expectedOut) / Number(amountIn);
    const priceImpact = ((spotPrice - executionPrice) / spotPrice * 100);

    console.log('Spot Price:', spotPrice.toFixed(6));
    console.log('Execution Price:', executionPrice.toFixed(6));
    console.log('Price Impact:', priceImpact.toFixed(4), '%');

    console.log('\n🔍 Step 7: Execute Swap');
    const minOut = expectedOut * 995n / 1000n; // 0.5% slippage
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

    try {
      const tx = await this.router.swapExactTokensForTokens(
        amountIn,
        minOut,
        [TOBI, USDT],
        this.wallet.address,
        deadline
      );

      console.log('Transaction Hash:', tx.hash);
      const receipt = await tx.wait();
      console.log('✓ Swap confirmed!');
      console.log('Gas Used:', receipt.gasUsed.toString());
      console.log('Block Number:', receipt.blockNumber);

      console.log('\n🔍 Step 8: Verify Final Balances');
      const finalTobiBalance = await tobiContract.balanceOf(this.wallet.address);
      const finalUsdtBalance = await usdtContract.balanceOf(this.wallet.address);

      console.log('Final TOBI Balance:', ethers.formatEther(finalTobiBalance));
      console.log('Final USDT Balance:', ethers.formatEther(finalUsdtBalance));

      const actualIn = tobiBalance - finalTobiBalance;
      const actualOut = finalUsdtBalance - usdtBalance;

      console.log('\n📊 Summary:');
      console.log('Amount In:', ethers.formatEther(actualIn), 'TOBI');
      console.log('Amount Out:', ethers.formatEther(actualOut), 'USDT');
      console.log('Expected Out:', ethers.formatEther(expectedOut), 'USDT');
      console.log('Difference:', ethers.formatEther(actualOut - expectedOut), 'USDT');

      return true;
    } catch (error) {
      console.log('❌ Swap failed:', error.message);
      return false;
    }
  }

  async testMulticallIntegration() {
    console.log('\n' + '='.repeat(60));
    console.log('INTEGRATION TEST: Multicall for Multiple Pairs');
    console.log('='.repeat(60));

    const TOBI = TOBISWAP_CONFIG.tokenAddress;
    const USDT = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';
    const WBNB = TOBISWAP_CONFIG.wbnbAddress;

    try {
      // Get all pairs
      const pairsLength = await this.factory.allPairsLength();
      console.log(`\nTotal Pairs: ${pairsLength}`);

      // Prepare multicall for first few pairs
      const maxPairs = Math.min(Number(pairsLength), 5);
      const calls = [];

      for (let i = 0; i < maxPairs; i++) {
        const pairAddress = await this.factory.allPairs(i);
        const pairInterface = new ethers.Interface(PAIR_ABI);

        calls.push({
          target: pairAddress,
          allowFailure: true,
          callData: pairInterface.encodeFunctionData('getReserves')
        });

        calls.push({
          target: pairAddress,
          allowFailure: true,
          callData: pairInterface.encodeFunctionData('token0')
        });

        calls.push({
          target: pairAddress,
          allowFailure: true,
          callData: pairInterface.encodeFunctionData('token1')
        });
      }

      console.log(`\nExecuting multicall for ${maxPairs} pairs...`);
      const results = await this.multicall.aggregate3(calls);

      console.log('\n📊 Pair Information:');
      for (let i = 0; i < maxPairs; i++) {
        const pairAddress = await this.factory.allPairs(i);
        const reservesResult = results[i * 3];
        const token0Result = results[i * 3 + 1];
        const token1Result = results[i * 3 + 2];

        if (reservesResult.success && token0Result.success && token1Result.success) {
          const pairInterface = new ethers.Interface(PAIR_ABI);
          const reserves = pairInterface.decodeFunctionResult('getReserves', reservesResult.returnData);
          const token0 = pairInterface.decodeFunctionResult('token0', token0Result.returnData)[0];
          const token1 = pairInterface.decodeFunctionResult('token1', token1Result.returnData)[0];

          console.log(`\nPair ${i + 1}: ${pairAddress}`);
          console.log(`  Token0: ${token0}`);
          console.log(`  Token1: ${token1}`);
          console.log(`  Reserve0: ${ethers.formatEther(reserves[0])}`);
          console.log(`  Reserve1: ${ethers.formatEther(reserves[1])}`);
        }
      }

      return true;
    } catch (error) {
      console.log('❌ Multicall failed:', error.message);
      return false;
    }
  }

  async testSwapWithFeeOnTransfer() {
    console.log('\n' + '='.repeat(60));
    console.log('INTEGRATION TEST: Swap with Fee on Transfer Tokens');
    console.log('='.repeat(60));

    const TOBI = TOBISWAP_CONFIG.tokenAddress;
    const USDT = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';
    const amountIn = ethers.parseEther('1');

    console.log('\nUsing swapExactTokensForTokensSupportingFeeOnTransferTokens...');

    const tobiContract = new ethers.Contract(TOBI, ERC20_APPROVE_ABI, this.wallet);

    // Check and approve
    const allowance = await tobiContract.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
    if (allowance < amountIn) {
      const approveTx = await tobiContract.approve(TOBISWAP_CONFIG.router, ethers.MaxUint256);
      await approveTx.wait();
    }

    const initialBalance = await tobiContract.balanceOf(this.wallet.address);
    console.log('Initial TOBI Balance:', ethers.formatEther(initialBalance));

    try {
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

      const tx = await this.router.swapExactTokensForTokensSupportingFeeOnTransferTokens(
        amountIn,
        0n,
        [TOBI, USDT],
        this.wallet.address,
        deadline
      );

      console.log('Transaction Hash:', tx.hash);
      const receipt = await tx.wait();
      console.log('✓ Swap confirmed!');
      console.log('Gas Used:', receipt.gasUsed.toString());

      const finalBalance = await tobiContract.balanceOf(this.wallet.address);
      console.log('Final TOBI Balance:', ethers.formatEther(finalBalance));
      console.log('Amount Swapped:', ethers.formatEther(initialBalance - finalBalance));

      return true;
    } catch (error) {
      console.log('❌ Swap failed:', error.message);
      return false;
    }
  }

  async testEndToEndUserJourney() {
    console.log('\n' + '='.repeat(60));
    console.log('INTEGRATION TEST: End-to-End User Journey');
    console.log('='.repeat(60));

    console.log('\n👤 Simulating user journey: Connect → Check → Approve → Swap');

    // 1. Connect wallet (simulated)
    console.log('\n1️⃣ Connect Wallet');
    console.log('   Wallet Address:', this.wallet.address);
    const balance = await this.provider.getBalance(this.wallet.address);
    console.log('   Native Balance:', ethers.formatEther(balance), 'ETH');

    // 2. Get available tokens
    console.log('\n2️⃣ Get Available Tokens');
    try {
      const tokenList = await this.tokenRegistry.getTokenList();
      console.log(`   ✓ Loaded ${tokenList.length} tokens`);
    } catch (error) {
      console.log('   ⚠️  Using default token list');
    }

    // 3. Select tokens and check balances
    console.log('\n3️⃣ Select Tokens (TOBI → USDT)');
    const TOBI = TOBISWAP_CONFIG.tokenAddress;
    const USDT = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';

    const tobiContract = new ethers.Contract(TOBI, ERC20_APPROVE_ABI, this.wallet);
    const usdtContract = new ethers.Contract(USDT, ERC20_APPROVE_ABI, this.wallet);

    const tobiBalance = await tobiContract.balanceOf(this.wallet.address);
    const usdtBalance = await usdtContract.balanceOf(this.wallet.address);

    console.log('   TOBI Balance:', ethers.formatEther(tobiBalance));
    console.log('   USDT Balance:', ethers.formatEther(usdtBalance));

    // 4. Get quote
    console.log('\n4️⃣ Get Quote');
    const amountIn = ethers.parseEther('1');
    const amounts = await this.router.getAmountsOut(amountIn, [TOBI, USDT]);
    console.log('   Input: 1 TOBI');
    console.log('   Output:', ethers.formatEther(amounts[1]), 'USDT');
    console.log('   Rate:', (Number(amounts[1]) / Number(amountIn)).toFixed(6), 'USDT/TOBI');

    // 5. Check and approve
    console.log('\n5️⃣ Check Approval');
    const allowance = await tobiContract.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
    console.log('   Current Allowance:', ethers.formatEther(allowance));

    if (allowance < amountIn) {
      console.log('   Requesting approval...');
      const approveTx = await tobiContract.approve(TOBISWAP_CONFIG.router, ethers.MaxUint256);
      await approveTx.wait();
      console.log('   ✓ Approved');
    } else {
      console.log('   ✓ Already approved');
    }

    // 6. Execute swap
    console.log('\n6️⃣ Execute Swap');
    const minOut = amounts[1] * 995n / 1000n; // 0.5% slippage
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

    try {
      const tx = await this.router.swapExactTokensForTokens(
        amountIn,
        minOut,
        [TOBI, USDT],
        this.wallet.address,
        deadline
      );

      console.log('   Transaction submitted:', tx.hash);
      console.log('   Waiting for confirmation...');

      const receipt = await tx.wait();
      console.log('   ✓ Confirmed in block', receipt.blockNumber);
      console.log('   Gas used:', receipt.gasUsed.toString());

      // 7. Verify result
      console.log('\n7️⃣ Verify Result');
      const newTobiBalance = await tobiContract.balanceOf(this.wallet.address);
      const newUsdtBalance = await usdtContract.balanceOf(this.wallet.address);

      console.log('   New TOBI Balance:', ethers.formatEther(newTobiBalance));
      console.log('   New USDT Balance:', ethers.formatEther(newUsdtBalance));
      console.log('   TOBI Spent:', ethers.formatEther(tobiBalance - newTobiBalance));
      console.log('   USDT Received:', ethers.formatEther(newUsdtBalance - usdtBalance));

      console.log('\n✅ User journey completed successfully!');
      return true;
    } catch (error) {
      console.log('   ❌ Swap failed:', error.message);
      return false;
    }
  }
}

async function runIntegrationTests() {
  console.log('🔗 Starting Integration Tests\n');

  const tester = new IntegrationTester();
  const results = [];

  // Test 1: Full swap flow
  const test1 = await tester.testFullSwapFlow();
  results.push({ name: 'Full Swap Flow', passed: test1 });
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: Multicall integration
  const test2 = await tester.testMulticallIntegration();
  results.push({ name: 'Multicall Integration', passed: test2 });
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Fee on transfer
  const test3 = await tester.testSwapWithFeeOnTransfer();
  results.push({ name: 'Fee on Transfer', passed: test3 });
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 4: End-to-end journey
  const test4 = await tester.testEndToEndUserJourney();
  results.push({ name: 'End-to-End Journey', passed: test4 });

  // Summary
  console.log('\n\n' + '='.repeat(60));
  console.log('📋 INTEGRATION TEST SUMMARY');
  console.log('='.repeat(60));

  results.forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.name}`);
    console.log('   Status:', result.passed ? '✓ PASSED' : '❌ FAILED');
  });

  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  console.log(`\n🎯 Results: ${passed}/${total} tests passed`);
}

runIntegrationTests().catch(console.error);
