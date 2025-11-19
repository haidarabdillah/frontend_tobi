import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { walletStore, initializeAppKit } from './stores/walletStore'

// Initialize AppKit
initializeAppKit()

const app = createApp(App)

// Provide wallet store globally
app.provide('walletStore', walletStore)

app.use(router)
app.mount('#app')
