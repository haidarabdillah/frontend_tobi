# No-Wallet Access Fix

## Problem
User masih harus connect wallet untuk melihat data di Swap dan Pool pages, padahal seharusnya bisa browse tanpa wallet. Wallet hanya diperlukan untuk transactions (swap, add/remove liquidity).

## Root Cause
**PoolDetails.vue** memiliki redirect ke home page jika wallet tidak connected:

```javascript
onMounted(async () => {
  if (!walletStore.isConnected) {
    router.push('/')  // ❌ This blocks access!
    return
  }
  await loadPoolDetails()
})
```

## Solution

### Fixed: PoolDetails.vue
**File:** `src/views/PoolDetails.vue`

**Before:**
```javascript
onMounted(async () => {
  if (!walletStore.isConnected) {
    router.push('/')