import { ethers } from 'ethers';

const RPC_URL = 'https://rpctest.evozscan.com';
const TX_HASH = '0x7ded8f3ec02727213dc9f130c6212a1cbbe8a66a8f3b92d274f7edbca317a806';

async function checkTransaction() {
  const provider = new ethers.JsonRpcProvider(RPC_URL);

  console.log('Fetching transaction...');
  const tx = await provider.getTransaction(TX_HASH);
  console.log('Transaction:', tx);

  console.log('\nFetching receipt...');
  const receipt = await provider.getTransactionReceipt(TX_HASH);
  console.log('Receipt:', receipt);
  console.log('Status:', receipt.status);
  console.log('Gas Used:', receipt.gasUsed.toString());

  // Try to get revert reason
  try {
    console.log('\nTrying to replay transaction to get revert reason...');
    const result = await provider.call({
      to: tx.to,
      from: tx.from,
      data: tx.data,
      gasLimit: tx.gasLimit,
      gasPrice: tx.gasPrice,
      value: tx.value
    }, tx.blockNumber - 1);
    console.log('Call result:', result);
  } catch (error) {
    console.log('Revert reason:', error.message);
    console.log('Error data:', error.data);

    // Try to decode error
    if (error.data) {
      try {
        const reason = ethers.AbiCoder.defaultAbiCoder().decode(['string'], '0x' + error.data.slice(10));
        console.log('Decoded reason:', reason[0]);
      } catch (e) {
        console.log('Could not decode reason');
      }
    }
  }
}

checkTransaction().catch(console.error);
