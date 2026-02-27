/**
 * Premium Page - Elios Premium Família subscription
 */
console.log('premium.js loaded - change 18')

import { S } from '../lib/strings.js'
import { getUser } from '../lib/store.js'
import { api } from '../lib/api.js'
import { Button, Card, Badge } from '../components/ui.js'
import { DesktopNav } from '../components/navigation.js'

let isPremium = false
let isLoading = true
let checkoutLoading = null
let portalLoading = false
let stripePrices = null
let selectedPlan = 'annual'

async function loadStripePrices() {
  try {
    const response = await api('get_stripe_prices', {}, false)
    if (response.success && response.prices) {
      stripePrices = response.prices
    }
  } catch (e) {
    console.error('Error loading prices:', e)
  }
}

function formatPrice(amount) {
  return amount.toFixed(2).replace('.', ',') + '\u20AC'
}

async function loadPremiumStatus() {
  isLoading = true
  renderContent()

  try {
    const [premiumRes] = await Promise.all([
      api('get_premium_status', {}, true),
      loadStripePrices()
    ])
    if (premiumRes.success) {
      isPremium = premiumRes.is_premium || false
    }
  } catch (e) {
    console.error('Error loading premium status:', e)
  }

  isLoading = false
  renderContent()
}

async function startCheckout(plan) {
  checkoutLoading = plan
  renderContent()

  try {
    const response = await api('create_checkout', {
      plan: plan,
      success_url: window.location.href.split('#')[0] + '#/premium?success=1',
      cancel_url: window.location.href.split('#')[0] + '#/premium?canceled=1'
    }, true)

    if (response.success && response.checkout_url) {
      window.location.href = response.checkout_url
    } else {
      alert(response.error || S.premium.errorPayment)
      checkoutLoading = null
      renderContent()
    }
  } catch (e) {
    console.error('Checkout error:', e)
    alert(S.premium.errorPayment)
    checkoutLoading = null
    renderContent()
  }
}

async function openBillingPortal() {
  portalLoading = true
  renderContent()

  try {
    const response = await api('get_billing_portal', {
      return_url: window.location.href.split('#')[0] + '#/premium'
    }, true)

    if (response.success && response.portal_url) {
      window.location.href = response.portal_url
    } else {
      alert(response.error || S.premium.errorPortal)
      portalLoading = false
      renderContent()
    }
  } catch (e) {
    console.error('Portal error:', e)
    alert(S.premium.errorPortal)
    portalLoading = false
    renderContent()
  }
}

function selectPlan(plan) {
  selectedPlan = plan
  renderContent()
}

function toggleFaq(index) {
  const el = document.getElementById('faq-' + index)
  const icon = document.getElementById('faq-icon-' + index)
  if (!el) return
  if (el.style.maxHeight && el.style.maxHeight !== '0px') {
    el.style.maxHeight = '0px'
    if (icon) icon.style.transform = 'rotate(0deg)'
  } else {
    el.style.maxHeight = el.scrollHeight + 'px'
    if (icon) icon.style.transform = 'rotate(180deg)'
  }
}

function renderContent() {
  const container = document.getElementById('premium-content')
  if (!container) return

  const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || '')
  const success = urlParams.get('success')
  const canceled = urlParams.get('canceled')

  if (isLoading) {
    container.innerHTML = '<div class="flex items-center justify-center py-20"><span class="spinner"></span></div>'
    return
  }

  if (isPremium) {
    container.innerHTML = renderPremiumView(success)
  } else {
    container.innerHTML = renderFreeView(canceled)
  }
}

function renderPremiumView(success) {
  const successBanner = success ? `
    <div class="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl p-4 mb-6">
      <p class="text-green-800 dark:text-green-300 text-center font-medium">${S.premium.congratulations}</p>
    </div>
  ` : ''

  return `
    ${successBanner}
    <div class="premium-active-card">
      <div class="premium-active-badge">
        <svg class="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
        </svg>
      </div>
      <h2 class="text-2xl font-bold mt-4" style="color: white;">${S.premium.title}</h2>
      <p class="mt-2" style="color: rgba(255,255,255,0.8);">${S.premium.subtitle}</p>
      <div class="premium-active-features mt-6">
        <div class="premium-active-feature-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          <span>${S.premium.unlimitedShares}</span>
        </div>
        <div class="premium-active-feature-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          <span>${S.premium.parentalAgreement} <span class="text-xs opacity-70">${S.premium.comingSoon}</span></span>
        </div>
        <div class="premium-active-feature-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          <span>${S.premium.unlimitedMinutas}</span>
        </div>
        <div class="premium-active-feature-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          <span>${S.premium.healthVault}</span>
        </div>
        <div class="premium-active-feature-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
          <span>${S.premium.bothBenefit}</span>
        </div>
      </div>
      <div class="mt-8">
        <button onclick="window.__openBillingPortal()" class="premium-manage-btn" ${portalLoading ? 'disabled' : ''}>
          ${portalLoading ? '<span class="spinner spinner-sm"></span> ' + S.common.opening : S.premium.manageSubscription}
        </button>
      </div>
    </div>
  `
}

