# Quick Optimization Test Guide

## 🧪 Test Scenarios

### Test 1: Pool Page Cache
**Goal:** Verify cache works and loads instantly

**Steps:**
1. Open browser (incognito mode recommended)
2. Go to `/pool` page
3. Wait for pools to load (3-5 seconds)
4. Note the console log: "Total pairs: X" and "Pools data cached"
5. Refresh the page (F5)
6. Should see console log: "Loading pools from cache"
7. Pools should appear **instantly** (< 0.5 seconds)
8. Wait 1+ minute
9. Refresh page again
10. Should see console log: "Cache expired, will fetch new data"
11. Pools load fresh from blockchain

**Expected Results:**
- ✅ First load: 3-5 seconds
- ✅ Cached load: < 0.5 seconds (instant!)
- ✅ After 1 min: Fresh fetch again
- ✅ Console logs show cache status

---

### Test 2: Pool Page Without Wallet
**Goal:** Verify pools load without wallet connection

**Steps:**
1. Open browser (incognito mode)
2. Go to `/pool` page **WITHOUT connecting wallet**
3. Pools should load and display
4. Stats should show (Total Liquidity, Volume, etc.)
5. Click on a pool card
6. Should see pool details

**Expected Results:**
- ✅ Pools visible without wallet
- ✅ Stats calculated correctly
- ✅ No "Connect Wallet" blocking message
- ✅ Can browse all pools freely

---

### Test 3: Pool Page Refresh Button
**Goal:** Verify manual refresh works

**Steps:**
1. Go to `/pool` page
2. Wait for pools to load
3. Click the "Refresh" button
4. Should see spinning icon
5. Button text changes to "Loading..."
6. Pools refresh with fresh data
7. Console log: "Pools data cached"

**Expected Results:**
- ✅ Refresh button visible
- ✅ Spinning animation during load
- ✅ Button disabled while loading
- ✅ Fresh data loaded
- ✅ New cache saved

---

### Test 4: Swap Page Without Wallet
**Goal:** Verify swap prices work without wallet

**Steps:**
1. Open browser (incognito mode)
2. Go to `/swap` page **WITHOUT connecting wallet**
3. Select "From" token (e.g., TOBI)
4. Select "To" token (e.g., USDT)
5. Enter amount (e.g., 100)
6. Should see:
   - Pair availability check
   - Price calculation
   - Expected output amount
   - Price impact percentage

**Expected Results:**
- ✅ Token selection works
- ✅ Pair availability checked
- ✅ Price calculated without wallet
- ✅ Price impact shown
- ✅ "Connect Wallet" button shown (not "Swap")

---

### Test 5: Swap Page Price Calculation
**Goal:** Verify price updates in real-time

**Steps:**
1. Go to `/swap` page
2. Select TOBI → USDT
3. Enter amount: 10
4. Note the output amount
5. Change amount to: 100
6. Output should update automatically
7. Change amount to: 1000
8. Price impact should increase

**Expected Results:**
- ✅ Price updates on amount change
- ✅ Debounce delay (~500ms)
- ✅ Price impact increases with larger amounts
- ✅ No wallet needed for calculation

---

### Test 6: Pool Details Without Wallet
**Goal:** Verify pool details load without wallet

**Steps:**
1. Open browser (incognito mode)
2. Go to `/pool` page
3. Click on any pool card
4. Should navigate to `/pool/:address`
5. Pool details should load:
   - Token pair names
   - Reserves
   - Total liquidity
   - Stats (Volume, Fees, APR)

**Expected Results:**
- ✅ Pool details visible
- ✅ Reserves shown correctly
- ✅ Stats calculated
- ✅ No wallet needed
- ✅ User position section empty (no wallet)

---

### Test 7: Pool Details With Wallet
**Goal:** Verify user position shows after wallet connect

**Steps:**
1. Go to `/pool` page
2. Connect wallet
3. Click on a pool where you have liquidity
4. Should see:
   - Pool details (same as without wallet)
   - **Your Liquidity Position** section
   - Your pool share percentage
   - LP tokens balance
   - Pooled token amounts
   - Add/Remove liquidity buttons

**Expected Results:**
- ✅ All pool details visible
- ✅ User position section populated
- ✅ Correct LP balance shown
- ✅ Action buttons enabled

---

### Test 8: Wallet Connect Flow
**Goal:** Verify smooth transition from no-wallet to connected

**Steps:**
1. Open `/pool` page without wallet
2. Pools should load immediately
3. Connect wallet
4. Should see console log: "Wallet connected, refreshing user pools..."
5. "Your Liquidity" tab should update
6. User positions should appear

