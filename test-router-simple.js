import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, ROUTER_ABI } from './src/contracts/tobiswap.js';

const RPC_URL = 'https://rpctest.evozscan.com';
const TOBI = '0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7';
const USDT = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';

async function testRouter() {
  console.log('🔍 Testing Router Functions\n');

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const router = new ethers.Contract(TOBISWAP_CONFIG.router, ROUTER_ABI, provider);

  console.log('Router:', TOBISWAP_CONFIG.router);
  console.log('TOBI:', TOBI);
  console.log('USDT:', USDT);

  // Test getAmountsOut
  console.log('\n📊 Testing getAmountsOut...');
  const amountIn = ethers.parseEther('1');
  const path = [TOBI, USDT];

  try {
    console.log('Amount In:', ethers.formatEther(amountIn));
    console.log('Path:', path);

    const amounts = await router.getAmountsOut(amountIn, path);
    console.log('\n✓ Success!');
    console.log('Amounts:', amounts.map(a => ethers.formatEther(a)));
    console.log('Output:', ethers.formatEther(amounts[1]));
  } catch (error) {
    console.log('\n❌ Failed:', error.message);

    // Try to get more details
    if (error.data) {
      console.log('Error data:', error.data);
    }

    // Try with static call
    console.log('\n🔄 Trying with staticCall...');
    try {
      const result = await router.getAmountsOut.staticCall(amountIn, path);
      console.log('Static call result:', result);
    } catch (err) {
      console.log('Static call also failed:', err.message);
    }
  }

  // Test reverse path
  console.log('\n\n📊 Testing reverse path (USDT → TOBI)...');
  const reversePath = [USDT, TOBI];

  try {
    const amounts = await router.getAmountsOut(amountIn, reversePath);
    console.log('✓ Success!');
    console.log('Output:', ethers.formatEther(amounts[1]));
  } catch (error) {
    console.log('❌ Failed:', error.message);
  }
}

testRouter().catch(console.error);
