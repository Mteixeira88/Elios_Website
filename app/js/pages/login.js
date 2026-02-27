/**
 * Login Page - Simplified with Family PIN
 * Flow: Email → OTP → Family Choice (create/join) → PIN (create or enter) → Done
 */
console.log('login.js loaded - change 3')

import { requestOTP, verifyOTP, hasPin, setPin, verifyPin, ligarParceiro } from '../lib/api.js'
import { setAuth, setFamilyKey, setToken } from '../lib/store.js'
import { storeFamilyKey, deriveFamilyKey } from '../lib/crypto.js'
import { navigate } from '../lib/router.js'
import { Button, Input, Card, Alert, EliosLogo } from '../components/ui.js'
import { S } from '../lib/strings.js'

let currentStep = 'email' // email | otp | family-choice | pin-create | pin-confirm | pin-enter
let currentEmail = ''
let pendingAuth = null
let pendingPIN = ''
let isLoading = false
let errorMessage = ''

function render() {
  let content = ''

  if (currentStep === 'family-choice') {
    content = renderFamilyChoice()
  } else if (currentStep === 'pin-create' || currentStep === 'pin-confirm' || currentStep === 'pin-enter') {
    content = renderPINScreen()
  } else {
    content = `
      <div class="min-h-screen flex flex-col justify-center items-center px-4 py-6 sm:p-6 login-gradient relative overflow-hidden">
        <!-- Background decorative elements -->
        <div class="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div class="absolute bottom-0 left-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div class="max-w-md w-full relative z-10">
          <!-- Logo and title -->
          <div class="text-center mb-8">
            <div class="flex items-center justify-center gap-3 mb-4">
              ${EliosLogo({ size: 56 })}
              <span class="text-3xl font-extrabold tracking-tight text-white uppercase">ELIOS</span>
            </div>
            <p class="text-blue-100 font-medium">${S.login.tagline}</p>
          </div>

          <!-- Login card -->
          ${Card({ content: renderStepContent(), className: 'fade-in' })}

          <!-- Footer note -->
          <p class="text-center text-blue-200/60 text-xs mt-8 font-medium">
            ${S.login.iosAndroid} <span class="text-orange-300">${S.login.comingSoon}</span>
          </p>
        </div>
      </div>
    `
  }

  document.getElementById('app').innerHTML = content
  attachEventListeners()
}

function renderStepContent() {
  if (currentStep === 'email') {
    return `
      <form id="email-form" class="space-y-6">
        <div class="text-center mb-2">
          <h2 class="text-2xl font-bold text-slate-900 dark:text-white">${S.login.welcome}</h2>
          <p class="text-slate-500 dark:text-slate-400 mt-1">${S.login.enterOrCreate}</p>
        </div>
        ${Input({
          name: 'email',
          type: 'email',
          label: S.login.email,
          placeholder: S.login.emailPlaceholder,
          value: currentEmail,
          required: true,
          autofocus: true
        })}
        ${errorMessage ? `<p class="text-red-500 dark:text-red-400 text-sm text-center">${errorMessage}</p>` : ''}
        <div>
          ${Button({ text: S.login.continue, type: 'submit', variant: 'primary', full: true, loading: isLoading })}
        </div>
      </form>
    `
  }

  if (currentStep === 'otp') {
    return `
      <div class="space-y-6">
        <div class="text-center">
          <div class="w-14 h-14 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-7 h-7 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
          </div>
          <h2 class="text-2xl font-bold text-slate-900 dark:text-white">${S.login.verifyEmail}</h2>
          <p class="text-slate-500 dark:text-slate-400 mt-2">
            ${S.login.otpSent}<br>
            <strong class="text-slate-700 dark:text-slate-300">${currentEmail}</strong>
          </p>
        </div>
        <div class="otp-container" id="otp-container">
          ${[0,1,2,3,4,5].map(i => `<input type="text" inputmode="numeric" maxlength="1" class="otp-input" data-index="${i}">`).join('')}
        </div>
        ${errorMessage ? `<p class="text-red-500 dark:text-red-400 text-sm text-center">${errorMessage}</p>` : ''}
        ${isLoading ? `<p class="text-slate-500 dark:text-slate-400 text-sm text-center flex items-center justify-center gap-2"><span class="spinner"></span> ${S.common.verifying}</p>` : ''}
        <div class="text-center">
          ${Button({ text: S.login.useOtherEmail, variant: 'ghost', onclick: 'window.loginBack()' })}
        </div>
      </div>
    `
  }

  return ''
}

