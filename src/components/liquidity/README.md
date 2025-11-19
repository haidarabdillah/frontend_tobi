# Liquidity Pool Components

Komponen-komponen untuk halaman Liquidity Pool dengan tema yang sama dengan Swap.

## Struktur Komponen

```
src/components/liquidity/
├── LiquidityCard.vue       # Card untuk menampilkan pool liquidity
├── StatsCard.vue           # Card untuk menampilkan statistik
└── README.md               # Dokumentasi ini
```

## 1. LiquidityCard.vue

Card untuk menampilkan informasi liquidity pool dengan token pair.

### Props
```javascript
{
  pool: {
    type: Object,
    required: true,
    // Structure:
    // {
    //   pairAddress: String,
    //   token0Symbol: String,
    //   token1Symbol: String,
    //   token0Logo: String (optional),
    //   token1Logo: String (optional),
    //   userLiquidityUSD: String,
    //   poolShare: String,
    //   token0Amount: String,
    //   token1Amount: String
    // }
  }
}
```

### Events
```javascript
@manage(pool)   // Emit saat button manage diklik
@add(pool)      // Emit saat button "Add Liquidity" diklik
@remove(pool)   // Emit saat button "Remove" diklik
```

### Features
- Token pair icons dengan overlap effect
- Fee badge (0.3%)
- Info grid: Your Liquidity, Pool Share, Token amounts
- Action buttons: Add Liquidity & Remove
- Manage button dengan settings icon
- Hover effect dengan glow
- Responsive design

### Usage
```vue
<LiquidityCard 
  :pool="poolData"
  @manage="managePool"
  @add="addLiquidity"
  @remove="removeLiquidity"
/>
```

---

## 2. StatsCard.vue

Card untuk menampilkan statistik dengan icon dan nilai.

### Props
```javascript
{
  icon: {
    type: String,
    required: true
    // Material Symbols icon name
  },
  iconClass: {
    type: String,
    default: 'icon-blue'
    // Options: 'icon-blue', 'icon-green', 'icon-purple', 'icon-orange'
  },
  label: {
    type: String,
    required: true
  },
  value: {
    type: String,
    required: true
  },
  change: {
    type: Number,
    default: null
    // Percentage change (positive or negative)
  }
}
```

### Features
- Gradient icon background (4 color options)
- Large value display
- Optional change indicator with trending icon
- Hover effect dengan glow
- Responsive design

### Usage
```vue
<StatsCard 
  icon="account_balance_wallet"
  icon-class="icon-blue"
  label="Total Liquidity"
  value="$1.25M"
  :change="5.2"
/>
```

### Icon Classes
- `icon-blue`: Blue gradient (default)
- `icon-green`: Green gradient
- `icon-purple`: Purple gradient
- `icon-orange`: Orange gradient

---

## Pool.vue Page

Halaman utama untuk Liquidity Pool dengan fitur:

### Features
1. **Page Header**
   - Title & subtitle
   - Add Liquidity button

2. **Stats Grid**
   - Total Liquidity
   - 24h Volume
   - Total Fees Earned
   - Active Pools

3. **Tabs**
   - Your Liquidity: Pool yang user sudah provide liquidity
   - All Pools: Semua pool yang tersedia

4. **Empty State**
   - Ditampilkan jika user belum punya liquidity
   - Call-to-action button

5. **Pools Grid**
   - Grid responsive untuk LiquidityCard
   - Auto-fit layout

### Navigation
- Terintegrasi dengan SwapNavbar
- Active state untuk route `/pool`
- Links ke:
  - `/pool/:address` - Pool details
  - `/pool/add/:address` - Add liquidity
  - `/pool/remove/:address` - Remove liquidity

---

## Design System

### Colors
- Primary: `#4A78FF` / `#1A4BFF`
- Success: `#10b981` / `#059669`
- Purple: `#8b5cf6` / `#7c3aed`
- Warning: `#f59e0b` / `#d97706`
- Text: `#F6FAFF` / `#E6EEF9`
- Background: `#071426` → `#0A1F3C` → `#000814`

### Glass Morphism
```css
background-color: rgba(14, 30, 59, 0.35);
backdrop-filter: blur(22px);
border: 1px solid rgba(255, 255, 255, 0.06);
box-shadow: 0 0 28px rgba(26, 75, 255, 0.22);
```

### Hover Effects
```css
box-shadow: 0 0 32px rgba(26, 75, 255, 0.3);
```

### Responsive Breakpoints
- Mobile: `< 640px`
- Tablet: `< 768px`
- Desktop: `>= 768px`

---

## Integration dengan Blockchain

Untuk mengintegrasikan dengan smart contract:

1. **Load User Pools**
```javascript
async function loadUserPools() {
  // Get user's LP tokens
  // Query pair contracts
  // Calculate USD values
  // Update userPools.value
}
```

2. **Load All Pools**
```javascript
async function loadAllPools() {
  // Get all pairs from factory
  // Get reserves for each pair
  // Calculate TVL
  // Update allPools.value
}
```

3. **Load Stats**
```javascript
async function loadStats() {
  // Calculate total liquidity
  // Get 24h volume
  // Calculate fees earned
  // Count active pools
}
```

---

## Future Enhancements

1. **Search & Filter**
   - Search by token name/symbol
   - Filter by TVL, APR, etc.
   - Sort options

2. **Pool Analytics**
   - APR/APY calculator
   - Historical charts
   - Impermanent loss calculator

3. **Advanced Features**
   - Concentrated liquidity
   - Range orders
   - Auto-compound

4. **Notifications**
   - Price alerts
   - Position updates
   - Fee earnings
