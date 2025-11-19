import { ethers } from 'ethers';

const data = '0x5c11d7950000000000000000000000000000000000000000000000000de0b6b3a76400000000000000000000000000000000000000000000000000000541affe33b6bc0000000000000000000000000000000000000000000000000000000000000000a00000000000000000000000008bc625127a64e8f43cd09a0d14f996de42a1ee6600000000000000000000000000000000000000000000000000000000691cd3490000000000000000000000000000000000000000000000000000000000000002000000000000000000000000966af00247766408f9bfb1ce73eb9a5a6c2ed1e7000000000000000000000000a0e18b1372752c0b95f7d5999e44926eed0f192e';

const iface = new ethers.Interface([
  'function swapExactTokensForTokensSupportingFeeOnTransferTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external'
]);

const decoded = iface.parseTransaction({ data });
console.log('Function:', decoded.name);
console.log('\nParameters:');
console.log('amountIn:', decoded.args[0].toString(), '(', ethers.formatEther(decoded.args[0]), 'tokens )');
console.log('amountOutMin:', decoded.args[1].toString(), '(', ethers.formatEther(decoded.args[1]), 'tokens )');
console.log('path:', decoded.args[2]);
console.log('to:', decoded.args[3]);
console.log('deadline:', decoded.args[4].toString());
console.log('deadline date:', new Date(Number(decoded.args[4]) * 1000).toISOString());
console.log('current time:', new Date().toISOString());

const now = Math.floor(Date.now() / 1000);
const deadline = Number(decoded.args[4]);
console.log('\nDeadline check:');
console.log('Current timestamp:', now);
console.log('Deadline timestamp:', deadline);
console.log('Time remaining:', deadline - now, 'seconds');
console.log('Is deadline valid?', deadline > now);
