import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI, PAIR_ABI, ERC20_APPROVE_ABI, FACTORY_ABI } from './src/contracts/tobiswap.js';

// Configuration
const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

// Test Tokens
const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const WBNB_ADDRESS = TOBISWAP_CONFIG.wbnbAddress;
const USDT_ADDRESS = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';

class SwapTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, this.wallet);
  }

  async getTokenContract(address) {
    return new ethers.Contract(address, ERC20_APPROVE_ABI, this.wallet);
  }

  async getPairContract(address) {
    return new ethers.Contract(address, PAIR_ABI, this.wallet);
  }

  async checkBalance(tokenAddress, label) {
    const token = await this.getTokenContract(tokenAddress);
    const balance = await token.balanceOf(this.wallet.address);
    const decimals = await token.decimals();
    console.log(`${label} Balance:`, ethers.formatUnits(balance, decimals));
    return balance;
  }

  async approveToken(tokenAddress, amount) {
    const token = await this.getTokenContract(tokenAddress);
    const allowance = await token.allowance(this.wallet.address, TOBISWAP_CONFIG.router);

    if (allowance < amount) {
      console.log('Approving token...');
      const approveTx = await token.approve(TOBISWAP_CONFIG.router, ethers.MaxUint256);
      await approveTx.wait();
      console.log('✓ Token approved');
    } else {
      console.log('✓ Token already approved');
    }
  }

  async getAmountOut(amountIn, path) {
    try {
      const amounts = await this.router.getAmountsOut(amountIn, path);
      return amounts[amounts.length - 1];
    } catch (error) {
      // Router getAmountsOut failed, calculate manually from pair
      console.log('⚠️  Router getAmountsOut failed, calculating manually...');

      try {
        const factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, this.provider);
        const pairAddress = await factory.getPair(path[0], path[1]);

        if (pairAddress === ethers.ZeroAddress) {
          console.error('   Pair does not exist');
          return null;
        }

        const pair = await this.getPairContract(pairAddress);
        const [reserve0, reserve1] = await pair.getReserves();
        const token0 = await pair.token0();

        const isToken0 = token0.toLowerCase() === path[0].toLowerCase();
        const reserveIn = isToken0 ? reserve0 : reserve1;
        const reserveOut = isToken0 ? reserve1 : reserve0;

        // Calculate output with 0.3% fee
        const amountInWithFee = amountIn * 997n;
        const numerator = amountInWithFee * reserveOut;
        const denominator = reserveIn * 1000n + amountInWithFee;
        const amountOut = numerator / denominator;

        console.log('   ✓ Calculated manually:', ethers.formatEther(amountOut));
        return amountOut;
      } catch (err) {
        console.error('   Manual calculation also failed:', err.message);
        return null;
      }
    }
  }

  async getPairReserves(pairAddress) {
    const pair = await this.getPairContract(pairAddress);
    const [reserve0, reserve1] = await pair.getReserves();
    const token0 = await pair.token0();
    const token1 = await pair.token1();

    return {
      token0,
      token1,
      reserve0,
      reserve1
    };
  }

  async executeSwap(amountIn, amountOutMin, path, description) {
    console.log('\n' + '='.repeat(60));
    console.log(`TEST: ${description}`);
    console.log('='.repeat(60));

    const tokenIn = path[0];
    const tokenOut = path[path.length - 1];

    // Verify pair exists first
    console.log('\n🔍 Verifying pair...');
    const factory = new ethers.Contract(TOBISWAP_CONFIG.factory, [
      'function getPair(address,address) view returns (address)'
    ], this.provider);

    const pairAddress = await factory.getPair(tokenIn, tokenOut);
    if (pairAddress === ethers.ZeroAddress) {
      console.log('❌ Pair does not exist for this token pair');
      return { success: false, error: 'Pair does not exist' };
    }
    console.log('✓ Pair exists:', pairAddress.substring(0, 10) + '...');

    // Check pair reserves
    const pair = await this.getPairContract(pairAddress);
    const [reserve0, reserve1] = await pair.getReserves();
    if (reserve0 === 0n || reserve1 === 0n) {
      console.log('❌ Pair has no liquidity');
      return { success: false, error: 'No liquidity' };
    }
    console.log('✓ Pair has liquidity');

    // Check initial balances
    console.log('\n📊 Initial Balances:');
    const initialBalanceIn = await this.checkBalance(tokenIn, 'Token In');
    const initialBalanceOut = await this.checkBalance(tokenOut, 'Token Out');

    if (initialBalanceIn < amountIn) {
      console.log('❌ Insufficient balance');
      return { success: false, error: 'Insufficient balance' };
    }

    // Approve token
    await this.approveToken(tokenIn, amountIn);

    // Get expected output
    const expectedOut = await this.getAmountOut(amountIn, path);
    if (expectedOut === null) {
      console.log('❌ Cannot calculate expected output');
      return { success: false, error: 'Cannot get amounts out' };
    }
    console.log('\n💰 Expected Output:', ethers.formatEther(expectedOut));

    if (expectedOut === 0n) {
      console.log('❌ Expected output is zero - amount too small or no liquidity');
      return { success: false, error: 'Zero output' };
    }

    // Execute swap
    console.log('\n🔄 Executing swap...');
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes

    try {
      const tx = await this.router.swapExactTokensForTokens(
        amountIn,
        amountOutMin,
        path,
        this.wallet.address,
        deadline
      );

      console.log('Transaction hash:', tx.hash);
      const receipt = await tx.wait();
      console.log('✓ Swap confirmed! Gas used:', receipt.gasUsed.toString());

      // Check final balances
      console.log('\n📊 Final Balances:');
      const finalBalanceIn = await this.checkBalance(tokenIn, 'Token In');
      const finalBalanceOut = await this.checkBalance(tokenOut, 'Token Out');

      // Calculate actual amounts
      const actualIn = initialBalanceIn - finalBalanceIn;
      const actualOut = finalBalanceOut - initialBalanceOut;

      console.log('\n📈 Results:');
      console.log('Amount In:', ethers.formatEther(actualIn));
      console.log('Amount Out:', ethers.formatEther(actualOut));
      console.log('Slippage:', ((Number(expectedOut - actualOut) / Number(expectedOut)) * 100).toFixed(4), '%');

      return {
        success: true,
        txHash: tx.hash,
        amountIn: actualIn,
        amountOut: actualOut,
        expectedOut
      };
    } catch (error) {
      console.error('❌ Swap failed:', error.message);

      // Try to decode error
      if (error.data) {
        console.error('Error data:', error.data);
      }

      // Common error messages
      if (error.message.includes('INSUFFICIENT_OUTPUT_AMOUNT')) {
        console.error('Reason: Slippage too high or insufficient liquidity');
      } else if (error.message.includes('INSUFFICIENT_INPUT_AMOUNT')) {
        console.error('Reason: Input amount too small');
      } else if (error.message.includes('EXPIRED')) {
        console.error('Reason: Transaction deadline expired');
      } else if (error.message.includes('TRANSFER_FAILED')) {
        console.error('Reason: Token transfer failed - check balance and allowance');
      }

      return {
        success: false,
        error: error.message
      };
    }
  }

  async testDirectPairSwap(pairAddress, tokenIn, tokenOut, amountIn) {
    console.log('\n' + '='.repeat(60));
    console.log('TEST: Direct Pair Swap (Low-level)');
    console.log('='.repeat(60));

    const pair = await this.getPairContract(pairAddress);
    const tokenInContract = await this.getTokenContract(tokenIn);

    // Get pair info
    const { token0, token1, reserve0, reserve1 } = await this.getPairReserves(pairAddress);

    console.log('\n📊 Pair Info:');
    console.log('Token0:', token0);
    console.log('Token1:', token1);
    console.log('Reserve0:', ethers.formatEther(reserve0));
    console.log('Reserve1:', ethers.formatEther(reserve1));

    // Determine direction
    const isToken0 = token0.toLowerCase() === tokenIn.toLowerCase();
    const reserveIn = isToken0 ? reserve0 : reserve1;
    const reserveOut = isToken0 ? reserve1 : reserve0;

    // Calculate output
    const amountInWithFee = amountIn * 997n;
    const numerator = amountInWithFee * reserveOut;
    const denominator = reserveIn * 1000n + amountInWithFee;
    const amountOut = numerator / denominator;

    console.log('\n💰 Calculated Output:', ethers.formatEther(amountOut));

    // Check balances
    const initialBalanceIn = await this.checkBalance(tokenIn, 'Token In');
    const initialBalanceOut = await this.checkBalance(tokenOut, 'Token Out');

    try {
      // Transfer tokens to pair
      console.log('\n🔄 Transferring tokens to pair...');
      const token = new ethers.Contract(tokenIn, ERC20_APPROVE_ABI, this.wallet);
      const transferTx = await token.transfer(pairAddress, amountIn);
      const transferReceipt = await transferTx.wait();
      console.log('✓ Transfer confirmed:', transferTx.hash);

      // Execute swap
      console.log('\n🔄 Executing swap on pair...');
      const amount0Out = isToken0 ? 0n : amountOut;
      const amount1Out = isToken0 ? amountOut : 0n;

      const swapTx = await pair.swap(amount0Out, amount1Out, this.wallet.address, '0x');
      console.log('Swap transaction hash:', swapTx.hash);
      const receipt = await swapTx.wait();
      console.log('✓ Swap confirmed! Gas used:', receipt.gasUsed.toString());
      console.log('Block:', receipt.blockNumber);

      // Check final balances
      const finalBalanceIn = await this.checkBalance(tokenIn, 'Token In');
      const finalBalanceOut = await this.checkBalance(tokenOut, 'Token Out');

      console.log('\n📈 Results:');
      console.log('Amount In:', ethers.formatEther(initialBalanceIn - finalBalanceIn));
      console.log('Amount Out:', ethers.formatEther(finalBalanceOut - initialBalanceOut));

      return {
        success: true,
        txHash: swapTx.hash
      };
    } catch (error) {
      console.error('❌ Swap failed:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Test scenarios
async function runTests() {
  const tester = new SwapTester();

  console.log('🚀 Starting Swap Tests');
  console.log('Wallet:', tester.wallet.address);
  console.log('Router:', TOBISWAP_CONFIG.router);
  console.log('Factory:', TOBISWAP_CONFIG.factory);

  const tests = [
    // Test 1: TOBI -> USDT (small amount)
    {
      name: 'Swap 1 TOBI to USDT',
      amountIn: ethers.parseEther('1'),
      path: [TOBI_ADDRESS, USDT_ADDRESS],
      slippage: 0.5 // 0.5%
    },

    // Test 2: USDT -> TOBI (small amount)
    {
      name: 'Swap 1 USDT to TOBI',
      amountIn: ethers.parseEther('1'),
      path: [USDT_ADDRESS, TOBI_ADDRESS],
      slippage: 0.5
    },

    // Test 3: TOBI -> USDT (larger amount)
    {
      name: 'Swap 10 TOBI to USDT',
      amountIn: ethers.parseEther('10'),
      path: [TOBI_ADDRESS, USDT_ADDRESS],
      slippage: 1.0 // 1%
    },

    // Test 4: Multi-hop swap (if applicable)
    // Uncomment if you have WBNB liquidity
    // {
    //   name: 'Swap TOBI to WBNB to USDT',
    //   amountIn: ethers.parseEther('1'),
    //   path: [TOBI_ADDRESS, WBNB_ADDRESS, USDT_ADDRESS],
    //   slippage: 1.0
    // }
  ];

  const results = [];

  for (const test of tests) {
    const expectedOut = await tester.getAmountOut(test.amountIn, test.path);

    if (expectedOut === null) {
      console.log(`\n⚠️  Skipping test: ${test.name} - Cannot get expected output`);
      results.push({
        test: test.name,
        success: false,
        error: 'Cannot get expected output'
      });
      continue;
    }

    const minOut = expectedOut * BigInt(Math.floor((100 - test.slippage) * 100)) / 10000n;

    const result = await tester.executeSwap(
      test.amountIn,
      minOut,
      test.path,
      test.name
    );

    results.push({
      test: test.name,
      ...result
    });

    // Wait a bit between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Test direct pair swap
  console.log('\n\n🔬 Testing Direct Pair Swap...');
  const directSwapResult = await tester.testDirectPairSwap(
    TOBISWAP_CONFIG.pairTobiUsdt, // Use TOBI-USDT pair with liquidity
    TOBI_ADDRESS,
    USDT_ADDRESS,
    ethers.parseEther('1')
  );

  results.push({
    test: 'Direct Pair Swap',
    ...directSwapResult
  });

  // Summary
  console.log('\n\n' + '='.repeat(60));
  console.log('📋 TEST SUMMARY');
  console.log('='.repeat(60));

  results.forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.test}`);
    console.log('   Status:', result.success ? '✓ PASSED' : '❌ FAILED');
    if (result.success && result.txHash) {
      console.log('   TX:', result.txHash);
    }
    if (!result.success && result.error) {
      console.log('   Error:', result.error);
    }
  });

  const passed = results.filter(r => r.success).length;
  const total = results.length;
  console.log(`\n🎯 Results: ${passed}/${total} tests passed`);
}

// Run tests
runTests().catch(console.error);
