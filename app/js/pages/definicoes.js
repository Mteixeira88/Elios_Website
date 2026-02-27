/**
 * Settings Page (Definicoes)
 */
console.log('definicoes.js loaded - change 5')

import { getUser, logout } from '../lib/store.js'
import { api } from '../lib/api.js'
import { clearStoredKey } from '../lib/crypto.js'
import { navigate } from '../lib/router.js'
import { Button, Card, Input } from '../components/ui.js'
import { showConfirm } from '../components/modal.js'
import { DesktopNav } from '../components/navigation.js'
import { S } from '../lib/strings.js'

let settings = {
  expenses: true,
  shared_info: true,
  events: true,
  minuta_signature: true
}
let isLoading = true
let isSaving = false

/**
 * Load settings
 */
async function loadSettings() {
  isLoading = true
  renderContent()

  const response = await api('get_notification_settings', {}, true)

  if (response.status === 'success' && response.settings) {
    settings = { ...settings, ...response.settings }
  }

  isLoading = false
  renderContent()
}

/**
 * Save settings
 */
async function saveSettings() {
  isSaving = true
  renderContent()

  const response = await api('update_notification_settings', settings, true)

  isSaving = false

  if (response.status === 'success') {
    alert(S.settings.settingsSaved)
  } else {
    alert(response.error || response.message || S.common.errorSave)
  }

  renderContent()
}

/**
 * Toggle email notification setting
 */
function toggleSetting(key) {
  settings[key] = !settings[key]
  renderContent()
}

/**
 * Open pre-filled support email
 */
function contactSupport() {
  const user = getUser()
  const subject = encodeURIComponent('Pedido de Suporte - Elios Web')
  const body = encodeURIComponent(
    `Olá equipa Elios,\n\n` +
    `[Descreva aqui o seu problema ou questão]\n\n` +
    `---\n` +
    `Email: ${user?.email || '-'}\n` +
    `Plataforma: Web\n` +
    `Versão: ${S.settings.version}\n` +
    `Browser: ${navigator.userAgent}\n`
  )
  window.open(`mailto:suporte@elios.pt?subject=${subject}&body=${body}`, '_self')
}

/**
 * Handle logout
 */
function handleLogout() {
  if (confirm(S.settings.confirmLogout)) {
    clearStoredKey()
    logout()
    navigate('/login')
  }
}

let isDeleting = false

/**
 * Show delete account page
 */
function showDeleteAccountPage() {
  const container = document.getElementById('settings-content')
  if (!container) return

  container.innerHTML = renderDeleteAccountPage()

  // Set up confirmation input listener
  const input = document.getElementById('delete-confirm-input')
  const btn = document.getElementById('delete-confirm-btn')
  if (input && btn) {
    input.addEventListener('input', () => {
      const match = input.value.toUpperCase() === S.settings.eliminateWord
      btn.disabled = !match
      btn.classList.toggle('btn-danger-active', match)
      btn.classList.toggle('btn-danger-disabled', !match)
    })
  }
}

/**
 * Handle final delete confirmation (after typing ELIMINAR)
 */
function confirmFinalDelete() {
  const input = document.getElementById('delete-confirm-input')
  if (!input || input.value.toUpperCase() !== S.settings.eliminateWord) return

  showConfirm({
    title: S.settings.finalConfirmTitle,
    message: S.settings.finalConfirmMessage,
    confirmText: S.settings.yesDelete,
    cancelText: S.common.cancel,
    confirmVariant: 'danger',
    onConfirm: executeDeleteAccount
  })
}

/**
 * Execute the actual delete account API call
 */
async function executeDeleteAccount() {
  isDeleting = true
  const btn = document.getElementById('delete-confirm-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = '<span class="spinner spinner-sm"></span>'
  }

  const response = await api('delete_account', {}, true)

  if (response.success) {
    clearStoredKey()
    logout()
    alert(S.settings.accountDeleted)
    navigate('/login')
  } else {
    isDeleting = false
    alert(response.error || S.settings.errorDeleteAccount)
    if (btn) {
      btn.disabled = false
      btn.innerHTML = S.settings.confirmDeleteButton
    }
  }
}

/**
 * Go back from delete account page to settings
 */
function backToSettings() {
  renderContent()
}

/**
 * Render delete account page
 */
