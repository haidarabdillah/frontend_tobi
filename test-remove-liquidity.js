import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI, PAIR_ABI, ERC20_APPROVE_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

const TOBI_ADDRESS = TOBISWAP_CONFIG.tokenAddress;
const USDT_ADDRESS = TOBISWAP_CONFIG.usdtAddress;
const PAIR_ADDRESS = TOBISWAP_CONFIG.pairTobiUsdt;

class RemoveLiquidityTester {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, this.wallet);
  }

  async testRemoveLiquidity(removePercent = 10) {
    console.log('🧪 Testing Remove Liquidity');
    console.log('='.repeat(70));
    console.log('Wallet:', this.wallet.address);
    console.log('Pair:', PAIR_ADDRESS);
    console.log('Remove Percent:', removePercent + '%');
    console.log('='.repeat(70));

    try {
      // Step 1: Get pair contract
      const pairContract = new ethers.Contract(PAIR_ADDRESS, PAIR_ABI, this.wallet);

      // Step 2: Get LP balance
      console.log('\n📊 Step 1: Check LP Balance');
      const lpBalance = await pairContract.balanceOf(this.wallet.address);
      const totalSupply = await pairContract.totalSupply();
      const sharePercent = (Number(lpBalance) / Number(totalSupply) * 100).toFixed(4);

      console.log('LP Balance:', ethers.formatEther(lpBalance));
      console.log('Total Supply:', ethers.formatEther(totalSupply));
      console.log('Your Share:', sharePercent + '%');

      if (lpBalance === 0n) {
        console.log('\n❌ No LP tokens to remove!');
        return { success: false, error: 'No LP tokens' };
      }

      // Calculate LP to remove
      const lpToRemove = (lpBalance * BigInt(removePercent)) / 100n;
      console.log('LP to Remove:', ethers.formatEther(lpToRemove));

      if (lpToRemove === 0n) {
        console.log('\n❌ Amount too small to remove!');
        return { success: false, error: 'Amount too small' };
      }

      // Step 3: Get reserves and calculate expected amounts
      console.log('\n📊 Step 2: Calculate Expected Amounts');
      const [reserve0, reserve1] = await pairContract.getReserves();
      const token0 = await pairContract.token0();
      const token1 = await pairContract.token1();

      console.log('Token0:', token0);
      console.log('Token1:', token1);
      console.log('Reserve0:', ethers.formatEther(reserve0));
      console.log('Reserve1:', ethers.formatEther(reserve1));

      // Calculate expected amounts
      const expectedAmount0 = (lpToRemove * reserve0) / totalSupply;
      const expectedAmount1 = (lpToRemove * reserve1) / totalSupply;

      console.log('Expected Token0:', ethers.formatEther(expectedAmount0));
      console.log('Expected Token1:', ethers.formatEther(expectedAmount1));

      // Set minimum amounts (0.5% slippage)
      const amountAMin = (expectedAmount0 * 995n) / 1000n;
      const amountBMin = (expectedAmount1 * 995n) / 1000n;

      console.log('Min Token0 (0.5% slippage):', ethers.formatEther(amountAMin));
      console.log('Min Token1 (0.5% slippage):', ethers.formatEther(amountBMin));

      // Step 4: Check and approve LP tokens
      console.log('\n🔐 Step 3: Check Approval');
      const allowance = await pairContract.allowance(this.wallet.address, TOBISWAP_CONFIG.router);
      console.log('Current Allowance:', ethers.formatEther(allowance));

      if (allowance < lpToRemove) {
        console.log('Approving LP tokens...');
        const approveTx = await pairContract.approve(TOBISWAP_CONFIG.router, lpToRemove);
        console.log('Approval TX:', approveTx.hash);
        await approveTx.wait();
        console.log('✓ LP tokens approved');
      } else {
        console.log('✓ Already approved');
      }

      // Step 5: Get initial token balances
      console.log('\n💰 Step 4: Check Initial Balances');
      const token0Contract = new ethers.Contract(token0, ERC20_APPROVE_ABI, this.provider);
      const token1Contract = new ethers.Contract(token1, ERC20_APPROVE_ABI, this.provider);

      const initialBalance0 = await token0Contract.balanceOf(this.wallet.address);
      const initialBalance1 = await token1Contract.balanceOf(this.wallet.address);

      console.log('Initial Token0 Balance:', ethers.formatEther(initialBalance0));
      console.log('Initial Token1 Balance:', ethers.formatEther(initialBalance1));

      // Step 6: Remove liquidity
      console.log('\n🔄 Step 5: Remove Liquidity');
      const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes

      console.log('Calling removeLiquidity...');
      console.log('Parameters:', {
        tokenA: token0,
        tokenB: token1,
        liquidity: lpToRemove.toString(),
        amountAMin: amountAMin.toString(),
        amountBMin: amountBMin.toString(),
        to: this.wallet.address,
        deadline
      });

      const tx = await this.router.removeLiquidity(
        token0,
        token1,
        lpToRemove,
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

      // Step 7: Check final balances
      console.log('\n📊 Step 6: Check Final Balances');
      const finalBalance0 = await token0Contract.balanceOf(this.wallet.address);
      const finalBalance1 = await token1Contract.balanceOf(this.wallet.address);
      const finalLpBalance = await pairContract.balanceOf(this.wallet.address);

      console.log('Final Token0 Balance:', ethers.formatEther(finalBalance0));
      console.log('Final Token1 Balance:', ethers.formatEther(finalBalance1));
      console.log('Final LP Balance:', ethers.formatEther(finalLpBalance));

      // Calculate actual received
      const actualReceived0 = finalBalance0 - initialBalance0;
      const actualReceived1 = finalBalance1 - initialBalance1;
      const lpBurned = lpBalance - finalLpBalance;

      console.log('\n📈 Results:');
      console.log('LP Burned:', ethers.formatEther(lpBurned));
      console.log('Token0 Received:', ethers.formatEther(actualReceived0));
      console.log('Token1 Received:', ethers.formatEther(actualReceived1));
      console.log('Expected Token0:', ethers.formatEther(expectedAmount0));
      console.log('Expected Token1:', ethers.formatEther(expectedAmount1));
      console.log('Difference Token0:', ethers.formatEther(actualReceived0 - expectedAmount0));
      console.log('Difference Token1:', ethers.formatEther(actualReceived1 - expectedAmount1));

      console.log('\n✅ REMOVE LIQUIDITY SUCCESSFUL!');

      return {
        success: true,
        txHash: tx.hash,
        lpBurned,
        token0Received: actualReceived0,
        token1Received: actualReceived1,
        gasUsed: receipt.gasUsed
      };

    } catch (error) {
      console.log('\n❌ REMOVE LIQUIDITY FAILED!');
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

async function runTest() {
  console.log('🚀 TobiSwap Remove Liquidity Test');
  console.log('='.repeat(70));
  console.log('Network: EVOZ Testnet');
  console.log('RPC:', RPC_URL);
  console.log('Router:', TOBISWAP_CONFIG.router);
  console.log('='.repeat(70));

  const tester = new RemoveLiquidityTester();

  // Test removing 10% of liquidity
  const result = await tester.testRemoveLiquidity(10);

  console.log('\n' + '='.repeat(70));
  console.log('📋 TEST SUMMARY');
  console.log('='.repeat(70));
  console.log('Status:', result.success ? '✅ PASSED' : '❌ FAILED');

  if (result.success) {
    console.log('TX Hash:', result.txHash);
    console.log('LP Burned:', ethers.formatEther(result.lpBurned));
    console.log('Token0 Received:', ethers.formatEther(result.token0Received));
    console.log('Token1 Received:', ethers.formatEther(result.token1Received));
    console.log('Gas Used:', result.gasUsed.toString());
  } else {
    console.log('Error:', result.error);
  }

  console.log('='.repeat(70));
}

runTest().catch(console.error);
