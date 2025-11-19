# Swap Components

Komponen-komponen modular untuk halaman Swap yang lebih mudah di-maintain.

## Struktur Komponen

```
src/components/swap/
├── SwapNavbar.vue          # Navbar dengan logo, navigation, dan user info
├── TokenInput.vue          # Input untuk memilih token dan memasukkan amount
├── TokenSelectModal.vue    # Modal untuk memilih token dari list
├── ApprovalModal.vue       # Modal untuk approve token
├── PriceInfo.vue           # Menampilkan info price, slippage, dan fee
├── WarningBox.vue          # Komponen warning/alert box
└── README.md               # Dokumentasi ini
```

## 1. SwapNavbar.vue

Navbar dengan glass morphism effect.

### Props
Tidak ada props (menggunakan inject walletStore)

### Features
- Logo DEX dengan icon Bitcoin
- Navigation links (Home, Swap, Liquidity, Rewards, Governance)
- Dark mode & notification buttons
- User avatar dan address (responsive)

---

## 2. TokenInput.vue

Komponen input untuk token selection dan amount.

### Props
```javascript
{
  label: String,           // "From" atau "To"
  token: Object,           // Token object yang dipilih
  amount: String,          // Amount value
  balance: String,         // Token balance
  readonly: Boolean,       // Readonly untuk To token
  iconGradient: String,    // CSS class untuk gradient icon
  iconName: String,        // Material icon name
  iconStyle: String        // Font variation settings
}
```

### Events
```javascript
@selectToken    // Emit saat button token diklik
@update:amount  // Emit saat amount berubah (v-model)
```

### Usage
```vue
<TokenInput 
  label="From" 
  :token="fromToken" 
  :amount="fromAmount"
  @update:amount="fromAmount = $event"
  :balance="fromTokenBalance"
  @selectToken="showFromTokenSelect = true"
  icon-gradient="icon-gradient-eth"
  icon-name="currency_bitcoin"
/>
```

---

## 3. TokenSelectModal.vue

Modal untuk memilih token dari list.

### Props
```javascript
{
  show: Boolean,      // Show/hide modal
  tokens: Array       // Array of token objects
}
```

### Events
```javascript
@close          // Emit saat modal ditutup
@select(token)  // Emit saat token dipilih
```

### Usage
```vue
<TokenSelectModal 
  :show="showFromTokenSelect" 
  :tokens="availableTokens"
  @close="closeModal"
  @select="selectToken"
/>
```

---

## 4. ApprovalModal.vue

Modal untuk approve token sebelum swap.

### Props
```javascript
{
  show: Boolean,              // Show/hide modal
  tokenSymbol: String,        // Symbol token yang akan di-approve
  fromAmount: String,         // Amount yang akan di-approve
  selectedAmount: String,     // Amount yang dipilih (exact/max)
  isApproving: Boolean        // Loading state
}
```

### Events
```javascript
@close                      // Emit saat modal ditutup
@selectAmount(type)         // Emit saat pilihan amount berubah
@approve                    // Emit saat button approve diklik
```

### Usage
```vue
<ApprovalModal 
  :show="showApprovalModal"
  :token-symbol="fromToken?.symbol"
  :from-amount="fromAmount"
  :selected-amount="approvalAmount"
  :is-approving="isApproving"
  @close="showApprovalModal = false"
  @selectAmount="setApprovalAmount"
  @approve="approveToken"
/>
```

---

## 5. PriceInfo.vue

Menampilkan informasi price, slippage, dan fee dalam grid 3 kolom.

### Props
```javascript
{
  show: Boolean,          // Show/hide component
  fromSymbol: String,     // Symbol token from
  toSymbol: String,       // Symbol token to
  price: String,          // Price rate
  slippage: Number        // Slippage tolerance
}
```

### Usage
```vue
<PriceInfo 
  :show="fromToken && toToken && pairExists && fromAmount"
  :from-symbol="fromToken?.symbol"
  :to-symbol="toToken?.symbol"
  :price="midPrice.toFixed(6)"
  :slippage="slippageTolerance"
/>
```

---

## 6. WarningBox.vue

Komponen untuk menampilkan warning/alert.

### Props
```javascript
{
  show: Boolean,      // Show/hide component
  title: String,      // Warning title
  message: String     // Warning message
}
```

### Usage
```vue
<WarningBox 
  :show="fromToken && toToken && !pairExists"
  title="No Liquidity Pool Available"
  message="This token pair does not have a liquidity pool yet."
/>
```

---

## Keuntungan Modular Structure

1. **Maintainability**: Setiap komponen fokus pada satu tanggung jawab
2. **Reusability**: Komponen bisa digunakan di halaman lain
3. **Testability**: Lebih mudah untuk unit testing
4. **Readability**: Code lebih mudah dibaca dan dipahami
5. **Scalability**: Mudah menambah fitur baru tanpa mengubah komponen lain

## Style Guide

- Semua komponen menggunakan `scoped` style
- Menggunakan Material Symbols Outlined untuk icons
- Color scheme: Dark theme dengan glass morphism
- Font: Inter (400-900)
- Responsive design dengan breakpoint di 640px dan 768px