function renderPINScreen() {
  const isCreate = currentStep === 'pin-create'
  const isConfirm = currentStep === 'pin-confirm'
  const isEnter = currentStep === 'pin-enter'

  let title, subtitle, tipText

  if (isCreate) {
    title = S.login.createPin
    subtitle = S.login.createPinDesc
    tipText = S.login.createPinTip
  } else if (isConfirm) {
    title = S.login.confirmPin
    subtitle = S.login.confirmPinDesc
    tipText = S.login.confirmPinTip
  } else {
    title = S.login.enterPin
    subtitle = S.login.enterPinDesc
    tipText = S.login.enterPinTip
  }

  return `
    <div class="screen bg-mesh">
      <div class="screen-content text-center fade-in">
        <div class="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg class="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">${title}</h1>
        <p class="text-slate-500 dark:text-slate-400 mt-3 mb-8 max-w-xs mx-auto">${subtitle}</p>
        <div class="pin-container" id="pin-container">
          ${[0,1,2,3,4,5].map(i => `<input type="password" inputmode="numeric" maxlength="1" class="pin-input ${errorMessage ? 'error' : ''}" data-index="${i}">`).join('')}
        </div>
        ${errorMessage ? `<p class="text-red-500 dark:text-red-400 text-sm mt-6">${errorMessage}</p>` : ''}
        ${isLoading ? `
          <p class="text-slate-500 dark:text-slate-400 text-sm mt-6 flex items-center justify-center gap-2">
            <span class="spinner"></span> ${S.common.verifying}
          </p>
        ` : ''}
        ${isConfirm ? `
          <div class="mt-8">
            ${Button({ text: S.common.back, variant: 'ghost', onclick: 'window.pinBack()' })}
          </div>
        ` : ''}
        <div class="mt-10 p-5 bg-blue-50 dark:bg-blue-500/10 rounded-2xl border border-blue-100 dark:border-blue-500/20">
          <p class="text-sm text-blue-800 dark:text-blue-300">
            <strong>${S.common.important}</strong> ${tipText}
          </p>
        </div>
      </div>
    </div>
  `
}

function renderFamilyChoice() {
  return `
    <div class="screen bg-mesh">
      <div class="screen-content text-center fade-in" style="max-width: 400px; margin: 0 auto;">
        <div class="mb-8">
          <div class="flex items-center justify-center gap-3 mb-2">
            ${EliosLogo({ size: 48 })}
            <span class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white uppercase">ELIOS</span>
          </div>
        </div>

        <div class="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
          </svg>
        </div>

        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">${S.login.howToStart}</h1>
        <p class="text-slate-500 dark:text-slate-400 mb-8">${S.login.chooseOption}</p>

        <div class="space-y-3 mb-6 text-left">
          <!-- Option 1: Create new family -->
          <button onclick="window.chooseCreateFamily()" class="w-full p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all bg-white dark:bg-slate-800 group">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center group-hover:bg-blue-500 transition-colors flex-shrink-0">
                <svg class="w-6 h-6 text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-slate-900 dark:text-white">${S.login.createFamily}</p>
                <p class="text-sm text-slate-500 dark:text-slate-400">${S.login.createFamilyDesc}</p>
              </div>
            </div>
          </button>

          <!-- Option 2: Join existing family -->
          <button onclick="window.chooseJoinFamily()" class="w-full p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-green-500 dark:hover:border-green-500 transition-all bg-white dark:bg-slate-800 group">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center group-hover:bg-green-500 transition-colors flex-shrink-0">
                <svg class="w-6 h-6 text-green-600 dark:text-green-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
                </svg>
              </div>
              <div>
                <p class="font-semibold text-slate-900 dark:text-white">${S.login.joinFamily}</p>
                <p class="text-sm text-slate-500 dark:text-slate-400">${S.login.joinFamilyDesc}</p>
              </div>
            </div>
          </button>
        </div>

        <!-- Join family form (hidden initially) -->
        <div id="join-family-form" class="hidden text-left">
          <div class="p-5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <p class="text-sm text-slate-700 dark:text-slate-300 mb-4">${S.login.enterPartnerCode}</p>
            <div class="flex gap-2 mb-3">
              <input type="text" id="join-partner-code" placeholder="${S.login.codePlaceholder}" class="input flex-1 text-center uppercase" maxlength="10">
              <button id="join-submit-btn" onclick="window.submitJoinCode()" class="btn btn-primary px-4">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </button>
            </div>
            ${errorMessage ? `<p class="text-red-500 dark:text-red-400 text-sm mb-3">${errorMessage}</p>` : ''}
            <div class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p class="text-xs text-blue-700 dark:text-blue-300">
                <strong>${S.common.note}</strong> ${S.login.joinNote}
              </p>
            </div>
            <button onclick="window.backToChoice()" class="w-full mt-4 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
              &larr; ${S.common.back}
            </button>
          </div>
        </div>

        <p class="text-xs text-slate-400 dark:text-slate-500 mt-6">
          ${S.login.choiceFooter}
        </p>
      </div>
    </div>
  `
}

