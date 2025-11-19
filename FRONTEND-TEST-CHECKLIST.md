# Frontend Testing Checklist

## 🧪 Pre-Testing Setup

### 1. Verify Configuration
- [ ] Router address: `0x7acE08E3148d63f81899054DA4CdeFc0E217403C`
- [ ] Factory address: `0x9374b22C07d81501D924EBbCFcAA7Cb1ededE891`
- [ ] TOBI address: `0x966aF00247766408F9BFb1cE73eB9a5a6C2ed1E7`
- [ ] USDT address: `0xa0E18b1372752C0b95F7d5999E44926eed0f192E`
- [ ] Chain ID: 99199
- [ ] RPC: https://rpctest.evozscan.com

### 2. Start Development Server
```bash
yarn dev
# atau
npm run dev
```

## 📋 Test Cases

### A. Wallet Connection
- [ ] Open app di browser
- [ ] Click "Connect Wallet"
- [ ] MetaMask popup muncul
- [ ] Approve connection
- [ ] Redirect ke Dashboard
- [ ] Wallet address ditampilkan
- [ ] Balance ETH ditampilkan

### B. Dashboard Page
- [ ] Wallet info terlihat
- [ ] "Go to Swap" button berfungsi
- [ ] "Go to Pool" button berfungsi
- [ ] "Disconnect" button berfungsi

### C. Swap Page - Basic Flow

#### 1. Token Selection
- [ ] Default tokens: TOBI → USDT
- [ ] Token logos ditampilkan
- [ ] Balance ditampilkan untuk kedua token
- [ ] Click "Select Token" untuk FROM token
- [ ] Modal token list muncul
- [ ] Pilih token lain
- [ ] Token berubah
- [ ] Ulangi untuk TO token

#### 2. Switch Tokens
- [ ] Click tombol swap arrow (⇅)
- [ ] FROM dan TO token bertukar
- [ ] Amount juga bertukar

#### 3. Amount Input
- [ ] Ketik amount di FROM field (misal: 1)
- [ ] TO amount otomatis terkalkulasi
- [ ] Pool price ditampilkan
- [ ] Execution rate ditampilkan
- [ ] Price impact ditampilkan
- [ ] Minimum received ditampilkan

#### 4. MAX Button
- [ ] Click "MAX" button
- [ ] FROM amount = balance
- [ ] TO amount terkalkulasi

#### 5. Slippage Settings
- [ ] Click settings icon (⚙️)
- [ ] Slippage options muncul
- [ ] Test preset: 0.1%, 0.5%, 1%, 5%
- [ ] Test custom slippage
- [ ] Warning muncul jika > 5%
- [ ] Warning muncul jika < 0.5%

### D. Swap Page - Approval Flow

#### 1. Check Approval Status
- [ ] Input amount (misal: 1 TOBI)
- [ ] Jika belum approve, button = "Approve TOBI"
- [ ] Approval info box muncul (🔒)

#### 2. Approve Token
- [ ] Click "Approve" button
- [ ] Approval modal muncul
- [ ] Test "Exact Amount" option
- [ ] Test "Maximum Amount" option
- [ ] Test "Custom Amount" option
- [ ] Click "Approve"
- [ ] MetaMask popup muncul
- [ ] Confirm transaction
- [ ] Wait for confirmation
- [ ] Success alert muncul
- [ ] Button berubah jadi "Swap"

### E. Swap Page - Execute Swap

#### 1. Execute Swap
- [ ] Pastikan sudah approve
- [ ] Input amount (misal: 1 TOBI)
- [ ] Verify TO amount
- [ ] Verify minimum received
- [ ] Verify price impact < 15%
- [ ] Click "Swap" button
- [ ] MetaMask popup muncul
- [ ] Review transaction details
- [ ] Confirm transaction
- [ ] Wait for confirmation
- [ ] Success alert muncul dengan TX hash
- [ ] Page reload otomatis
- [ ] Balance updated

#### 2. Verify Transaction
- [ ] Copy TX hash dari alert
- [ ] Open https://testnet.evozscan.com
- [ ] Paste TX hash
- [ ] Verify transaction success
- [ ] Check FROM token balance decreased
- [ ] Check TO token balance increased

### F. Swap Page - Error Cases

#### 1. Insufficient Balance
- [ ] Input amount > balance
- [ ] Button = "Insufficient Balance"
- [ ] Button disabled