function renderDeleteAccountPage() {
  return `
    <div class="delete-account-page">
      <!-- Warning Header -->
      <div class="delete-warning-header">
        <div class="delete-warning-icon">
          <svg class="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </div>
        <h2 class="delete-warning-title">${S.settings.deleteWarningTitle}</h2>
        <p class="delete-warning-intro">${S.settings.deleteIntro}</p>
      </div>

      <!-- What Happens Section -->
      <div class="delete-section">
        <h3 class="delete-section-title">${S.settings.whatHappensTitle}</h3>
        <div class="delete-bullet-list">
          <div class="delete-bullet-item delete-bullet-danger">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>
            </svg>
            <span>${S.settings.whatHappens1}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-danger">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
            </svg>
            <span>${S.settings.whatHappens2}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-danger">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 7h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.43-.98 2.63-2.31 2.98l1.46 1.46C20.88 15.61 22 13.95 22 12c0-2.76-2.24-5-5-5zm-1 4h-2.19l2 2H16zM2 4.27l3.11 3.11C3.29 8.12 2 9.91 2 12c0 2.76 2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1 0-1.59 1.21-2.9 2.76-3.07L8.73 11H8v2h2.73l.59.59L7.73 17H7c-2.76 0-5-2.24-5-5 0-2.09 1.29-3.88 3.11-4.62L1.39 3.73 2.8 2.33l18.37 18.37-1.41 1.41L2 4.27z"/>
            </svg>
            <span>${S.settings.whatHappens3}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-positive">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
            <span>${S.settings.whatHappens4}</span>
          </div>
        </div>
      </div>

      <!-- Data Retention Section -->
      <div class="delete-section">
        <h3 class="delete-section-title">${S.settings.dataRetentionTitle}</h3>
        <p class="delete-section-text">${S.settings.dataRetentionIntro}</p>
        <div class="delete-retention-badge">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/>
          </svg>
          <span>${S.settings.dataRetentionPeriod}</span>
        </div>
        <p class="delete-section-text mt-3">${S.settings.dataRetentionExplanation}</p>
        <div class="delete-bullet-list mt-2">
          <div class="delete-bullet-item delete-bullet-info">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13zM6 20V4h6v6h6v10H6z"/>
            </svg>
            <span>${S.settings.dataRetention1}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-info">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.94s4.18 1.36 4.18 3.85c0 1.89-1.44 2.95-3.12 3.19z"/>
            </svg>
            <span>${S.settings.dataRetention2}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-info">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM5 8V6h14v2H5zm2 4h10v2H7v-2zm0 4h7v2H7v-2z"/>
            </svg>
            <span>${S.settings.dataRetention3}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-info">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13zm-3 4l1.41-1.41L14 14.17l3.59-3.58L19 12l-5 5-3-3z"/>
            </svg>
            <span>${S.settings.dataRetention4}</span>
          </div>
          <div class="delete-bullet-item delete-bullet-info">
            <svg class="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
            <span>${S.settings.dataRetention5}</span>
          </div>
        </div>
      </div>

      <!-- Why Retention Section -->
      <div class="delete-section">
        <h3 class="delete-section-title">${S.settings.whyRetentionTitle}</h3>
        <div class="delete-retention-reasons">
          <div class="delete-reason-card">
            <div class="delete-reason-icon">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
              </svg>
            </div>
            <div>
              <p class="delete-reason-title">${S.settings.whyRetentionLegal}</p>
              <p class="delete-reason-desc">${S.settings.whyRetentionLegalDesc}</p>
            </div>
          </div>
          <div class="delete-reason-card">
            <div class="delete-reason-icon">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
              </svg>
            </div>
            <div>
              <p class="delete-reason-title">${S.settings.whyRetentionCompliance}</p>
              <p class="delete-reason-desc">${S.settings.whyRetentionComplianceDesc}</p>
            </div>
          </div>
          <div class="delete-reason-card">
            <div class="delete-reason-icon">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z"/>
              </svg>
            </div>
            <div>
              <p class="delete-reason-title">${S.settings.whyRetentionIntegrity}</p>
              <p class="delete-reason-desc">${S.settings.whyRetentionIntegrityDesc}</p>
            </div>
          </div>
          <div class="delete-reason-card">
            <div class="delete-reason-icon delete-reason-icon-children">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3z"/>
              </svg>
            </div>
            <div>
              <p class="delete-reason-title">${S.settings.whyRetentionChildren}</p>
              <p class="delete-reason-desc">${S.settings.whyRetentionChildrenDesc}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Final Warning -->
      <div class="delete-section">
        <h3 class="delete-section-title" style="color: #DC2626;">${S.settings.finalWarningTitle}</h3>
        <div class="delete-final-warning">
          <p>${S.settings.finalWarning}</p>
        </div>
      </div>

      <!-- Confirmation Input -->
      <div class="delete-section">
        <label class="delete-confirm-label">${S.settings.typeToConfirm}</label>
        <input
          id="delete-confirm-input"
          type="text"
          class="delete-confirm-input"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          placeholder="${S.settings.eliminateWord}"
        />
        <button
          id="delete-confirm-btn"
          class="delete-confirm-btn btn-danger-disabled"
          disabled
          onclick="window.__confirmFinalDelete()"
        >
          ${S.settings.confirmDeleteButton}
        </button>
      </div>
    </div>
  `
}

