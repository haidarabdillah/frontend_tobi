# Routing Guide - HTML5 History Mode

## Overview
Aplikasi sekarang menggunakan HTML5 History Mode untuk routing yang lebih clean tanpa hash (#).

## URL Structure

### Before (Hash Mode)
```
http://localhost:3000/#/swap
http://localhost:3000/#/pool
http://localhost:3000/swap#/pool  ❌ (incorrect)
```

### After (History Mode)
```
http://localhost:3000/swap        ✅
http://localhost:3000/pool        ✅
http://localhost:3000/pool/0x123  ✅
```

## Changes Made

### 1. Router Configuration

**File:** `src/router/index.js`

```javascript
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(), // ✅ HTML5 History Mode
  routes
})
```

**Why:**
- Clean URLs without hash
- Better SEO
- More professional appearance
- Works like traditional websites

### 2. Navbar Links

**File:** `src/components/swap/SwapNavbar.vue`

**Before:**
```vue
<a href="#/swap">Swap</a>
<a href="#/pool">Liquidity</a>
```

**After:**
```vue
<router-link to="/swap">Swap</router-link>
<router-link to="/pool">Liquidity</router-link>
```

**Benefits:**
- No hash in URL
- Automatic active class
- Proper navigation
- Browser back/forward works correctly

### 3. Vite Configuration

**File:** `vite.config.js`

```javascript
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    historyApiFallback: true  // ✅ Enable HTML5 history mode
  }
})
```

**Why:**
- Handles client-side routing
- Redirects all requests to index.html
- Allows direct URL access
- Refresh page works correctly

## Routes

### Available Routes

```javascript
/                    → Redirect to /swap
/swap                → Swap page
/pool                → Pool page (Liquidity)
/pool/:address       → Pool details
/pool/add/:address   → Add liquidity
/pool/remove/:address → Remove liquidity
```

### Navigation Examples

**Using router-link:**
```vue
<router-link to="/swap">Go to Swap</router-link>
<router-link to="/pool">Go to Pool</router-link>
<router-link :to="`/pool/${address}`">View Pool</router-link>
```

**Using router.push:**
```javascript
router.push('/swap')
router.push('/pool')
router.push(`/pool/${address}`)
```

**Using router.replace:**
```javascript
router.replace('/swap')  // No history entry
```

## Active Route Detection

### In Components

```javascript
import { useRoute } from 'vue-router'

const route = useRoute()

function isActive(path) {
  return route.path === path
}
```

### In Template

```vue
<router-link 
  to="/swap" 
  class="nav-link" 
  :class="{ active: isActive('/swap') }"
>
  Swap
</router-link>
```

**Or use built-in active class:**
```vue
<router-link 
  to="/swap" 
  class="nav-link"
  active-class="active"
>
  Swap
</router-link>
```

## Development Server

### Start Server
```bash
npm run dev
# or
yarn dev
```

### Access URLs
```
http://localhost:3000/         → Redirects to /swap
http://localhost:3000/swap     → Swap page
http://localhost:3000/pool     → Pool page
```

### Direct URL Access
With `historyApiFallback: true`, you can:
- Type URL directly in browser
- Refresh page without 404
- Share direct links
- Use browser back/forward

## Production Build

### Build Configuration

For production, you need to configure your web server to handle HTML5 history mode.

### Nginx Example

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

### Apache Example

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### Vercel/Netlify

Create `vercel.json` or `netlify.toml`:

**vercel.json:**
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**netlify.toml:**
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Common Issues & Solutions

### Issue 1: 404 on Page Refresh

**Problem:**
```
http://localhost:3000/pool → 404 on refresh
```

**Solution:**
Ensure `historyApiFallback: true` in vite.config.js

### Issue 2: Links Not Working

**Problem:**
```vue
<a href="/swap">Swap</a>  ❌ Full page reload
```

**Solution:**
```vue
<router-link to="/swap">Swap</router-link>  ✅ SPA navigation
```

### Issue 3: Active Class Not Working

**Problem:**
Active state not updating

**Solution:**
Use `useRoute()` and watch for changes:
```javascript
const route = useRoute()
const isActive = computed(() => route.path === '/swap')
```

## Best Practices

### 1. Use router-link for Internal Navigation
```vue
<!-- ✅ Good -->
<router-link to="/swap">Swap</router-link>

<!-- ❌ Bad -->
<a href="/swap">Swap</a>
```

### 2. Use Programmatic Navigation
```javascript
// ✅ Good
router.push('/pool')

// ❌ Bad
window.location.href = '/pool'
```

### 3. Handle External Links
```vue
<!-- External links can use regular <a> -->
<a href="https://example.com" target="_blank">External</a>
```

### 4. Named Routes
```javascript
// Define named routes
{
  path: '/pool/:address',
  name: 'PoolDetails',
  component: PoolDetails
}

// Use named routes
router.push({ name: 'PoolDetails', params: { address: '0x123' } })
```

## Testing

### Manual Testing Checklist

- [ ] Navigate to http://localhost:3000/
- [ ] Should redirect to /swap
- [ ] Click "Liquidity" in navbar
- [ ] URL should be /pool (no hash)
- [ ] Refresh page
- [ ] Should stay on /pool
- [ ] Use browser back button
- [ ] Should go back to /swap
- [ ] Type /pool directly in address bar
- [ ] Should load pool page

### Automated Testing

```javascript
import { mount } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes
})

test('navigation works', async () => {
  await router.push('/swap')
  expect(router.currentRoute.value.path).toBe('/swap')
  
  await router.push('/pool')
  expect(router.currentRoute.value.path).toBe('/pool')
})
```

## Migration from Hash Mode

If you're migrating from hash mode:

### Update All Links
```bash
# Find all hash links
grep -r "href=\"#/" src/

# Replace with router-link
# Before: <a href="#/swap">
# After:  <router-link to="/swap">
```

### Update Bookmarks
Users with bookmarked hash URLs will need to update:
```
Old: http://localhost:3000/#/swap
New: http://localhost:3000/swap
```

### Update External Links
If other sites link to your app, notify them:
```
Old: https://yourdex.com/#/pool
New: https://yourdex.com/pool
```

## Conclusion

HTML5 History Mode provides:
- ✅ Clean URLs
- ✅ Better UX
- ✅ SEO friendly
- ✅ Professional appearance
- ✅ Standard web behavior

Your app now uses proper URLs without hash fragments!
