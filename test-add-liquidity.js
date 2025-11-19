import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI, PAIR_ABI, ERC20_APPROVE_ABI, FACTORY_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const USDT_ADDRESS = TOBISWAP_CONFIG.usdtAddress;

class AddLiquidityTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, this.wallet);
    this.factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, this.provider);
  }

  async testAddLiquidity(amountA, amountB) {
    console.log('🧪 Testing Add Liquidity');
    console.log('='.repeat(70));
    console.log('Wallet:', this.wallet.address);
    console.log('Token A (TOBI):', TOBI_ADDRESS);
    console.log('Token B (USDT):', USDT_ADDRESS);
    console.log('Amount A:', amountA);
    console.log('Amount B:', amountB);
    console.log('='.repeat(70));

    try {
      // Step 1: Check if pair exists
      console.log('\n📊 Step 1: Check Pair Existence');
      const pairAddress = await this.factory.getPair(TOBI_ADDRESS, USDT_ADDRESS);
      console.log('Pair Address:', pairAddress);

      const pairExists = pairAddress !== '0x0000000000000000000000000000000000000000';
      console.log('Pair Exists:', pairExists);

      let isFirstLiquidity = false;
      let poolRatio = 0;

      if (pairExists) {
        // Get current reserves
        const pairContract = new ethers.Contract(pairAddress, PAIR_ABI, this.provider);
        const [reserve0, reserve1] = await pairContract.getReserves();
        const token0 = await pairContract.token0();

        const isTobiToken0 = token0.toLowerCase() === TOBI_ADDRESS.toLowerCase();
        const reserveTobi = isTobiToken0 ? reserve0 : reserve1;
        const reserveUsdt = isTobiToken0 ? reserve1 : reserve0;

        console.log('Reserve TOBI:', ethers.formatEther(reserveTobi));
        console.log('Reserve USDT:', ethers.formatEther(reserveUsdt));

        if (reserveTobi === 0n || reserveUsdt === 0n) {
          isFirstLiquidity = true;
          console.log('Status: First Liquidity (empty pool)');
        } else {
          poolRatio = Number(reserveUsdt) / Number(reserveTobi);
          console.log('Pool Ratio: 1 TOBI =', poolRatio.toFixed(6), 'USDT');
        }
      } else {
        isFirstLiquidity = true;
        console.log('Status: First Liquidity (new pool)');
      }

      // Step 2: Parse amounts
      console.log('\n📊 Step 2: Parse Amounts');
      const amountADesired = ethers.parseEther(amountA.toString());
      const amountBDesired = ethers.parseEther(amountB.toString());

      console.log('Amount A Desired:', ethers.formatEther(amountADesired), 'TOBI');
      console.log('Amount B Desired:', ethers.formatEther(amountBDesired), 'USDT');

      // Set minimum amounts (0.5% slippage)
      const amountAMin = (amountADesired * 995n) / 1000n;
      const amountBMin = (amountBDesired * 995n) / 1000n;

      console.log('Amount A Min (0.5% slippage):', ethers.formatEther(amountAMin));
      console.log('Amount B Min (0.5% slippage):', ethers.formatEther(amountBMin));

      // Step 3: Check token balances
      console.log('\n💰 Step 3: Check Token Balances');
      const tokenAContract = new ethers.Contract(TOBI_ADDRESS, ERC20_APPROVE_ABI, this.wallet);
      const tokenBContract = new ethers.Contract(USDT_ADDRESS, ERC20_APPROVE_ABI, this.wallet);

      const balanceA = await tokenAContract.balanceOf(this.wallet.address);
      const balanceB = await tokenBContract.balanceOf(this.wallet.address);

      console.log('Balance TOBI:', ethers.formatEther(balanceA));
      console.log('Balance USDT:', ethers.formatEther(balanceB));

      if (balanceA < amountADesired) {
        console.log('\n❌ Insufficient TOBI balance!');
        return { success: false, error: 'Insufficient TOBI balance' };
      }

      if (balanceB < amountBDesired) {
        console.log('\n❌ Insufficient USDT balance!');
        return { success: false, error: 'Insufficient USDT balance' };
      }

      // Step 4: Check and approve Token A
      console.log('\n🔐 Step 4: Approve Token A (TOBI)');
      const allowanceA = await tokenAContract.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
      console.log('Current Allowance:', ethers.formatEther(allowanceA));

      if (allowanceA < amountADesired) {
        console.log('Approving TOBI...');
        const approveTxA = await tokenAContract.approve(TOBISWAP_CONFIG.router, amountADesired);
        console.log('Approval TX:', approveTxA.hash);
        await approveTxA.wait();
        console.log('✓ TOBI approved');
      } else {
        console.log('✓ Already approved');
      }

      // Step 5: Check and approve Token B
      console.log('\n🔐 Step 5: Approve Token B (USDT)');
      const allowanceB = await tokenBContract.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
      console.log('Current Allowance:', ethers.formatEther(allowanceB));

      if (allowanceB < amountBDesired) {
        console.log('Approving USDT...');
        const approveTxB = await tokenBContract.approve(TOBISWAP_CONFIG.router, amountBDesired);
        console.log('Approval TX:', approveTxB.hash);
        await approveTxB.wait();
        console.log('✓ USDT approved');
      } else {
        console.log('✓ Already approved');
      }

      // Step 6: Add liquidity
      console.log('\n🔄 Step 6: Add Liquidity');
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes

      console.log('Calling addLiquidity...');
      console.log('Parameters:', {
        tokenA: TOBI_ADDRESS,
        tokenB: USDT_ADDRESS,
        amountADesired: amountADesired.toString(),
        amountBDesired: amountBDesired.toString(),
        amountAMin: amountAMin.toString(),
        amountBMin: amountBMin.toString(),
        to: this.wallet.address,
        deadline
      });

      const tx = await this.router.addLiquidity(
        TOBI_ADDRESS,
        USDT_ADDRESS,
        amountADesired,
        amountBDesired,
        amountAMin,
        amountBMin,
        this.wallet.address,
        deadline
      );

      console.log('TX Hash:', tx.hash);
      console.log('Waiting for confirmation...');

      const receipt = await tx.wait();
      console.log('✓ Transaction confirmed!');
      console.log('Gas Used:', receipt.gasUsed.toString());
      console.log('Block:', receipt.blockNumber);

      // Step 7: Check LP tokens received
      console.log('\n📊 Step 7: Check LP Tokens');
      const finalPairAddress = await this.factory.getPair(TOBI_ADDRESS, USDT_ADDRESS);
      const pairContract = new ethers.Contract(finalPairAddress, PAIR_ABI, this.provider);
      const lpBalance = await pairContract.balanceOf(this.wallet.address);

      console.log('Pair Address:', finalPairAddress);
      console.log('LP Balance:', ethers.formatEther(lpBalance));

      // Check final token balances
      const finalBalanceA = await tokenAContract.balanceOf(this.wallet.address);
      const finalBalanceB = await tokenBContract.balanceOf(this.wallet.address);

      console.log('Final TOBI Balance:', ethers.formatEther(finalBalanceA));
      console.log('Final USDT Balance:', ethers.formatEther(finalBalanceB));

      const usedA = balanceA - finalBalanceA;
      const usedB = balanceB - finalBalanceB;

      console.log('\n📈 Results:');
      console.log('TOBI Used:', ethers.formatEther(usedA));
      console.log('USDT Used:', ethers.formatEther(usedB));
      console.log('LP Tokens Received:', ethers.formatEther(lpBalance));

      if (isFirstLiquidity) {
        console.log('Initial Price Set: 1 TOBI =', (Number(usedB) / Number(usedA)).toFixed(6), 'USDT');
      }

      console.log('\n✅ ADD LIQUIDITY SUCCESSFUL!');

      return {
        success: true,
        txHash: tx.hash,
        lpTokens: lpBalance,
        tobiUsed: usedA,
        usdtUsed: usedB,
        gasUsed: receipt.gasUsed
      };

    } catch (error) {
      console.log('\n❌ ADD LIQUIDITY FAILED!');
      console.log('Error:', error.message);

      if (error.data) {
        console.log('Error data:', error.data);
      }

      // Try to decode error
      if (error.message.includes('INSUFFICIENT_A_AMOUNT')) {
        console.log('\n💡 Hint: Token A amount is less than minimum required');
      } else if (error.message.includes('INSUFFICIENT_B_AMOUNT')) {
        console.log('\n💡 Hint: Token B amount is less than minimum required');
      } else if (error.message.includes('EXPIRED')) {
        console.log('\n💡 Hint: Transaction deadline expired');
      }

      return {
        success: false,
        error: error.message
      };
    }
  }
}

async function runTest() {
  console.log('🚀 TobiSwap Add Liquidity Test');
  console.log('='.repeat(70));
  console.log('Network: EVOZ Testnet');
  console.log('RPC:', RPC_URL);
  console.log('Router:', TOBISWAP_CONFIG.router);
  console.log('='.repeat(70));

  const tester = new AddLiquidityTester();

  // Test adding liquidity: 10 TOBI + 4 USDT (ratio ~0.4)
  const result = await tester.testAddLiquidity(10, 4);

  console.log('\n' + '='.repeat(70));
  console.log('📋 TEST SUMMARY');
  console.log('='.repeat(70));
  console.log('Status:', result.success ? '✅ PASSED' : '❌ FAILED');

  if (result.success) {
    console.log('TX Hash:', result.txHash);
    console.log('TOBI Used:', ethers.formatEther(result.tobiUsed));
    console.log('USDT Used:', ethers.formatEther(result.usdtUsed));
    console.log('LP Tokens:', ethers.formatEther(result.lpTokens));
    console.log('Gas Used:', result.gasUsed.toString());
  } else {
    console.log('Error:', result.error);
  }

  console.log('='.repeat(70));
}

runTest().catch(console.error);