**Expected Results:**
- ✅ Pools already loaded before wallet
- ✅ No re-fetch of all pools
- ✅ Only user positions fetched
- ✅ Smooth transition

---

### Test 9: Cache Persistence
**Goal:** Verify cache survives page navigation

**Steps:**
1. Go to `/pool` page
2. Wait for pools to load
3. Navigate to `/swap` page
4. Navigate back to `/pool` page
5. Should load from cache (instant)
6. Close browser tab
7. Open new tab
8. Go to `/pool` page
9. Should still load from cache (if < 1 min)

**Expected Results:**
- ✅ Cache persists across navigation
- ✅ Cache persists across tabs
- ✅ Cache persists after browser close
- ✅ Cache expires after 1 minute

---

### Test 10: Error Handling
**Goal:** Verify graceful error handling

**Steps:**
1. Open browser DevTools
2. Go to Application → Local Storage
3. Find `tobiswap_pools_cache`
4. Edit the value to invalid JSON: `{invalid}`
5. Refresh `/pool` page
6. Should see console error: "Error loading cache"
7. Should fallback to fresh fetch
8. Pools should still load correctly

**Expected Results:**
- ✅ Invalid cache handled gracefully
- ✅ Fallback to fresh fetch
- ✅ No app crash
- ✅ New valid cache saved

---

## 🎯 Quick Test Checklist

### Pool Page
- [ ] Loads without wallet
- [ ] Cache works (instant on refresh)
- [ ] Cache expires after 1 minute
- [ ] Refresh button works
- [ ] Stats calculated correctly
- [ ] User positions load after wallet connect

### Swap Page
- [ ] Token selection works without wallet
- [ ] Pair availability checked
- [ ] Price calculated without wallet
- [ ] Price impact shown
- [ ] Amount changes update price
- [ ] Connect wallet prompt for swap

### Pool Details
- [ ] Loads without wallet
- [ ] Shows pool info correctly
- [ ] User position shown if wallet connected
- [ ] Add/Remove buttons work

### General
- [ ] No console errors
- [ ] Smooth transitions
- [ ] Cache persists
- [ ] Error handling works

---

## 🐛 Common Issues & Solutions

### Issue 1: Pools not loading
**Symptoms:** Empty pool list, no loading state
**Solution:** 
- Check console for errors
- Verify RPC endpoint is accessible
- Clear cache and refresh

### Issue 2: Cache not working
**Symptoms:** Always fetches fresh data
**Solution:**
- Check localStorage is enabled
- Verify cache key: `tobiswap_pools_cache`
- Check cache duration setting

### Issue 3: Prices not calculating
**Symptoms:** Swap shows 0 output
**Solution:**
- Verify pair exists
- Check reserves are loaded
- Ensure public provider is working

### Issue 4: User position not showing
**Symptoms:** Empty position after wallet connect
**Solution:**
- Verify wallet is actually connected
- Check if user has LP tokens
- Refresh the page

---

## 📊 Performance Benchmarks

### Expected Load Times

**Pool Page:**
- First visit: 3-5 seconds
- Cached visit: < 0.5 seconds
- Force refresh: 3-5 seconds

**Swap Page:**
- Token selection: Instant
- Pair check: < 1 second
- Price calculation: < 0.5 seconds

**Pool Details:**
- Without wallet: 2-3 seconds
- With wallet: 2-4 seconds

### Cache Hit Rate
```
Session 1: Cache miss → 3s load
Session 2: Cache hit → 0.1s load ⚡
Session 3: Cache hit → 0.1s load ⚡
...
After 1 min: Cache miss → 3s load
```

---

## 🎉 Success Criteria

All tests pass if:
- ✅ Pools load without wallet
- ✅ Cache reduces load time by 50x
- ✅ Swap prices work without wallet
- ✅ Pool details accessible without wallet
- ✅ User positions load after wallet connect
- ✅ No console errors
- ✅ Smooth user experience

---

## 📝 Test Results Template

```
Date: ___________
Tester: ___________

Test 1: Pool Page Cache
- First load: ___ seconds
- Cached load: ___ seconds
- Status: PASS / FAIL

Test 2: Pool Page Without Wallet
- Pools visible: YES / NO
- Stats shown: YES / NO
- Status: PASS / FAIL

Test 3: Swap Page Without Wallet
- Prices calculated: YES / NO
- Price impact shown: YES / NO
- Status: PASS / FAIL

Test 4: Pool Details Without Wallet
- Details loaded: YES / NO
- Reserves shown: YES / NO
- Status: PASS / FAIL

Overall Status: PASS / FAIL
Notes: ___________
```
