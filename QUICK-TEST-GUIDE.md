# 🚀 Quick Test Guide - TobiSwap

Panduan cepat untuk menjalankan test swap.

## ⚡ Quick Start

```bash
# Install dependencies (jika belum)
npm install

# Jalankan test tertentu
npm run test:swap          # Test skenario swap umum
npm run test:edge          # Test edge cases
npm run test:perf          # Test performance
npm run test:integration   # Test integration

# Jalankan semua test
npm run test:all
```

## 📁 File Test

| File | Deskripsi | Command |
|------|-----------|---------|
| `test-swap-scenarios.js` | Test swap umum (TOBI↔USDT) | `npm run test:swap` |
| `test-swap-edge-cases.js` | Test error handling | `npm run test:edge` |
| `test-swap-performance.js` | Test gas & performance | `npm run test:perf` |
| `test-swap-integration.js` | Test end-to-end flow | `npm run test:integration` |

## 🔧 Configuration

### Environment Variables (Optional)
```bash
export PRIVATE_KEY="your_private_key"
export RPC_URL="https://rpctest.evozscan.com"
```

### Smart Contract Addresses
Sudah dikonfigurasi di `src/contracts/tobiswap.js`:
- Router: `0x7927caCAe93df1AD63AFB80826cAE8A05e4434c4`
- Factory: `0x9374b22C07d81501D924EBbCFcAA7Cb1ededE891`
- TOBI: `0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7`
- USDT: `0xa0E18b1372752C0b95F7d5999E44926eed0f192E`

## 📊 Test Coverage

### ✅ Swap Scenarios
- [x] TOBI → USDT (1, 10 tokens)
- [x] USDT → TOBI
- [x] Direct pair swap
- [x] Slippage protection
- [x] Balance tracking

### ✅ Edge Cases
- [x] Insufficient balance
- [x] Insufficient allowance
- [x] High slippage
- [x] Expired deadline
- [x] Invalid path
- [x] Zero amount
- [x] Pair existence

### ✅ Performance
- [x] Gas comparison (Router vs Direct)
- [x] Batch swaps
- [x] Price impact analysis
- [x] Gas estimation

### ✅ Integration
- [x] Full swap flow
- [x] Multicall integration
- [x] Fee on transfer tokens
- [x] End-to-end user journey

## 🎯 Common Use Cases

### Test Single Swap
```bash
node test-swap-scenarios.js
```

### Test Error Handling
```bash
node test-swap-edge-cases.js
```

### Compare Gas Usage
```bash
node test-swap-performance.js
```

### Test Complete Flow
```bash
node test-swap-integration.js
```

## 🐛 Troubleshooting

### Error: "Insufficient balance"
Pastikan wallet memiliki TOBI dan USDT yang cukup.

### Error: "Insufficient allowance"
Test akan otomatis approve token, tapi bisa juga manual:
```javascript
// Approve TOBI
const token = new ethers.Contract(TOBI_ADDRESS, ERC20_ABI, wallet);
await token.approve(ROUTER_ADDRESS, ethers.MaxUint256);
```

### Error: "Pair does not exist"
Cek apakah pair sudah dibuat:
```bash
node -e "
import { ethers } from 'ethers';
import { TOBISWAP_CONFIG, FACTORY_ABI } from './src/contracts/tobiswap.js';
const provider = new ethers.JsonRpcProvider('https://rpctest.evozscan.com');
const factory = new ethers.Contract(TOBISWAP_CONFIG.factory, FACTORY_ABI, provider);
const pair = await factory.getPair('TOBI_ADDRESS', 'USDT_ADDRESS');
console.log('Pair:', pair);
"
```

### Error: "Transaction reverted"
Gunakan decode script:
```bash
node decode-failed-tx.js <tx_hash>
```

## 📝 Test Output Example

```
==========================================================
TEST: Swap 1 TOBI to USDT
==========================================================

📊 Initial Balances:
TOBI Balance: 100.0
USDT Balance: 50.0

✓ Token already approved

💰 Expected Output: 0.995

🔄 Executing swap...
Transaction hash: 0x123abc...
✓ Swap confirmed! Gas used: 150000

📊 Final Balances:
TOBI Balance: 99.0
USDT Balance: 50.995

📈 Results:
Amount In: 1.0
Amount Out: 0.995
Slippage: 0.0000 %
```

## 🔗 Resources

- [Full Documentation](./TEST-SWAP-README.md)
- [EVOZ Testnet Explorer](https://testnet.evozscan.com)
- [Ethers.js Docs](https://docs.ethers.org)

## ⚠️ Important Notes

1. **Private Key**: Jangan commit private key ke git
2. **Gas Fees**: Pastikan wallet punya native token untuk gas
3. **Test Network**: Semua test menggunakan EVOZ testnet
4. **Rate Limiting**: Tunggu beberapa detik antar test

## 💡 Tips

- Jalankan test satu per satu untuk debugging
- Gunakan `console.log` untuk debug lebih detail
- Check transaction di explorer jika gagal
- Backup private key test wallet

---

**Need help?** Lihat [TEST-SWAP-README.md](./TEST-SWAP-README.md) untuk dokumentasi lengkap.
