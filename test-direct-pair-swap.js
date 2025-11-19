import { ethers } from 'ethers';

const RPC_URL = 'https://rpctest.evozscan.com';
const PRIVATE_KEY = 'a03098e4db6fc084e873d90da60861ab3cae347746ec78f7e9fec1222aab5e55';

const TOBI_ADDRESS = '0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7';
const USDT_ADDRESS = '0xa0E18b1372752C0b95F7d5999E44926eed0f192E';
const FACTORY_ADDRESS = '0x9374b22C07d81501D924EBbCFcAA7Cb1ededE891';
const PAIR_ADDRESS = '0xc4d8127056C3Fa48979e767Cd6cB7a1f9F8d65F7'; // TOBI-USDT pair (correct one with liquidity)

const ERC20_ABI = [
  'function approve(address spender, uint value) external returns (bool)',
  'function transfer(address to, uint value) external returns (bool)',
  'function balanceOf(address account) external view returns (uint256)',
];

const PAIR_ABI = [
  'function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)',
  'function token0() external view returns (address)',
  'function token1() external view returns (address)',
  'function swap(uint amount0Out, uint amount1Out, address to, bytes calldata data) external',
];

async function main() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  console.log('Wallet:', wallet.address);

  const tobi = new ethers.Contract(TOBI_ADDRESS, ERC20_ABI, wallet);
  const usdt = new ethers.Contract(USDT_ADDRESS, ERC20_ABI, wallet);
  const pair = new ethers.Contract(PAIR_ADDRESS, PAIR_ABI, wallet);

  // Check balances
  const tobiBalance = await tobi.balanceOf(wallet.address);
  const usdtBalance = await usdt.balanceOf(wallet.address);
  console.log('TOBI Balance:', ethers.formatEther(tobiBalance));
  console.log('USDT Balance:', ethers.formatEther(usdtBalance));

  // Get reserves
  const [reserve0, reserve1] = await pair.getReserves();
  const token0 = await pair.token0();
  const token1 = await pair.token1();

  console.log('\nPair Info:');
  console.log('Token0:', token0);
  console.log('Token1:', token1);
  console.log('Reserve0:', ethers.formatEther(reserve0));
  console.log('Reserve1:', ethers.formatEther(reserve1));

  // Determine which token is which
  const isTobiToken0 = token0.toLowerCase() === TOBI_ADDRESS.toLowerCase();
  const reserveIn = isTobiToken0 ? reserve0 : reserve1;
  const reserveOut = isTobiToken0 ? reserve1 : reserve0;

  console.log('\nSwap Direction: TOBI -> USDT');
  console.log('Reserve In (TOBI):', ethers.formatEther(reserveIn));
  console.log('Reserve Out (USDT):', ethers.formatEther(reserveOut));

  // Calculate output amount
  const amountIn = ethers.parseEther('1');
  const amountInWithFee = amountIn * 997n;
  const numerator = amountInWithFee * reserveOut;
  const denominator = reserveIn * 1000n + amountInWithFee;
  const amountOut = numerator / denominator;

  console.log('\nCalculated Output:', ethers.formatEther(amountOut), 'USDT');

  // Transfer TOBI to pair
  console.log('\nStep 1: Transferring TOBI to pair...');
  const transferTx = await tobi.transfer(PAIR_ADDRESS, amountIn);
  await transferTx.wait();
  console.log('Transfer confirmed:', transferTx.hash);

  // Call swap on pair
  console.log('\nStep 2: Calling swap on pair...');
  const amount0Out = isTobiToken0 ? 0n : amountOut;
  const amount1Out = isTobiToken0 ? amountOut : 0n;

  console.log('amount0Out:', amount0Out.toString());
  console.log('amount1Out:', amount1Out.toString());

  const swapTx = await pair.swap(amount0Out, amount1Out, wallet.address, '0x');
  console.log('Swap TX sent:', swapTx.hash);

  const receipt = await swapTx.wait();
  console.log('Swap confirmed! Status:', receipt.status);

  // Check new balances
  const newTobiBalance = await tobi.balanceOf(wallet.address);
  const newUsdtBalance = await usdt.balanceOf(wallet.address);
  console.log('\nNew TOBI Balance:', ethers.formatEther(newTobiBalance));
  console.log('New USDT Balance:', ethers.formatEther(newUsdtBalance));
  console.log('USDT Received:', ethers.formatEther(newUsdtBalance - usdtBalance));
}

main().catch(console.error);
