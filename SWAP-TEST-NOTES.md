# 📝 Catatan Penting - Test Swap TobiSwap

## ⚠️ Status Router Contract

**PENTING:** Router contract (`0x7927caCAe93df1AD63AFB80826cAE8A05e4434c4`) memiliki issue:

- ❌ `getAmountsOut()` - Gagal dengan "missing revert data"
- ❌ `swapExactTokensForTokens()` - Gagal dengan "missing revert data"  
- ❌ `swapExactTokensForTokensSupportingFeeOnTransferTokens()` - Tidak berfungsi

### Kemungkinan Penyebab:
1. Router contract tidak kompatibel dengan pair yang ada
2. Bug dalam implementasi router
3. Router dikonfigurasi untuk factory/init code hash yang berbeda

## ✅ Solusi: Direct Pair Swap

**Direct pair swap berfungsi dengan sempurna!**

Gunakan method `pair.swap()` langsung tanpa melalui router:

```javascript
// 1. Transfer token ke pair
await tokenIn.transfer(pairAddress, amountIn);

// 2. Calculate output
const amountInWithFee = amountIn * 997n;
const amountOut = (amountInWithFee * reserveOut) / (reserveIn * 1000n + amountInWithFee);

// 3. Execute swap
const amount0Out = isToken0 ? 0n : amountOut;
const amount1Out = isToken0 ? amountOut : 0n;
await pair.swap(amount0Out, amount1Out, recipient, '0x');
```

## 📊 Test Files

### ✅ Working Tests (Menggunakan Direct Swap):

1. **test-direct-pair-swap.js** ✅
   - Test original yang sudah berhasil
   - Swap TOBI → USDT menggunakan pair.swap()
   
2. **test-swap-direct-only.js** ✅ **RECOMMENDED**
   - Test suite lengkap dengan direct swap
   - Multiple test scenarios
   - Detailed output dan summary

3. **check-pair-status.js** ✅
   - Diagnostic tool untuk cek pair status
   - Verifikasi liquidity dan reserves

### ⚠️ Partially Working Tests:

4. **test-swap-scenarios.js** ⚠️
   - Router swap gagal
   - Direct swap berhasil
   - Sudah ada fallback ke manual calculation

5. **test-swap-edge-cases.js** ⚠️
   - Beberapa test bergantung pada router
   - Perlu update untuk menggunakan direct swap

6. **test-swap-performance.js** ⚠️
   - Comparison router vs direct akan selalu gagal di router side
   - Direct swap performance test masih valid

7. **test-swap-integration.js** ⚠️
   - End-to-end test bergantung pada router
   - Perlu refactor untuk direct swap

## 🚀 Cara Menggunakan

### Quick Test (Recommended):
```bash
# Test direct swap (working method)
npm run test:swap

# atau
node test-swap-direct-only.js
```

### Original Test:
```bash
# Test yang sudah terbukti berhasil
npm run test:direct

# atau
node test-direct-pair-swap.js
```

### Check Pair Status:
```bash
npm run check:pair

# atau
node check-pair-status.js
```

## 📋 Pair Information

### TOBI-USDT Pair (✅ Has Liquidity):
- **Address:** `0xc4d8127056C3Fa48979e767Cd6cB7a1f9F8d65F7`
- **Token0:** TOBI (`0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7`)
- **Token1:** USDT (`0xa0E18b1372752C0b95F7d5999E44926eed0f192E`)
- **Reserve0:** ~50,005 TOBI
- **Reserve1:** ~19,998 USDT
- **Price:** 1 TOBI ≈ 0.4 USDT

### TOBI-WBNB Pair (❌ No Liquidity):
- **Address:** `0xc35fca7E228Cf2C109d84C7bc236F4E85bEB07B1`
- **Reserve0:** 0
- **Reserve1:** 0
- **Status:** Pair exists but no liquidity

## 🔧 Configuration

File konfigurasi sudah diupdate di `src/contracts/tobiswap.js`:

```javascript
export const TOBISWAP_CONFIG = {
  // ... other config
  pair: '0xc35fca7E228Cf2C109d84C7bc236F4E85bEB07B1', // TOBI-WBNB (no liquidity)
  pairTobiUsdt: '0xc4d8127056C3Fa48979e767Cd6cB7a1f9F8d65F7', // TOBI-USDT (has liquidity) ✅
  usdtAddress: '0xa0E18b1372752C0b95F7d5999E44926eed0f192E',
}
```

## 💡 Recommendations

### Untuk Development:
1. **Gunakan direct pair swap** untuk semua swap operations
2. Jangan bergantung pada router contract
3. Implement swap logic di frontend/backend sendiri

### Untuk Production:
1. **Fix router contract** atau deploy router baru yang kompatibel
2. Atau tetap gunakan direct swap dengan wrapper function
3. Add proper error handling untuk kedua method

### Untuk Testing:
1. Gunakan `test-swap-direct-only.js` sebagai reference
2. Pastikan wallet test memiliki balance TOBI dan USDT
3. Set PRIVATE_KEY di environment variable jika perlu

## 🐛 Known Issues

1. **Router getAmountsOut fails**
   - Workaround: Calculate manually dari pair reserves
   - Formula: `amountOut = (amountIn * 997 * reserveOut) / (reserveIn * 1000 + amountIn * 997)`

2. **Router swapExactTokensForTokens fails**
   - Workaround: Gunakan direct pair.swap()
   - Requires 2 transactions: transfer + swap

3. **Missing revert data**
   - Router tidak memberikan error message yang jelas
   - Sulit untuk debug tanpa access ke contract source

## 📚 Resources

- [Test Documentation](./TEST-SWAP-README.md)
- [Quick Guide](./QUICK-TEST-GUIDE.md)
- [Uniswap V2 Pair Docs](https://docs.uniswap.org/contracts/v2/reference/smart-contracts/pair)
- [PancakeSwap V2 Docs](https://docs.pancakeswap.finance/code/smart-contracts/pancakeswap-exchange/v2-contracts)

## ✅ Test Results Summary

Berdasarkan testing yang dilakukan:

| Method | Status | Notes |
|--------|--------|-------|
| Direct Pair Swap | ✅ Working | Recommended method |
| Router Swap | ❌ Failed | Router contract issue |
| Get Amounts Out | ❌ Failed | Can calculate manually |
| Pair Reserves | ✅ Working | - |
| Token Transfer | ✅ Working | - |
| Token Approval | ✅ Working | - |

---

**Last Updated:** November 19, 2025  
**Tested On:** EVOZ Testnet (Chain ID: 99199)
