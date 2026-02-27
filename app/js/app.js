/**
 * Elios Web App - No Dependencies
 */
console.log('app.js loaded - change 5')

import { S } from './lib/strings.js'
import { addRoute, setBeforeEach, initRouter, navigate, getCurrentPath } from './lib/router.js'
import { isAuthenticated, getFamilyKey, clearFamilyKey, tryRestoreSessionKey, subscribe, logout, setAuth } from './lib/store.js'
import { hasStoredKey } from './lib/crypto.js'
import { validateSession, validateWebToken } from './lib/api.js'
import { renderLogin } from './pages/login.js'
import { renderDashboard } from './pages/dashboard.js'
import { renderPINUnlock } from './pages/pin-unlock.js'
import { renderFamily } from './pages/family.js'
import { renderFinancas } from './pages/financas.js'
import { renderPartilha } from './pages/partilha.js'
import { renderAgenda } from './pages/agenda.js'
import { renderPremium } from './pages/premium.js'
import { renderDefinicoes } from './pages/definicoes.js'
import { renderMinutas } from './pages/minutas.js'
import { renderAcordo } from './pages/acordo.js'
import { updateMobileTabBar } from './components/navigation.js'

// Session timeout (15 minutes)
const TIMEOUT_MS = 15 * 60 * 1000
let timeoutId = null

function resetSessionTimeout() {
  if (timeoutId) clearTimeout(timeoutId)

  if (getFamilyKey()) {
    timeoutId = setTimeout(() => {
      console.log('Session timeout - clearing family key')
      clearFamilyKey()
      // Force PIN screen on next navigation
      if (getCurrentPath() !== '/login') {
        navigate(getCurrentPath())
      }
    }, TIMEOUT_MS)
  }
}

// Reset timeout on user activity
['mousedown', 'keydown', 'touchstart', 'scroll'].forEach(event => {
  window.addEventListener(event, resetSessionTimeout, { passive: true })
})

// Check if PIN unlock is needed
function needsPINUnlock() {
  // First try to restore from 24h session
  if (tryRestoreSessionKey()) {
    return false // Key restored, no PIN needed
  }

  return isAuthenticated() && !getFamilyKey() && hasStoredKey()
}

// Route guard
setBeforeEach((to, from) => {
  // If coming from mobile app, lock to premium page only
  if (sessionStorage.getItem('elios_from_app') && to !== '/premium' && to !== '/login') {
    navigate('/premium')
    return false
  }

  // If going to login and already authenticated with key, redirect to home
  if (to === '/login' && isAuthenticated() && getFamilyKey()) {
    navigate('/')
    return false
  }

  // If going to protected route without auth, redirect to login
  if (to !== '/login' && !isAuthenticated()) {
    navigate('/login')
    document.body.classList.remove('has-tab-bar')
    return false
  }

  // If authenticated but no family key in memory, show PIN unlock
  // (skip PIN for /premium when coming from mobile app)
  if (to !== '/login' && to !== '/premium' && needsPINUnlock()) {
    document.getElementById('app').innerHTML = ''
    renderPINUnlock()
    document.body.classList.remove('has-tab-bar')
    const tabBar = document.getElementById('mobile-tab-bar')
    if (tabBar) tabBar.style.display = 'none'
    return false
  }

  return true
})

// Setup routes
addRoute('/login', renderLogin)
addRoute('/', renderDashboard)

// Feature routes
addRoute('/familia', renderFamily)
addRoute('/agenda', renderAgenda)
addRoute('/financas', renderFinancas)
addRoute('/partilha', renderPartilha)
addRoute('/premium', renderPremium)
addRoute('/definicoes', renderDefinicoes)
addRoute('/minutas', renderMinutas)
addRoute('/acordo', renderAcordo)

// Catch-all
addRoute('*', () => {
  navigate('/')
  return ''
})

function renderComingSoon(title) {
  return `
    <div class="screen bg-mesh">
      <div class="screen-content text-center fade-in">
        <div class="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg class="w-8 h-8 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-3">${title}</h1>
        <p class="text-slate-500 dark:text-slate-400 mb-8">${S.app.comingSoon}</p>
        <button onclick="window.location.hash='/'" class="btn btn-secondary">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
          </svg>
          ${S.common.back}
        </button>
      </div>
    </div>
  `
}

// Subscribe to auth changes
subscribe((state) => {
  if (state.familyKey) {
    resetSessionTimeout()
  }
})

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  // Check for web token from mobile app redirect
  const urlParams = new URLSearchParams(window.location.search)
  const webToken = urlParams.get('wt')
  if (webToken) {
    console.log('Web token detected, validating...')
    // Clean URL immediately (remove ?wt= param)
    window.history.replaceState({}, '', window.location.pathname + window.location.hash)

    try {
      const result = await validateWebToken(webToken)
      if (result.success) {
        console.log('Web token validated, setting session')
        setAuth(result.user, result.token)
        sessionStorage.setItem('elios_from_app', 'true')
        window.location.hash = '/premium'
        initRouter()
        resetSessionTimeout()
        requestAnimationFrame(updateMobileTabBar)
        return // Skip normal init
      } else {
        console.log('Web token invalid:', result.error)
      }
    } catch (e) {
      console.log('Web token validation failed:', e)
    }
  }

  // Validate session with server before proceeding
  if (isAuthenticated()) {
    console.log('Validating session with server...')
    const isValid = await validateSession()
    if (!isValid) {
      console.log('Session invalid - logging out')
      logout()
    }
  }

  // Set initial route if none
  if (!window.location.hash) {
    window.location.hash = isAuthenticated() ? '/' : '/login'
  }

  initRouter()
  resetSessionTimeout()

  // Update mobile tab bar on route changes
  window.addEventListener('hashchange', () => requestAnimationFrame(updateMobileTabBar))
  requestAnimationFrame(updateMobileTabBar)
})