#### 2. No Pair Available
- [ ] Select token pair tanpa liquidity
- [ ] Warning box muncul
- [ ] Button = "Pair Not Available"
- [ ] Button disabled

#### 3. High Price Impact
- [ ] Input amount sangat besar
- [ ] Price impact > 15%
- [ ] Button = "Price Impact Too High"
- [ ] Button disabled

#### 4. Transaction Rejected
- [ ] Start swap
- [ ] Reject di MetaMask
- [ ] No error alert (expected)
- [ ] Can try again

### G. Pool Page - View Liquidity

#### 1. Load User Pools
- [ ] Navigate to Pool page
- [ ] Loading spinner muncul
- [ ] User pools ditampilkan (jika ada)
- [ ] Token pair icons ditampilkan
- [ ] LP balance ditampilkan
- [ ] Share percentage ditampilkan

#### 2. Empty State
- [ ] Jika no liquidity
- [ ] Empty state muncul (💧)
- [ ] "Add Liquidity" button muncul

### H. Pool Page - Add Liquidity

#### 1. Open Add Liquidity Modal
- [ ] Click "+ Add Liquidity"
- [ ] Modal muncul
- [ ] Token A select button
- [ ] Token B select button

#### 2. Select Tokens
- [ ] Click "Select" untuk Token A
- [ ] Token list muncul
- [ ] Pilih token (misal: TOBI)
- [ ] Token A updated
- [ ] Ulangi untuk Token B (misal: USDT)

#### 3. Input Amounts (Existing Pool)
- [ ] Input amount untuk Token A
- [ ] Token B amount auto-calculated
- [ ] Pool rate ditampilkan
- [ ] Your rate ditampilkan

#### 4. Input Amounts (New Pool)
- [ ] Select token pair tanpa pool
- [ ] "First Liquidity Provider" warning muncul
- [ ] Input amount untuk Token A
- [ ] Input amount untuk Token B
- [ ] Initial rate ditampilkan

#### 5. Execute Add Liquidity
- [ ] Click "Add Liquidity"
- [ ] Approve Token A (jika perlu)
- [ ] Approve Token B (jika perlu)
- [ ] MetaMask popup untuk add liquidity
- [ ] Confirm transaction
- [ ] Wait for confirmation
- [ ] Success alert muncul
- [ ] Modal closes
- [ ] Pool list updated

### I. Pool Page - View Details
- [ ] Click "Details" pada pool item
- [ ] Navigate ke PoolDetails page
- [ ] Pool info ditampilkan

### J. Pool Page - Remove Liquidity
- [ ] Click "Remove" pada pool item
- [ ] Alert muncul (placeholder)

## 🎯 Success Criteria

### Must Pass
- ✅ Wallet connection works
- ✅ Token selection works
- ✅ Price calculation accurate
- ✅ Approval flow works
- ✅ Swap execution successful
- ✅ Transaction confirmed on-chain
- ✅ Balance updated correctly

### Should Pass
- ✅ Slippage settings work
- ✅ Error handling proper
- ✅ UI responsive
- ✅ Loading states shown
- ✅ Success/error alerts clear

### Nice to Have
- ✅ Token logos load
- ✅ Smooth animations
- ✅ Mobile responsive
- ✅ Fast price updates

## 📊 Test Results Template

```
Date: ___________
Tester: ___________
Browser: ___________
Wallet: ___________

Test Results:
- Wallet Connection: [ ] PASS [ ] FAIL
- Token Selection: [ ] PASS [ ] FAIL
- Price Calculation: [ ] PASS [ ] FAIL
- Approval Flow: [ ] PASS [ ] FAIL
- Swap Execution: [ ] PASS [ ] FAIL
- Add Liquidity: [ ] PASS [ ] FAIL

Notes:
_________________________________
_________________________________
_________________________________
```

## 🐛 Bug Report Template

```
Title: ___________
Severity: [ ] Critical [ ] High [ ] Medium [ ] Low

Steps to Reproduce:
1. ___________
2. ___________
3. ___________

Expected Result:
___________

Actual Result:
___________

Console Errors:
___________

Transaction Hash (if any):
___________

Screenshots:
___________
```

## 📞 Need Help?

1. Check browser console (F12)
2. Check transaction on explorer
3. Verify router address in config
4. Test backend with `node test-router-simple.js`
5. Check network connection
6. Verify MetaMask network settings