function attachEventListeners() {
  // Email form
  const emailForm = document.getElementById('email-form')
  if (emailForm) {
    emailForm.addEventListener('submit', handleEmailSubmit)
  }

  // OTP inputs
  const otpContainer = document.getElementById('otp-container')
  if (otpContainer) {
    const inputs = otpContainer.querySelectorAll('input')
    inputs.forEach((input, index) => {
      input.addEventListener('input', (e) => handleOTPInput(e, index, inputs))
      input.addEventListener('keydown', (e) => handleOTPKeydown(e, index, inputs))
      input.addEventListener('paste', (e) => handleOTPPaste(e, inputs))
    })
    inputs[0]?.focus()
  }

  // PIN inputs
  const pinContainer = document.getElementById('pin-container')
  if (pinContainer) {
    const inputs = pinContainer.querySelectorAll('input')
    inputs.forEach((input, index) => {
      input.addEventListener('input', (e) => handlePINInput(e, index, inputs))
      input.addEventListener('keydown', (e) => handlePINKeydown(e, index, inputs))
    })
    inputs[0]?.focus()
  }

  // Global functions
  window.loginBack = () => {
    currentStep = 'email'
    errorMessage = ''
    render()
  }

  window.pinBack = () => {
    currentStep = 'pin-create'
    pendingPIN = ''
    errorMessage = ''
    render()
  }

  // Family choice handlers
  window.chooseCreateFamily = () => {
    // User wants to create their own family - proceed to PIN creation
    currentStep = 'pin-create'
    errorMessage = ''
    render()
  }

  window.chooseJoinFamily = () => {
    // Show the join family form
    const buttons = document.querySelector('#app .space-y-3')
    const form = document.getElementById('join-family-form')
    if (buttons) buttons.classList.add('hidden')
    if (form) {
      form.classList.remove('hidden')
      document.getElementById('join-partner-code')?.focus()
    }
  }

  window.backToChoice = () => {
    const buttons = document.querySelector('#app .space-y-3')
    const form = document.getElementById('join-family-form')
    if (buttons) buttons.classList.remove('hidden')
    if (form) form.classList.add('hidden')
    errorMessage = ''
  }

  window.submitJoinCode = async () => {
    const input = document.getElementById('join-partner-code')
    const btn = document.getElementById('join-submit-btn')
    const codigo = input?.value?.trim()

    if (!codigo) {
      errorMessage = S.login.emptyCode
      render()
      return
    }

    if (btn) {
      btn.disabled = true
      btn.innerHTML = '<span class="spinner"></span>'
    }

    const response = await ligarParceiro(codigo)

    if (response.success) {
      // Successfully joined family - now user needs to enter the family's PIN
      // The family already has a PIN (from the partner), so go to pin-enter
      currentStep = 'pin-enter'
      errorMessage = ''
      render()
    } else {
      errorMessage = response.error || S.login.invalidPartnerCode
      if (btn) {
        btn.disabled = false
        btn.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>'
      }
      render()
    }
  }
}

async function handleEmailSubmit(e) {
  e.preventDefault()
  const email = document.getElementById('email').value.trim()
  if (!email) return

  currentEmail = email
  isLoading = true
  errorMessage = ''
  render()

  const result = await requestOTP(email)
  isLoading = false

  if (result.success) {
    currentStep = 'otp'
  } else {
    errorMessage = result.error || S.login.errorSendCode
  }

  render()
}