function renderFreeView(canceled) {
  const cancelBanner = canceled ? `
    <div class="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 rounded-xl p-4 mb-6">
      <p class="text-yellow-800 dark:text-yellow-300 text-center">${S.premium.paymentCancelled}</p>
    </div>
  ` : ''

  const monthlyPrice = stripePrices?.monthly?.amount ?? 4.99
  const annualPrice = stripePrices?.annual?.amount ?? 39.99
  const monthlyEquiv = (annualPrice / 12)
  const yearlyEquivalent = monthlyPrice * 12
  const savings = yearlyEquivalent - annualPrice
  const savingsPercent = Math.round((savings / yearlyEquivalent) * 100)

  return `
    ${cancelBanner}

    <!-- Hero Section -->
    <div class="premium-hero">
      <div class="premium-hero-badge">
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
        </svg>
        <span class="premium-hero-badge-text">ELIOS</span>
      </div>
      <h1 class="premium-hero-title">${S.premium.title}</h1>
      <p class="premium-hero-subtitle">${S.premium.subtitle}</p>
      <p class="premium-hero-desc">${S.premium.heroDesc(S.common.premium)}</p>
    </div>

    <!-- Stats Bar -->
    <div class="premium-stats-bar">
      <div class="premium-stat">
        <span class="premium-stat-value">&infin;</span>
        <span class="premium-stat-label">${S.premium.unlimitedShares}</span>
      </div>
      <div class="premium-stat-divider"></div>
      <div class="premium-stat">
        <span class="premium-stat-value">
          <svg class="w-6 h-6 mx-auto" fill="currentColor" viewBox="0 0 24 24" style="color: #F97316;">
            <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3z"/>
          </svg>
        </span>
        <span class="premium-stat-label">${S.premium.parentalAgreement}</span>
      </div>
      <div class="premium-stat-divider"></div>
      <div class="premium-stat">
        <span class="premium-stat-value">12+</span>
        <span class="premium-stat-label">${S.premium.monthsOfReports}</span>
      </div>
    </div>

    <!-- Feature Categories -->
    <div class="premium-section-title">${S.premium.everythingYouNeed}</div>

    <div class="premium-features-grid">
      <!-- Documentos & Partilhas -->
      <div class="premium-feature-card">
        <div class="premium-feature-icon" style="background: rgba(59,130,246,0.1); color: #3B82F6;">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 2l5 5h-5V4zm-3 8v2H8v-2h2zm6 0v2h-4v-2h4zm-6 4v2H8v-2h2zm6 0v2h-4v-2h4z"/>
          </svg>
        </div>
        <h3 class="premium-feature-card-title">${S.premium.docsShares}</h3>
        <ul class="premium-feature-list">
          <li>${S.premium.unlimitedSharesMonth}</li>
          <li>${S.premium.unlimitedComments}</li>
          <li>${S.premium.unlimitedTopicFiles}</li>
          <li>${S.premium.fullHistoryReports}</li>
          <li>${S.premium.emailReports}</li>
          <li>${S.premium.legalVerification}</li>
        </ul>
      </div>

      <!-- Financas Familiares -->
      <div class="premium-feature-card">
        <div class="premium-feature-icon" style="background: rgba(34,197,94,0.1); color: #22C55E;">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-.52.07-1.06.07-1.59.02-.53-.05-1.04-.14-1.54-.28v-1.5c.46.14.96.24 1.47.3.53.06 1.06.05 1.59-.02v1.48h.07zm2.54-4.18c0 1.76-1.22 2.6-2.81 2.83v1.05h-1.46v-1.02c-1.11-.15-2.19-.58-2.83-1.14l.83-1.42c.6.44 1.36.82 2.18.93v-2.97c-1.63-.46-2.89-1.12-2.89-2.77 0-1.59 1.18-2.57 2.71-2.8V7.5h1.46v.93c.91.13 1.76.46 2.42.93l-.75 1.42c-.53-.33-1.13-.6-1.77-.73v2.73c1.69.48 2.91 1.12 2.91 2.97zm-4.27-5.26c0 .58.45.93 1.27 1.18V9.82c-.81.17-1.27.67-1.27 1.17v.5zm2.73 4.82c0-.65-.48-1.02-1.46-1.33v2.58c.95-.18 1.46-.64 1.46-1.25z"/>
          </svg>
        </div>
        <h3 class="premium-feature-card-title">${S.premium.familyFinances}</h3>
        <ul class="premium-feature-list">
          <li>${S.premium.unlimitedFinHistory}</li>
          <li>${S.premium.previousMonthReports}</li>
          <li>${S.premium.expenseExport}</li>
          <li>${S.premium.unlimitedReceipts}</li>
        </ul>
      </div>

      <!-- Cofre de Saude -->
      <div class="premium-feature-card">
        <div class="premium-feature-icon" style="background: rgba(239,68,68,0.1); color: #EF4444;">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
        <h3 class="premium-feature-card-title">${S.premium.healthVaultTitle}</h3>
        <ul class="premium-feature-list">
          <li>${S.premium.bloodTypeAllergies}</li>
          <li>${S.premium.childWeightHeight}</li>
          <li>${S.premium.detailedMedicalNotes}</li>
          <li>${S.premium.vaccinationHistory}</li>
        </ul>
      </div>

      <!-- Agenda & Estatisticas -->
      <div class="premium-feature-card">
        <div class="premium-feature-icon" style="background: rgba(139,92,246,0.1); color: #8B5CF6;">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z"/>
          </svg>
        </div>
        <h3 class="premium-feature-card-title">${S.premium.agendaStats}</h3>
        <ul class="premium-feature-list">
          <li>${S.premium.fullCustodyStats}</li>
          <li>${S.premium.unlimitedEventHistory}</li>
          <li>${S.premium.complianceReports}</li>
          <li>${S.premium.courtExport}</li>
        </ul>
      </div>

      <!-- Minutas Legais -->
      <div class="premium-feature-card">
        <div class="premium-feature-icon" style="background: rgba(14,165,233,0.1); color: #0EA5E9;">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
          </svg>
        </div>
        <h3 class="premium-feature-card-title">${S.premium.legalMinutas}</h3>
        <ul class="premium-feature-list">
          <li>${S.premium.legalTemplates}</li>
          <li>${S.premium.autoGeneration}</li>
          <li>${S.premium.unlimitedDownload}</li>
          <li>${S.premium.legalVerification}</li>
        </ul>
      </div>

      <!-- Acordo Parental -->
      <div class="premium-feature-card">
        <div class="premium-feature-icon" style="background: rgba(249,115,22,0.1); color: #F97316;">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
          </svg>
        </div>
        <h3 class="premium-feature-card-title">${S.premium.parentalAgreement} <span class="premium-coming-soon-badge">${S.premium.comingSoon}</span></h3>
        <ul class="premium-feature-list">
          <li>${S.premium.collaborativeFilling}</li>
          <li>${S.premium.jointNegotiation}</li>
          <li>${S.premium.autoDocGeneration}</li>
          <li>${S.premium.certificateUpload}</li>
        </ul>
      </div>
    </div>

    <!-- Comparison Table -->
    <div class="premium-section-title">${S.premium.freeVsPremium}</div>

    <div class="premium-comparison-table">
      <div class="premium-comparison-header">
        <div class="premium-comparison-feature"></div>
        <div class="premium-comparison-free">${S.premium.free}</div>
        <div class="premium-comparison-premium">${S.premium.premiumLabel}</div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.monthlyShares}</div>
        <div class="premium-comparison-free">5/m&ecirc;s</div>
        <div class="premium-comparison-premium premium-highlight">Ilimitados</div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.currentMonthReport}</div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.previousReports}</div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.emailSend}</div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.childHealthData}</div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.custodyStats}</div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.receipts}</div>
        <div class="premium-comparison-free">5</div>
        <div class="premium-comparison-premium premium-highlight">&infin;</div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.legalMinutasCompare}</div>
        <div class="premium-comparison-free">3</div>
        <div class="premium-comparison-premium premium-highlight">&infin;</div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.parentalAgreement} <span class="premium-coming-soon-badge-sm">${S.premium.comingSoon}</span></div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
      <div class="premium-comparison-row">
        <div class="premium-comparison-feature">${S.premium.e2eEncryption}</div>
        <div class="premium-comparison-free"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
        <div class="premium-comparison-premium"><svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg></div>
      </div>
    </div>

    <!-- Plans Section -->
    <div class="premium-section-title">${S.premium.choosePlan}</div>
    <p class="text-center text-sm text-slate-500 dark:text-slate-400 -mt-3 mb-4">${S.premium.oneSub}</p>

    <!-- Plan Toggle -->
    <div class="premium-plan-toggle">
      <button class="premium-plan-toggle-btn ${selectedPlan === 'monthly' ? 'active' : ''}" onclick="window.__selectPlan('monthly')">
        ${S.premium.monthlyPlan}
      </button>
      <button class="premium-plan-toggle-btn ${selectedPlan === 'annual' ? 'active' : ''}" onclick="window.__selectPlan('annual')">
        ${S.premium.annualPlan}
        <span class="premium-save-badge">${S.premium.save(savingsPercent)}</span>
      </button>
    </div>

    <!-- Selected Plan Card -->
    <div class="premium-plan-card">
      ${selectedPlan === 'annual' ? `
        <div class="premium-plan-recommended">${S.premium.bestValue}</div>
        <div class="premium-plan-trial">${S.premium.freeTrial}</div>
        <div class="premium-plan-price">
          <span class="premium-plan-amount">${formatPrice(monthlyEquiv)}</span>
          <span class="premium-plan-period">${S.premium.perMonth}</span>
        </div>
        <p class="premium-plan-billing">${S.premium.billedAnnually(formatPrice(annualPrice))}</p>
        <p class="premium-plan-savings">
          <span class="line-through text-slate-400">${formatPrice(yearlyEquivalent)}</span>
          <span class="text-green-500 font-semibold ml-2">${S.premium.yearlySavings(formatPrice(savings))}</span>
        </p>
      ` : `
        <div class="premium-plan-price">
          <span class="premium-plan-amount">${formatPrice(monthlyPrice)}</span>
          <span class="premium-plan-period">${S.premium.perMonth}</span>
        </div>
        <p class="premium-plan-billing">${S.premium.maxFlexibility}</p>
      `}

      <button onclick="window.__startCheckout('${selectedPlan}')" class="premium-cta-btn" ${checkoutLoading ? 'disabled' : ''}>
        ${checkoutLoading === selectedPlan ? `
          <span class="spinner spinner-sm"></span> ${S.common.processing}
        ` : selectedPlan === 'annual' ? `
          ${S.premium.startFreeTrial}
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
          </svg>
        ` : `
          ${S.premium.subscribeNow}
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
          </svg>
        `}
      </button>
    </div>

    <!-- Payment Methods -->
    <div class="premium-payment-methods mb-6">
      <p class="text-center text-xs text-slate-400 dark:text-slate-500 mb-3">${S.premium.acceptedPayments}</p>
      <div class="flex items-center justify-center gap-3 flex-wrap">
        <!-- Visa -->
        <div class="payment-icon-card" title="Visa">
          <svg viewBox="0 0 48 32" class="payment-icon-svg">
            <rect width="48" height="32" rx="4" fill="#1A1F71"/>
            <path d="M19.5 21h-2.7l1.7-10.5h2.7L19.5 21zm11.2-10.2c-.5-.2-1.4-.4-2.4-.4-2.7 0-4.5 1.4-4.5 3.4 0 1.5 1.4 2.3 2.4 2.8 1 .5 1.4.8 1.4 1.3 0 .7-.8 1-1.6 1-1.1 0-1.6-.2-2.5-.5l-.3-.2-.4 2.2c.6.3 1.8.5 3 .5 2.8 0 4.7-1.4 4.7-3.5 0-1.2-.7-2.1-2.3-2.8-.9-.5-1.5-.8-1.5-1.3 0-.4.5-.9 1.5-.9.9 0 1.5.2 2 .4l.2.1.3-2.1zM35 10.5h-2.1c-.7 0-1.1.2-1.4.8L27.8 21h2.8l.6-1.5h3.5l.3 1.5h2.5L35 10.5zm-3 7.5l1.1-2.8.4-1.1.2 1 .6 2.9h-2.3zM16.3 10.5L13.6 18l-.3-1.4c-.5-1.6-2-3.4-3.8-4.3l2.4 8.7h2.9l4.3-10.5h-2.8z" fill="white"/>
            <path d="M11.5 10.5H7.4l0 .2c3.4.8 5.6 2.9 6.5 5.3l-.9-4.7c-.2-.6-.6-.8-1.5-.8z" fill="#F9A533"/>
          </svg>
        </div>
        <!-- Mastercard -->
        <div class="payment-icon-card" title="Mastercard">
          <svg viewBox="0 0 48 32" class="payment-icon-svg">
            <rect width="48" height="32" rx="4" fill="#252525"/>
            <circle cx="19" cy="16" r="8" fill="#EB001B"/>
            <circle cx="29" cy="16" r="8" fill="#F79E1B"/>
            <path d="M24 10.3a8 8 0 010 11.4 8 8 0 000-11.4z" fill="#FF5F00"/>
          </svg>
        </div>
        <!-- Apple Pay -->
        <div class="payment-icon-card" title="Apple Pay">
          <svg viewBox="0 0 48 32" class="payment-icon-svg">
            <rect width="48" height="32" rx="4" fill="#000"/>
            <path d="M15.2 11.8c-.5.6-1.2 1-2 1-.1-.8.3-1.7.7-2.2.5-.6 1.3-1 2-1 .1.9-.2 1.7-.7 2.2zm.7 1.1c-1.1-.1-2.1.6-2.6.6s-1.4-.6-2.3-.6c-1.2 0-2.3.7-2.9 1.8-1.2 2.1-.3 5.3.9 7 .6.8 1.3 1.8 2.2 1.7.9 0 1.2-.6 2.3-.6 1 0 1.3.6 2.3.6.9 0 1.6-.9 2.2-1.7.7-1 .9-1.9 1-2-.1 0-1.8-.7-1.8-2.8 0-1.7 1.4-2.5 1.5-2.6-.8-1.2-2.1-1.4-2.6-1.4h-.2z" fill="white"/>
            <path d="M25.4 10.8c1.4 0 2.3.9 2.3 2.3 0 1.4-1 2.3-2.4 2.3h-1.5v2.4h-1.1v-7h2.7zm-1.6 3.7h1.3c1 0 1.5-.5 1.5-1.4s-.5-1.4-1.5-1.4h-1.3v2.8zm4.1 1.2c0-.9.7-1.5 1.9-1.5l1.4.1v-.4c0-.6-.4-1-1.2-1-.7 0-1.1.3-1.2.7h-1c0-.9.9-1.6 2.2-1.6 1.4 0 2.2.7 2.2 1.9v3.9h-1v-.9c-.3.6-1 1-1.7 1-1.1 0-1.8-.7-1.8-1.6l.2-.6zm3.3-.4v-.4l-1.2.1c-.7 0-1 .3-1 .8 0 .4.4.8 1 .8.7 0 1.2-.5 1.2-1.3zm2 3.3v-.9c.1 0 .3 0 .4 0 .5 0 .8-.2 1-.8l.1-.2-2-5.6h1.2l1.4 4.5 1.4-4.5h1.1l-2.1 5.9c-.5 1.3-1 1.7-2.1 1.7-.1 0-.3 0-.4-.1z" fill="white"/>
          </svg>
        </div>
        <!-- Google Pay -->
        <div class="payment-icon-card" title="Google Pay">
          <svg viewBox="0 0 48 32" class="payment-icon-svg">
            <rect width="48" height="32" rx="4" fill="#fff" stroke="#E5E7EB" stroke-width="1"/>
            <path d="M23.8 16.6v2.6h-.8v-6.4h2.2c.5 0 1 .2 1.4.5.4.4.6.8.6 1.3 0 .5-.2 1-.6 1.3-.4.4-.8.5-1.4.5h-1.4v.2zm0-3v2.1h1.4c.4 0 .7-.1.9-.3.3-.2.4-.5.4-.8 0-.3-.1-.6-.4-.8-.2-.2-.5-.3-.9-.3h-1.4v.1z" fill="#3C4043"/>
            <path d="M29.2 14.2c.6 0 1.1.2 1.5.5.4.3.6.8.6 1.4v2.8h-.8v-.6c-.3.5-.8.8-1.4.8-.5 0-.9-.1-1.2-.4-.3-.3-.5-.6-.5-1 0-.4.2-.8.5-1 .3-.3.8-.4 1.4-.4.5 0 .9.1 1.2.3v-.2c0-.3-.1-.6-.3-.8-.2-.2-.5-.3-.9-.3-.5 0-.9.2-1.1.6l-.7-.4c.4-.5.9-.8 1.7-.8v.5zm-1 3.3c0 .2.1.4.3.5.2.1.4.2.7.2.4 0 .7-.1 1-.4.3-.3.4-.6.4-.9-.3-.2-.7-.3-1.1-.3-.4 0-.7.1-.9.3-.2.2-.3.4-.3.6h-.1z" fill="#3C4043"/>
            <path d="M35 14.3l-2.7 6.2h-.8l1-2.2-1.8-4h.9l1.3 3.1 1.3-3.1h.8z" fill="#3C4043"/>
            <path d="M20.7 15.8c0-.2 0-.5-.1-.7h-3.3v1.4h1.9c-.1.5-.3.8-.7 1.1v.9h1.1c.7-.6 1.1-1.5 1.1-2.7z" fill="#4285F4"/>
            <path d="M17.3 18.4c.9 0 1.7-.3 2.3-.8l-1.1-.9c-.3.2-.7.3-1.2.3-.9 0-1.7-.6-2-1.5h-1.1v.9c.6 1.2 1.8 2 3.1 2z" fill="#34A853"/>
            <path d="M15.3 15.5c-.1-.3-.2-.6-.2-.9s.1-.6.2-.9v-.9h-1.1c-.2.5-.4 1-.4 1.5s.1 1 .4 1.5l1.1-.3z" fill="#FBBC05"/>
            <path d="M17.3 12.2c.5 0 1 .2 1.3.5l1-.9c-.6-.6-1.4-.9-2.3-.9-1.3 0-2.5.8-3.1 2l1.1.9c.3-.9 1.1-1.6 2-1.6z" fill="#EA4335"/>
          </svg>
        </div>
        <!-- Débito Direto SEPA -->
        <div class="payment-icon-card" style="width:auto;min-width:52px;padding:0 8px;" title="Débito Direto SEPA">
          <svg viewBox="0 0 90 32" class="payment-icon-svg" style="width:auto;height:34px;">
            <rect width="90" height="32" rx="4" fill="#1E3A5F"/>
            <path d="M10 10.5h3v8h5v2.5H10V10.5z" fill="white" opacity="0.3"/>
            <path d="M12.5 11l3.5 2v3l-3.5 2-3.5-2v-3l3.5-2z" fill="white" opacity="0.5"/>
            <rect x="9" y="19" width="7" height="1" rx=".5" fill="white" opacity="0.4"/>
            <text x="21" y="14.5" font-family="system-ui,sans-serif" font-size="6.5" font-weight="600" fill="white">Débito</text>
            <text x="21" y="22" font-family="system-ui,sans-serif" font-size="6.5" font-weight="600" fill="white">Direto</text>
            <rect x="68" y="11" width="16" height="10" rx="2" fill="white" opacity="0.15"/>
            <path d="M73 14h6M73 17h4" stroke="white" stroke-width="1" stroke-linecap="round" opacity="0.5"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- Trust Badges -->
    <div class="premium-trust-badges">
      <div class="premium-trust-badge">
        <svg class="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
        </svg>
        <span>${S.premium.securePayment.replace(' ', '<br>')}</span>
      </div>
      <div class="premium-trust-badge">
        <svg class="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
        </svg>
        <span>${S.premium.cancelAnytime.replace(' ', '<br>')}</span>
      </div>
    </div>

    <!-- Stripe Badge -->
    <div class="flex justify-center mb-8">
      <svg class="h-7 opacity-50" viewBox="0 0 150 34" xmlns="http://www.w3.org/2000/svg">
        <path class="fill-slate-400 dark:fill-slate-500" d="M146,0H3.73A3.73,3.73,0,0,0,0,3.73V30.27A3.73,3.73,0,0,0,3.73,34H146a4,4,0,0,0,4-4V4A4,4,0,0,0,146,0Zm3,30a3,3,0,0,1-3,3H3.73A2.74,2.74,0,0,1,1,30.27V3.73A2.74,2.74,0,0,1,3.73,1H146a3,3,0,0,1,3,3Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M17.07,11.24h-4.3V22h1.92V17.84h2.38c2.4,0,3.9-1.16,3.9-3.3S19.47,11.24,17.07,11.24Zm-.1,5H14.69v-3.3H17c1.38,0,2.11.59,2.11,1.65S18.35,16.19,17,16.19Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M25.1,14a3.77,3.77,0,0,0-3.8,4.09,3.81,3.81,0,1,0,7.59,0A3.76,3.76,0,0,0,25.1,14Zm0,6.67c-1.22,0-2-1-2-2.58s.76-2.58,2-2.58,2,1,2,2.58S26.31,20.66,25.1,20.66Z"/>
        <polygon class="fill-slate-400 dark:fill-slate-500" points="36.78 19.35 35.37 14.13 33.89 14.13 32.49 19.35 31.07 14.13 29.22 14.13 31.59 22.01 33.15 22.01 34.59 16.85 36.03 22.01 37.59 22.01 39.96 14.13 38.18 14.13 36.78 19.35"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M44,14a3.83,3.83,0,0,0-3.75,4.09,3.79,3.79,0,0,0,3.83,4.09A3.47,3.47,0,0,0,47.49,20L46,19.38a1.78,1.78,0,0,1-1.83,1.26A2.12,2.12,0,0,1,42,18.47h5.52v-.6C47.54,15.71,46.32,14,44,14Zm-1.93,3.13A1.92,1.92,0,0,1,44,15.5a1.56,1.56,0,0,1,1.69,1.62Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M50.69,15.3V14.13h-1.8V22h1.8V17.87a1.89,1.89,0,0,1,2-2,4.68,4.68,0,0,1,.66,0v-1.8c-.14,0-.3,0-.51,0A2.29,2.29,0,0,0,50.69,15.3Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M57.48,14a3.83,3.83,0,0,0-3.75,4.09,3.79,3.79,0,0,0,3.83,4.09A3.47,3.47,0,0,0,60.93,20l-1.54-.59a1.78,1.78,0,0,1-1.83,1.26,2.12,2.12,0,0,1-2.1-2.17H61v-.6C61,15.71,59.76,14,57.48,14Zm-1.93,3.13a1.92,1.92,0,0,1,1.92-1.62,1.56,1.56,0,0,1,1.69,1.62Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M67.56,15a2.85,2.85,0,0,0-2.26-1c-2.21,0-3.47,1.85-3.47,4.09s1.26,4.09,3.47,4.09a2.82,2.82,0,0,0,2.26-1V22h1.8V11.24h-1.8Zm0,3.35a2,2,0,0,1-2,2.28c-1.31,0-2-1-2-2.52s.7-2.52,2-2.52c1.11,0,2,.81,2,2.29Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M79.31,14A2.88,2.88,0,0,0,77,15V11.24h-1.8V22H77v-.83a2.86,2.86,0,0,0,2.27,1c2.2,0,3.46-1.86,3.46-4.09S81.51,14,79.31,14ZM79,20.6a2,2,0,0,1-2-2.28v-.47c0-1.48.84-2.29,2-2.29,1.3,0,2,1,2,2.52S80.25,20.6,79,20.6Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M86.93,19.66,85,14.13H83.1L86,21.72l-.3.74a1,1,0,0,1-1.14.79,4.12,4.12,0,0,1-.6,0v1.51a4.62,4.62,0,0,0,.73.05,2.67,2.67,0,0,0,2.78-2l3.24-8.62H88.82Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M125,12.43a3,3,0,0,0-2.13.87l-.14-.69h-2.39V25.53l2.72-.59V21.81a3,3,0,0,0,1.93.7c1.94,0,3.72-1.59,3.72-5.11C128.71,14.18,126.91,12.43,125,12.43Zm-.65,7.63a1.61,1.61,0,0,1-1.28-.52l0-4.11a1.64,1.64,0,0,1,1.3-.55c1,0,1.68,1.13,1.68,2.58S125.36,20.06,124.35,20.06Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M133.73,12.43c-2.62,0-4.21,2.26-4.21,5.11,0,3.37,1.88,5.08,4.56,5.08a6.12,6.12,0,0,0,3-.73V19.64a5.79,5.79,0,0,1-2.7.62c-1.08,0-2-.39-2.14-1.7h5.38c0-.15,0-.74,0-1C137.71,14.69,136.35,12.43,133.73,12.43Zm-1.47,4.07c0-1.26.77-1.79,1.45-1.79s1.4.53,1.4,1.79Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M113,13.36l-.17-.82h-2.32v9.71h2.68V15.67a1.87,1.87,0,0,1,2.05-.58V12.54A1.8,1.8,0,0,0,113,13.36Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M99.46,15.46c0-.44.36-.61.93-.61a5.9,5.9,0,0,1,2.7.72V12.94a7,7,0,0,0-2.7-.51c-2.21,0-3.68,1.18-3.68,3.16,0,3.1,4.14,2.6,4.14,3.93,0,.52-.44.69-1,.69a6.78,6.78,0,0,1-3-.9V22a7.38,7.38,0,0,0,3,.64c2.26,0,3.82-1.15,3.82-3.16C103.62,16.12,99.46,16.72,99.46,15.46Z"/>
        <path class="fill-slate-400 dark:fill-slate-500" d="M107.28,10.24l-2.65.58v8.93a2.77,2.77,0,0,0,2.82,2.87,4.16,4.16,0,0,0,1.91-.37V20c-.35.15-2.06.66-2.06-1V15h2.06V12.66h-2.06Z"/>
        <polygon class="fill-slate-400 dark:fill-slate-500" points="116.25 11.7 118.98 11.13 118.98 8.97 116.25 9.54 116.25 11.7"/>
        <rect class="fill-slate-400 dark:fill-slate-500" x="116.25" y="12.61" width="2.73" height="9.64"/>
      </svg>
    </div>

    <!-- FAQ Section -->
    <div class="premium-section-title">${S.premium.faq}</div>

    <div class="premium-faq">
      <div class="premium-faq-item" onclick="window.__toggleFaq(0)">
        <div class="premium-faq-question">
          <span>${S.premium.faqCancelQ}</span>
          <svg id="faq-icon-0" class="w-5 h-5 text-slate-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
        <div id="faq-0" class="premium-faq-answer" style="max-height: 0px;">
          <p>${S.premium.faqCancelA}</p>
        </div>
      </div>

      <div class="premium-faq-item" onclick="window.__toggleFaq(1)">
        <div class="premium-faq-question">
          <span>${S.premium.faqSecurityQ}</span>
          <svg id="faq-icon-1" class="w-5 h-5 text-slate-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
        <div id="faq-1" class="premium-faq-answer" style="max-height: 0px;">
          <p>${S.premium.faqSecurityA}</p>
        </div>
      </div>

      <div class="premium-faq-item" onclick="window.__toggleFaq(2)">
        <div class="premium-faq-question">
          <span>${S.premium.faqCancelDataQ}</span>
          <svg id="faq-icon-2" class="w-5 h-5 text-slate-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
        <div id="faq-2" class="premium-faq-answer" style="max-height: 0px;">
          <p>${S.premium.faqCancelDataA}</p>
        </div>
      </div>

      <div class="premium-faq-item" onclick="window.__toggleFaq(3)">
        <div class="premium-faq-question">
          <span>${S.premium.faqSharedQ}</span>
          <svg id="faq-icon-3" class="w-5 h-5 text-slate-400 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
          </svg>
        </div>
        <div id="faq-3" class="premium-faq-answer" style="max-height: 0px;">
          <p>${S.premium.faqSharedA}</p>
        </div>
      </div>
    </div>

    <!-- Legal Footer -->
    <div class="premium-legal">
      <p>${S.premium.legalFooter}</p>
      <div class="premium-legal-links">
        <a href="https://elios.pt/termos" target="_blank">${S.premium.termsOfUse}</a>
        <span>|</span>
        <a href="https://elios.pt/privacidade" target="_blank">${S.premium.privacy}</a>
      </div>
    </div>
  `
}