/**
 * Render content
 */
function renderContent() {
  const container = document.getElementById('settings-content')
  if (!container) return

  const user = getUser()

  if (isLoading) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-20">
        <span class="spinner"></span>
      </div>
    `
    return
  }

  container.innerHTML = `
    <!-- Account Section -->
    <div class="settings-section">
      <h3 class="settings-section-title">${S.settings.account}</h3>
      ${Card({ content: `
        <div class="settings-item">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">${S.settings.emailLabel}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${user?.email || '-'}</p>
          </div>
        </div>
      `})}
    </div>

    <!-- Notifications Section -->
    <div class="settings-section">
      <h3 class="settings-section-title">${S.settings.emailNotifications}</h3>
      ${Card({ content: `
        <div class="settings-item">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">${S.settings.expensesNotif}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.expensesNotifDesc}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" ${settings.expenses ? 'checked' : ''} onchange="window.__toggleSetting('expenses')">
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="settings-divider"></div>
        <div class="settings-item">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">${S.settings.sharesNotif}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.sharesNotifDesc}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" ${settings.shared_info ? 'checked' : ''} onchange="window.__toggleSetting('shared_info')">
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="settings-divider"></div>
        <div class="settings-item">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">${S.settings.agendaNotif}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.agendaNotifDesc}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" ${settings.events ? 'checked' : ''} onchange="window.__toggleSetting('events')">
            <span class="toggle-slider"></span>
          </label>
        </div>
        <div class="settings-divider"></div>
        <div class="settings-item">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">${S.settings.minutasNotif}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.minutasNotifDesc}</p>
          </div>
          <label class="toggle">
            <input type="checkbox" ${settings.minuta_signature ? 'checked' : ''} onchange="window.__toggleSetting('minuta_signature')">
            <span class="toggle-slider"></span>
          </label>
        </div>
      `})}
      <div class="mt-4">
        ${Button({
          text: isSaving ? S.common.saving : S.settings.savePreferences,
          variant: 'primary',
          full: true,
          onclick: 'window.__saveSettings()',
          loading: isSaving
        })}
      </div>
    </div>

    <!-- Actions Section -->
    <div class="settings-section">
      <h3 class="settings-section-title">${S.settings.session}</h3>
      ${Card({ content: `
        <div class="settings-item clickable" onclick="window.__logout()">
          <div>
            <p class="font-medium text-red-600 dark:text-red-400">${S.settings.logout}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.logoutDesc}</p>
          </div>
          <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
        </div>
      `})}
    </div>

    <!-- Support Section -->
    <div class="settings-section">
      <h3 class="settings-section-title">${S.settings.support}</h3>
      ${Card({ content: `
        <div class="settings-item clickable" onclick="window.__contactSupport()">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">${S.settings.contactSupport}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.contactSupportDesc}</p>
          </div>
          <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
        </div>
      `})}
    </div>

    <!-- Danger Zone -->
    <div class="settings-section">
      <h3 class="settings-section-title text-red-600 dark:text-red-400">${S.settings.dangerZone}</h3>
      ${Card({ content: `
        <div class="settings-item clickable" onclick="window.__showDeleteAccountPage()">
          <div>
            <p class="font-medium text-red-600 dark:text-red-400">${S.settings.deleteAccount}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${S.settings.deleteAccountDesc}</p>
          </div>
          <svg class="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </div>
      `})}
    </div>

    <!-- Version -->
    <div class="text-center py-8">
      <p class="text-sm text-slate-400 dark:text-slate-500">${S.settings.version}</p>
    </div>

  `
}

/**
 * Main render
 */
export function renderDefinicoes() {
  // Attach handlers
  window.__toggleSetting = toggleSetting
  window.__saveSettings = saveSettings
  window.__logout = handleLogout
  window.__contactSupport = contactSupport
  window.__showDeleteAccountPage = showDeleteAccountPage
  window.__confirmFinalDelete = confirmFinalDelete
  window.__backToSettings = backToSettings

  // Load settings
  setTimeout(() => loadSettings(), 100)

  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'definicoes' })}
      </div>

      <!-- Mobile Header -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.settings.title}</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="settings-content" class="content-container">
          <div class="flex items-center justify-center py-20">
            <span class="spinner"></span>
          </div>
        </div>
      </main>
    </div>
  `
}