function handleOTPInput(e, index, inputs) {
  const value = e.target.value.replace(/\D/g, '').slice(-1)
  e.target.value = value

  if (value && index < 5) {
    inputs[index + 1]?.focus()
  }

  const code = Array.from(inputs).map(i => i.value).join('')
  if (code.length === 6) {
    handleOTPSubmit(code)
  }
}

function handleOTPKeydown(e, index, inputs) {
  if (e.key === 'Backspace' && !e.target.value && index > 0) {
    inputs[index - 1]?.focus()
  }
}

function handleOTPPaste(e, inputs) {
  e.preventDefault()
  const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
  paste.split('').forEach((char, i) => {
    if (inputs[i]) inputs[i].value = char
  })
  if (paste.length === 6) {
    handleOTPSubmit(paste)
  }
}

async function handleOTPSubmit(code) {
  isLoading = true
  errorMessage = ''
  render()

  const result = await verifyOTP(currentEmail, code)

  if (result.success) {
    // Store auth info
    pendingAuth = {
      user: { id: result.user_id, email: currentEmail },
      token: result.token,
      familia_id: result.familia_id
    }

    // Set token temporarily for API calls
    setToken(result.token)

    // Check if family already has a PIN
    const pinCheck = await hasPin()
    isLoading = false

    if (!pinCheck.success) {
      // API error - log and show error
      console.error('Failed to check PIN status:', pinCheck.error)
      errorMessage = pinCheck.error || S.login.errorVerifyPin
      render()
      return
    }

    if (pinCheck.has_pin) {
      // Family has PIN - user needs to enter it
      currentStep = 'pin-enter'
    } else {
      // No PIN yet - show family choice (create or join)
      currentStep = 'family-choice'
    }
  } else {
    isLoading = false
    errorMessage = result.error || S.login.invalidCode
  }

  render()
}

function handlePINInput(e, index, inputs) {
  const value = e.target.value.replace(/\D/g, '').slice(-1)
  e.target.value = value

  if (value && index < 5) {
    inputs[index + 1]?.focus()
  }

  const pin = Array.from(inputs).map(i => i.value).join('')
  if (pin.length === 6) {
    handlePINComplete(pin)
  }
}

function handlePINKeydown(e, index, inputs) {
  if (e.key === 'Backspace' && !e.target.value && index > 0) {
    inputs[index - 1]?.focus()
  }
}

async function handlePINComplete(pin) {
  if (currentStep === 'pin-create') {
    // Creating new PIN - go to confirmation
    pendingPIN = pin
    currentStep = 'pin-confirm'
    errorMessage = ''
    render()
  } else if (currentStep === 'pin-confirm') {
    // Confirming new PIN
    if (pin === pendingPIN) {
      isLoading = true
      errorMessage = ''
      render()

      // Save PIN to server
      const result = await setPin(pin)

      if (result.success) {
        // Derive family key from PIN and store locally
        const familyKey = await deriveFamilyKey(pin)
        await storeFamilyKey(familyKey, pin)

        // Complete login
        setAuth(pendingAuth.user, pendingAuth.token)
        setFamilyKey(familyKey)
        navigate('/')
      } else {
        isLoading = false
        errorMessage = result.error || S.login.errorSavePin
        render()
      }
    } else {
      errorMessage = S.login.pinMismatch
      currentStep = 'pin-create'
      pendingPIN = ''
      render()
    }
  } else if (currentStep === 'pin-enter') {
    // Entering existing family PIN
    isLoading = true
    errorMessage = ''
    render()

    const result = await verifyPin(pin)

    if (result.success) {
      // PIN verified - derive family key and store locally
      const familyKey = await deriveFamilyKey(pin)
      await storeFamilyKey(familyKey, pin)

      // Complete login
      setAuth(pendingAuth.user, pendingAuth.token)
      setFamilyKey(familyKey)
      navigate('/')
    } else {
      isLoading = false
      errorMessage = result.error || S.login.pinIncorrect
      render()
    }
  }
}

export function renderLogin() {
  // Reset state
  currentStep = 'email'
  currentEmail = ''
  pendingAuth = null
  pendingPIN = ''
  isLoading = false
  errorMessage = ''

  render()
  return ''
}
