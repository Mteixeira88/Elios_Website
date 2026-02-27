/**
 * PIN Unlock Screen - Family PIN
 * Verifies PIN against server for rate limiting, then decrypts locally
 */
console.log('pin-unlock.js loaded - change 2')

import { setFamilyKey, logout } from '../lib/store.js'
import { retrieveFamilyKey, clearStoredKey, deriveFamilyKey } from '../lib/crypto.js'
import { verifyPin } from '../lib/api.js'
import { navigate } from '../lib/router.js'
import { Button, EliosLogo } from '../components/ui.js'
import { S } from '../lib/strings.js'

let attempts = 0
let errorMessage = ''
let isVerifying = false

function render() {
  const content = `
    <div class="screen bg-mesh">
      <div class="screen-content text-center fade-in">
        <!-- Logo -->
        <div class="mb-8">
          <div class="flex items-center justify-center gap-3 mb-2">
            ${EliosLogo({ size: 48 })}
            <span class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white uppercase">ELIOS</span>
          </div>
        </div>

        <!-- Lock Icon -->
        <div class="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg class="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">${S.pinUnlock.title}</h1>
        <p class="text-slate-500 dark:text-slate-400 mt-3 mb-8">${S.pinUnlock.subtitle}</p>

        <!-- Info for new family members -->
        <div class="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800/30 text-left max-w-sm mx-auto">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <div>
              <p class="text-sm font-medium text-blue-800 dark:text-blue-200">${S.pinUnlock.joinedFamily}</p>
              <p class="text-xs text-blue-600 dark:text-blue-400 mt-0.5">${S.pinUnlock.joinedFamilyDesc}</p>
            </div>
          </div>
        </div>

        <div class="pin-container" id="pin-container">
          ${[0,1,2,3,4,5].map(i => `<input type="password" inputmode="numeric" maxlength="1" class="pin-input ${errorMessage ? 'error' : ''}" data-index="${i}">`).join('')}
        </div>

        <div id="pin-feedback" class="mt-6 min-h-[24px]">
          ${errorMessage ? `<p class="text-red-500 dark:text-red-400 text-sm">${errorMessage}</p>` : ''}
        </div>

        <div class="mt-8">
          ${Button({ text: S.pinUnlock.useOtherAccount, variant: 'ghost', onclick: 'window.forgotPIN()' })}
        </div>

        <div class="mt-8 p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl">
          <div class="flex items-start gap-3">
            <svg class="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
            <div>
              <p class="text-sm font-medium text-slate-700 dark:text-slate-200">${S.pinUnlock.whyPin}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${S.pinUnlock.whyPinDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `

  document.getElementById('app').innerHTML = content
  attachEventListeners()
}

function attachEventListeners() {
  const container = document.getElementById('pin-container')
  if (!container) return

  const inputs = container.querySelectorAll('input')
  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => handleInput(e, index, inputs))
    input.addEventListener('keydown', (e) => handleKeydown(e, index, inputs))
  })
  inputs[0]?.focus()

  window.forgotPIN = () => {
    clearStoredKey()
    logout()
    navigate('/login')
  }
}

function handleInput(e, index, inputs) {
  const value = e.target.value.replace(/\D/g, '').slice(-1)
  e.target.value = value

  if (value && index < 5) {
    inputs[index + 1]?.focus()
  }

  const pin = Array.from(inputs).map(i => i.value).join('')
  if (pin.length === 6) {
    verifyPIN(pin)
  }
}

function handleKeydown(e, index, inputs) {
  if (e.key === 'Backspace' && !e.target.value && index > 0) {
    inputs[index - 1]?.focus()
  }
}

async function verifyPIN(pin) {
  isVerifying = true
  errorMessage = ''

  // Update UI without re-rendering: keep PIN filled, show loading
  const container = document.getElementById('pin-container')
  const inputs = container?.querySelectorAll('input')
  const feedbackEl = document.getElementById('pin-feedback')

  if (inputs) {
    inputs.forEach(i => { i.disabled = true; i.classList.add('verifying') })
  }
  if (feedbackEl) {
    feedbackEl.innerHTML = `
      <p class="text-slate-500 dark:text-slate-400 text-sm flex items-center justify-center gap-2">
        <span class="spinner"></span> ${S.common.verifying}
      </p>
    `
  }

  try {
    // First verify against server (for rate limiting)
    const serverResult = await verifyPin(pin)

    if (!serverResult.success) {
      if (serverResult.locked) {
        errorMessage = serverResult.error || S.pinUnlock.accountLocked
      } else {
        errorMessage = serverResult.error || S.pinUnlock.pinIncorrect
        attempts++
        if (attempts >= 3) {
          errorMessage = S.pinUnlock.tooManyAttempts
          isVerifying = false
          render()
          setTimeout(() => {
            clearStoredKey()
            logout()
            navigate('/login')
          }, 2000)
          return
        }
      }
      isVerifying = false
      // Shake inputs, clear, and let user retry
      if (inputs) {
        inputs.forEach(i => { i.classList.add('error'); i.classList.remove('verifying') })
      }
      setTimeout(() => {
        isVerifying = false
        render()
      }, 500)
      return
    }

    // Server accepted - show success state
    if (inputs) {
      inputs.forEach(i => { i.classList.remove('verifying'); i.classList.add('success') })
    }
    if (feedbackEl) {
      feedbackEl.innerHTML = `
        <p class="text-green-500 dark:text-green-400 text-sm flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
          </svg>
          ${S.pinUnlock.unlocked}
        </p>
      `
    }

    // Now decrypt locally
    const key = await retrieveFamilyKey(pin)

    if (key) {
      setFamilyKey(key)
      window.dispatchEvent(new Event('hashchange'))
    } else {
      errorMessage = S.pinUnlock.syncError
      isVerifying = false
      render()
      setTimeout(() => {
        clearStoredKey()
        logout()
        navigate('/login')
      }, 2000)
    }
  } catch (e) {
    errorMessage = S.pinUnlock.verifyError
    isVerifying = false
    render()
  }
}

export function renderPINUnlock() {
  attempts = 0
  errorMessage = ''
  isVerifying = false
  render()
  return ''
}
