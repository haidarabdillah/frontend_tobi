# Vue.js + Reown AppKit + Ethers.js - Evoz Testnet

Project Vue.js untuk koneksi wallet menggunakan Reown AppKit dengan Ethers.js ke Evoz Testnet.

## Setup

1. **Dapatkan Project ID dari Reown:**
   - Kunjungi https://cloud.reown.com
   - Buat project baru
   - Copy Project ID

2. **Update Project ID:**
   - Buka `src/components/WalletConnect.vue`
   - Ganti `137c39dd-0af0-4e66-b654-54180f28ae91` dengan Project ID Anda

3. **Install Dependencies:**
   ```bash
   npm install
   ```

4. **Jalankan Development Server:**
   ```bash
   npm run dev
   ```

5. **Buka Browser:**
   - Akses http://localhost:3000

## Teknologi

- **Vue 3** - Framework frontend
- **Reown AppKit** - Modal UI untuk WalletConnect dengan QR code
- **Ethers.js** - Library untuk interaksi dengan blockchain
- **Vite** - Build tool

## Fitur

- ✅ Connect dengan Browser Wallet (MetaMask, Trust Wallet extension)
- ✅ Connect via Reown WalletConnect (QR Code untuk mobile wallet)
- ✅ Modal UI yang lengkap dari Reown AppKit (tanpa email/social login)
- ✅ Support berbagai wallet (Trust Wallet, MetaMask Mobile, Rainbow, dll)
- ✅ Tampilkan address wallet
- ✅ Tampilkan balance EVOZT
- ✅ Support Evoz Testnet
- ✅ Auto switch network ke Evoz Testnet
- ✅ Auto add network jika belum ada
- ✅ Disconnect wallet
- ✅ Auto-reconnect dari session sebelumnya

## Evoz Testnet Info

- **Network Name:** Evoz Testnet
- **RPC URL:** https://rpctest.evozscan.com
- **Chain ID:** 99199
- **Symbol:** EVOZT
- **Block Explorer:** http://testnet.evozscan.com

## Build untuk Production

```bash
npm run build
```

File hasil build akan ada di folder `dist/`.
