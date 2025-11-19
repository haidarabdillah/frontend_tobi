# Test Suite untuk Swap TobiSwap

Dokumentasi lengkap untuk testing fungsi swap pada TobiSwap DEX yang menggunakan smart contract dari `/home/ahsan_dev/kerja/evoz/be_dex/contracts`.

## 📋 Daftar File Test

### 1. `test-swap-scenarios.js`
Test untuk skenario swap yang umum digunakan.

**Fitur:**
- ✅ Swap TOBI → USDT (berbagai jumlah)
- ✅ Swap USDT → TOBI (berbagai jumlah)
- ✅ Multi-hop swap (jika tersedia)
- ✅ Direct pair swap (low-level)
- ✅ Slippage protection
- ✅ Balance tracking
- ✅ Gas usage monitoring

**Cara Menjalankan:**
```bash
node test-swap-scenarios.js
```

### 2. `test-swap-edge-cases.js`
Test untuk edge cases dan error handling.

**Fitur:**
- ✅ Insufficient balance
- ✅ Insufficient output amount (high slippage)
- ✅ Expired deadline
- ✅ Invalid path (no liquidity)
- ✅ Zero amount swap
- ✅ Insufficient allowance
- ✅ Pair existence check
- ✅ Get amounts out calculation
- ✅ Minimum swap amount

**Cara Menjalankan:**
```bash
node test-swap-edge-cases.js
```

### 3. `test-swap-performance.js`
Test untuk performance dan gas optimization.

**Fitur:**
- ✅ Compare router vs direct pair swap
- ✅ Batch swaps performance
- ✅ Price impact analysis
- ✅ Gas estimation
- ✅ Execution time tracking

**Cara Menjalankan:**
```bash
node test-swap-performance.js
```

## 🔧 Konfigurasi

### Environment Variables
Buat file `.env` (opsional):
```env
PRIVATE_KEY=your_private_key_here
RPC_URL=https://rpctest.evozscan.com
```

### Smart Contract Addresses
Konfigurasi ada di `src/contracts/tobiswap.js`:
- **Factory:** `0x9374b22C07d81501D924EBbCFcAA7Cb1ededE891`
- **Router:** `0x7927caCAe93df1AD63AFB80826cAE8A05e4434c4`
- **TOBI Token:** `0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7`
- **WBNB:** `0xEc651F44a6E1A889B0A3924B7C525c56cFb8bA43`
- **USDT:** `0xa0E18b1372752C0b95F7d5999E44926eed0f192E`
- **Pair (TOBI-USDT):** `0xc35fca7E228Cf2C109d84C7bc236F4E85bEB07B1`

## 📊 Test Coverage

### Swap Methods
- [x] `swapExactTokensForTokens` - Router swap
- [x] `swap` - Direct pair swap
- [x] `getAmountsOut` - Price calculation
- [x] Token approval flow

### Error Scenarios
- [x] Insufficient balance
- [x] Insufficient allowance
- [x] Slippage too high
- [x] Expired deadline
- [x] Invalid path
- [x] Zero amount
- [x] No liquidity

### Performance Metrics
- [x] Gas usage comparison
- [x] Execution time
- [x] Price impact
- [x] Batch operations

## 🚀 Quick Start

1. **Install Dependencies:**
```bash
npm install
# atau
yarn install
```

2. **Run All Tests:**
```bash
# Test skenario umum
node test-swap-scenarios.js

# Test edge cases
node test-swap-edge-cases.js

# Test performance
node test-swap-performance.js
```

3. **Run Specific Test:**
Anda bisa memodifikasi file test untuk menjalankan test tertentu dengan meng-comment test yang tidak diperlukan.

## 📖 Contoh Output

### Successful Swap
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
Transaction hash: 0x123...
✓ Swap confirmed! Gas used: 150000

📊 Final Balances:
TOBI Balance: 99.0
USDT Balance: 50.995

📈 Results:
Amount In: 1.0
Amount Out: 0.995
Slippage: 0.0000 %
```

### Failed Swap (Expected)
```
==========================================================
TEST: Insufficient Balance
==========================================================

Current balance: 100.0
Trying to swap: 1000100.0

✓ Test PASSED: Transaction reverted as expected
Error: insufficient balance
```

## 🔍 Debugging

### Enable Verbose Logging
Tambahkan di awal file test:
```javascript
const DEBUG = true;

if (DEBUG) {
  console.log('Debug info:', ...);
}
```

### Check Transaction Details
```javascript
const receipt = await tx.wait();
console.log('Receipt:', JSON.stringify(receipt, null, 2));
```

### Decode Revert Reason
Gunakan file `decode-failed-tx.js` yang sudah ada:
```bash
node decode-failed-tx.js <tx_hash>
```

## ⚠️ Important Notes

1. **Private Key Security:**
   - Jangan commit private key ke repository
   - Gunakan environment variables
   - Gunakan test wallet dengan balance terbatas

2. **Gas Fees:**
   - Pastikan wallet memiliki native token untuk gas
   - Test akan menggunakan gas untuk setiap transaksi

3. **Token Balance:**
   - Pastikan wallet memiliki cukup TOBI dan USDT
   - Beberapa test memerlukan balance minimal

4. **Network:**
   - Test menggunakan EVOZ testnet
   - RPC: `https://rpctest.evozscan.com`
   - Chain ID: `99199`

## 🛠️ Troubleshooting

### Error: "Insufficient allowance"
```bash
# Reset dan approve ulang
node -e "
import { ethers } from 'ethers';
// ... approve token
"
```

### Error: "Pair does not exist"
Cek apakah pair sudah dibuat di factory:
```javascript
const pairAddress = await factory.getPair(tokenA, tokenB);
console.log('Pair:', pairAddress);
```

### Error: "Insufficient liquidity"
Pastikan pair memiliki liquidity yang cukup:
```javascript
const [reserve0, reserve1] = await pair.getReserves();
console.log('Reserves:', reserve0, reserve1);
```

## 📚 Resources

- [TobiSwap Documentation](https://docs.tobiswap.com)
- [PancakeSwap V2 Docs](https://docs.pancakeswap.finance)
- [Ethers.js Documentation](https://docs.ethers.org)
- [EVOZ Testnet Explorer](https://testnet.evozscan.com)

## 🤝 Contributing

Untuk menambahkan test baru:

1. Buat test function di class yang sesuai
2. Tambahkan ke test runner
3. Update dokumentasi ini
4. Test secara menyeluruh

## 📝 License

MIT License - Lihat file LICENSE untuk detail.