export function renderPremium() {
  const fromApp = sessionStorage.getItem('elios_from_app')

  window.__startCheckout = startCheckout
  window.__openBillingPortal = openBillingPortal
  window.__selectPlan = selectPlan
  window.__toggleFaq = toggleFaq

  // Close handler for "from app" mode
  window.__closePremiumFromApp = () => {
    const app = document.getElementById('app')
    app.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6">
        <div class="text-center max-w-sm">
          <div class="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg class="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-2">Pode fechar esta janela</h2>
          <p class="text-slate-500 dark:text-slate-400">Volte a app Elios para continuar.</p>
        </div>
      </div>
    `
  }

  // Hide tab bar when coming from mobile app
  if (fromApp) {
    document.body.classList.remove('has-tab-bar')
    const tabBar = document.getElementById('mobile-tab-bar')
    if (tabBar) tabBar.style.display = 'none'
  }

  setTimeout(function() { loadPremiumStatus() }, 100)

  if (fromApp) {
    // Minimal "from app" mode - no full navigation
    return `
      <div class="app-layout bg-mesh">
        <header class="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-700 safe-area-top" style="position: sticky; top: 0; z-index: 50;">
          <div class="flex items-center justify-between px-4 py-3 max-w-3xl mx-auto">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
              </div>
              <span class="font-bold text-slate-900 dark:text-white">Elios</span>
            </div>
            <button onclick="window.__closePremiumFromApp()" class="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
              Fechar
            </button>
          </div>
        </header>

        <main class="app-main">
          <div id="premium-content" class="content-container" style="max-width: 540px;">
            <div class="flex items-center justify-center py-20">
              <span class="spinner"></span>
            </div>
          </div>
        </main>
      </div>
    `
  }

  // Normal full-app mode
  return `
    <div class="app-layout bg-mesh">
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'premium' })}
      </div>

      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.premium.title}</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <main class="app-main">
        <div id="premium-content" class="content-container" style="max-width: 540px;">
          <div class="flex items-center justify-center py-20">
            <span class="spinner"></span>
          </div>
        </div>
      </main>
    </div>
  `
}
