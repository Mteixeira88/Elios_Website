/**
 * Dashboard Page - Modern redesign
 */
console.log('dashboard.js loaded - change 63')

import { S } from '../lib/strings.js'
import { getUser, setFamily } from '../lib/store.js'
import { getDadosHome, getDadosPessoais, updateUser, getPartilha, getContactosEmergencia, api, getMinutasGeradas, getBalanco, getAcordoStatus } from '../lib/api.js'
import { EliosLogo, IconCalendar, IconWallet, IconStar, IconSettings, IconFamily, Input, Select, Button, Textarea } from '../components/ui.js'
import { Modal, showModal, hideModal } from '../components/modal.js'
import { DesktopNav } from '../components/navigation.js'
import { getEventHexColor, getEventColor } from '../components/calendar.js'
import { getMedicoFamilia, updateCrianca, addCrianca, saveMedicoFamilia } from '../lib/api.js'
import { getFamily } from '../lib/store.js'

// Helper to get first name only
function firstNameOf(fullName) {
  if (!fullName) return ''
  return fullName.trim().split(/\s+/)[0]
}

// Time-based greeting
function getTimeGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return S.dashboard.goodMorning
  if (hour < 20) return S.dashboard.goodAfternoon
  return S.dashboard.goodEvening
}

// Child avatar colors by index
const CHILD_COLORS = ['#3B82F6', '#F97316', '#22C55E', '#8B5CF6', '#EF4444']

// Blood type options
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

/**
 * Format event time for dashboard display
 * Returns "HH:MM - HH:MM" for same-day events, or "Dia Todo" if spanning full days
 */
function formatEventTime(dataInicio, dataFim) {
  if (!dataInicio) return ''
  const start = new Date(dataInicio.replace(' ', 'T'))
  const timeFmt = (d) => d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })

  if (!dataFim) return timeFmt(start)

  const end = new Date(dataFim.replace(' ', 'T'))
  const sameDay = start.toDateString() === end.toDateString()

  // Check if it's a full-day event (00:00 to 23:59 or next day 00:00)
  const startMidnight = start.getHours() === 0 && start.getMinutes() === 0
  const endMidnight = end.getHours() === 0 && end.getMinutes() === 0
  const endNearMidnight = end.getHours() === 23 && end.getMinutes() === 59

  if (startMidnight && (endMidnight || endNearMidnight)) return S.common.allDay
  if (!sameDay) return S.common.allDay

  return `${timeFmt(start)} - ${timeFmt(end)}`
}

/**
 * Get status config for minuta card (matches minutas.js getStatusConfig)
 */
function getMinutaStatusConfig(minuta) {
  const badgeMap = {
    green: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
    orange: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
  }
  if (minuta.pode_upload) {
    return { label: S.dashboard.minutaSignatureNeeded, badgeClasses: badgeMap.red, bgClass: 'bg-red-100 dark:bg-red-500/20', textClass: 'text-red-600 dark:text-red-400',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>` }
  }
  if (minuta.aguarda_segunda_assinatura) {
    return { label: S.dashboard.minutaAwaiting2nd, badgeClasses: badgeMap.yellow, bgClass: 'bg-yellow-100 dark:bg-yellow-500/20', textClass: 'text-yellow-600 dark:text-yellow-400',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` }
  }
  if (minuta.status === 'pendente_assinatura') {
    return { label: S.dashboard.minutaPendingSignature, badgeClasses: badgeMap.orange, bgClass: 'bg-orange-100 dark:bg-orange-500/20', textClass: 'text-orange-600 dark:text-orange-400',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>` }
  }
  return { label: S.dashboard.minutaVerified, badgeClasses: badgeMap.green, bgClass: 'bg-green-100 dark:bg-green-500/20', textClass: 'text-green-600 dark:text-green-400',
    icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>` }
}

/**
 * Render Acordo Parental card for dashboard
 */
function renderAcordoCard(acordoStatus, isPremium) {
  if (!acordoStatus || !acordoStatus.success) return ''

  const statusLabels = {
    draft: S.acordo.statusDraft,
    pending_partner: S.acordo.statusPendingPartner,
    negotiating: S.acordo.statusNegotiating,
    ready_to_sign: S.acordo.statusReadyToSign,
    confirmed: S.acordo.statusConfirmed,
    certified: S.acordo.statusCertified
  }

  // Certified agreement — green seal
  if (acordoStatus.has_certified) {
    const date = acordoStatus.certified_date
      ? new Date(acordoStatus.certified_date.replace(' ', 'T')).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })
      : ''
    return `
      <div class="dash-area-acordo">
        <div class="dash-section">
          <div class="section-header-dash">
            <span class="section-title-dash">${S.acordo.title}</span>
            <button onclick="window.location.hash='/acordo'" class="section-add-text-btn">
              <span>${S.common.viewAll}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
          <div class="card card-sm cursor-pointer" onclick="window.location.hash='/acordo'">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 bg-green-100 dark:bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-medium text-slate-900 dark:text-white text-sm">${S.acordo.certifiedSeal}</p>
                <div class="flex items-center gap-2 mt-1">
                  <span class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300">${S.acordo.statusCertified}</span>
                  ${date ? `<span class="text-[10px] text-slate-400 dark:text-slate-500">${date}</span>` : ''}
                </div>
              </div>
              <svg class="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    `
  }

  // Active agreement in progress
  if (acordoStatus.has_active) {
    const statusLabel = statusLabels[acordoStatus.status] || acordoStatus.status
    const statusColor = acordoStatus.status === 'ready_to_sign' || acordoStatus.status === 'confirmed'
      ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300'
      : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300'
    const iconColor = acordoStatus.status === 'ready_to_sign' || acordoStatus.status === 'confirmed'
      ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400'
      : 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400'
    return `
      <div class="dash-area-acordo">
        <div class="dash-section">
          <div class="section-header-dash">
            <span class="section-title-dash">${S.acordo.title}</span>
            <button onclick="window.location.hash='/acordo'" class="section-add-text-btn">
              <span>${S.acordo.continueAcordo}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
          <div class="card card-sm cursor-pointer" onclick="window.location.hash='/acordo'">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 ${iconColor} rounded-lg flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-medium text-slate-900 dark:text-white text-sm">${S.acordo.title}</p>
                <div class="flex items-center gap-2 mt-1">
                  <span class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-full ${statusColor}">${statusLabel}</span>
                </div>
              </div>
              <svg class="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    `
  }

  // Existing stored agreement (free feature)
  if (acordoStatus.has_existing_stored) {
    return `
      <div class="dash-area-acordo">
        <div class="dash-section">
          <div class="section-header-dash">
            <span class="section-title-dash">${S.acordo.title}</span>
            <button onclick="window.location.hash='/acordo'" class="section-add-text-btn">
              <span>${S.common.viewAll}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>
          <div class="card card-sm cursor-pointer" onclick="window.location.hash='/acordo'">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 bg-green-100 dark:bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg class="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-medium text-slate-900 dark:text-white text-sm">${S.acordo.existingTitle}</p>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">${acordoStatus.existing_stored_name || ''}</p>
              </div>
              <svg class="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    `
  }

  // No agreement — show empty state card linking to acordo page
  return `
    <div class="dash-area-acordo">
      <div class="dash-section">
        <div class="section-header-dash">
          <span class="section-title-dash">${S.acordo.title}</span>
        </div>
        <div class="card card-sm cursor-pointer" onclick="window.location.hash='/acordo'" style="border: 1px dashed #CBD5E1;">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-slate-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-medium text-slate-900 dark:text-white text-sm">${S.acordo.title}</p>
              <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">${S.acordo.subtitle}</p>
            </div>
            <svg class="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  `
}

// Track partner status globally for navigation
let hasPartnerConnected = false
// Cache children for click handlers
let childrenCache = []
// Cache emergency contacts
let contactosEmergenciaCache = []
// Cache minutas geradas
let minutasGeradasCache = []
// Cache next event for detail modal
let nextEventCache = null

/**
 * Calculate age from date of birth
 */
function calculateAge(dateString) {
  if (!dateString) return null
  const today = new Date()
  const birthDate = new Date(dateString)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

/**
 * Format date for display
 */
function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * Show child detail modal (same as family page)
 */
async function showChildDetailDashboard(child) {
  if (!child) return

  // Load medico data
  let medico = null
  try {
    const response = await getMedicoFamilia(child.id)
    if (response.success && response.medico) {
      medico = response.medico
    }
  } catch (e) {
    console.error('Error loading medico:', e)
  }

  const age = calculateAge(child.data_nascimento)
  const hasHealthData = child.tipo_sangue || child.peso || child.altura
  const hasMedicoData = medico && (medico.nome_medico || medico.centro_saude || medico.telefone || medico.notas)

  const modalContent = `
    <div class="child-detail-view">
      <!-- Profile Header -->
      <div class="child-profile-header">
        <div class="child-avatar">
          <span class="child-avatar-letter">${(child.nome || 'C').charAt(0).toUpperCase()}</span>
        </div>
        <h2 class="child-profile-name">${child.nome}</h2>
        ${age !== null ? `<p class="child-profile-age">${age} anos</p>` : ''}
      </div>

      <!-- Identification Card -->
      <div class="detail-card">
        <div class="detail-card-header">
          <svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/>
            <path d="M6 10h2v2H6zm0 4h8v2H6zm10 0h2v2h-2zm-6-4h8v2h-8z"/>
          </svg>
          <span>${S.dashboard.identification}</span>
        </div>
        <div class="detail-card-content">
          ${child.cc ? `
            <div class="detail-row">
              <span class="detail-label">${S.dashboard.citizenCard}</span>
              <span class="detail-value">${child.cc}</span>
            </div>
          ` : ''}
          ${child.nif ? `
            <div class="detail-row">
              <span class="detail-label">${S.dashboard.nif}</span>
              <span class="detail-value">${child.nif}</span>
            </div>
          ` : ''}
          ${child.sns ? `
            <div class="detail-row">
              <span class="detail-label">${S.dashboard.snsNumber}</span>
              <span class="detail-value">${child.sns}</span>
            </div>
          ` : ''}
          ${child.niss ? `
            <div class="detail-row">
              <span class="detail-label">${S.dashboard.niss}</span>
              <span class="detail-value">${child.niss}</span>
            </div>
          ` : ''}
          ${child.data_nascimento ? `
            <div class="detail-row">
              <span class="detail-label">${S.dashboard.birthDate}</span>
              <span class="detail-value">${formatDate(child.data_nascimento)}</span>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- Health Card (if has data) -->
      ${hasHealthData ? `
        <div class="detail-card">
          <div class="detail-card-header">
            <svg class="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            <span>${S.dashboard.health}</span>
          </div>
          <div class="detail-card-content">
            ${child.tipo_sangue ? `
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.bloodType}</span>
                <span class="detail-value font-bold text-red-500">${child.tipo_sangue}</span>
              </div>
            ` : ''}
            ${child.peso ? `
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.weight}</span>
                <span class="detail-value">${child.peso} kg</span>
              </div>
            ` : ''}
            ${child.altura ? `
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.height}</span>
                <span class="detail-value">${child.altura} cm</span>
              </div>
            ` : ''}
          </div>
        </div>
      ` : ''}

      <!-- Doctor Card (if has data) -->
      ${hasMedicoData ? `
        <div class="detail-card">
          <div class="detail-card-header">
            <svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
            <span>${S.dashboard.familyDoctor}</span>
          </div>
          <div class="detail-card-content">
            ${medico.nome_medico ? `
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.doctorName}</span>
                <span class="detail-value">${medico.nome_medico}</span>
              </div>
            ` : ''}
            ${medico.centro_saude ? `
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.healthCenter}</span>
                <span class="detail-value">${medico.centro_saude}</span>
              </div>
            ` : ''}
            ${medico.telefone ? `
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.phone}</span>
                <span class="detail-value">
                  <a href="tel:${medico.telefone.replace(/\s/g, '')}" class="text-blue-500 hover:underline">
                    ${medico.telefone}
                  </a>
                </span>
              </div>
            ` : ''}
            ${medico.notas ? `
              <div class="detail-row flex-col items-start">
                <span class="detail-label mb-1">${S.dashboard.notes}</span>
                <span class="detail-value text-sm">${medico.notas}</span>
              </div>
            ` : ''}
          </div>
        </div>
      ` : ''}

      <!-- Health Notes -->
      ${child.notas_saude ? `
        <div class="detail-card">
          <div class="detail-card-header">
            <svg class="w-5 h-5 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>
            </svg>
            <span>${S.dashboard.healthNotes}</span>
          </div>
          <div class="detail-card-content">
            <p class="text-slate-700 dark:text-slate-300 text-sm whitespace-pre-wrap">${child.notas_saude}</p>
          </div>
        </div>
      ` : ''}
    </div>
  `

  const modalHtml = Modal({
    id: 'child-detail-modal-dash',
    title: child.nome,
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('child-detail-modal-dash')" },
      {
        text: S.common.edit,
        variant: 'primary',
        onclick: `window.hideModal('child-detail-modal-dash'); window.__editChildDash(${child.id})`,
        type: 'button'
      }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('child-detail-modal-dash')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('child-detail-modal-dash')
}

/**
 * Show child edit modal on dashboard
 */
async function showChildEditModal(child) {
  if (!child) return

  const family = getFamily()
  const isPremium = family?.isPremium || false

  // Load medico data
  let medico = null
  try {
    const response = await getMedicoFamilia(child.id)
    if (response.success && response.medico) {
      medico = response.medico
    }
  } catch (e) {
    console.error('Error loading medico:', e)
  }

  const modalContent = `
    <form id="child-form-dash" class="space-y-6">
      <!-- Section: Dados Obrigatorios -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.requiredData}</h4>
        <div class="space-y-4">
          ${Input({ name: 'nome', label: S.dashboard.fullName, value: child?.nome || '', required: true, placeholder: S.dashboard.fullNameExample })}
          ${Input({ name: 'data_nascimento', label: S.dashboard.birthDateLabel, type: 'date', value: child?.data_nascimento || '' })}
          ${Input({ name: 'cc', label: S.dashboard.ccLabel, value: child?.cc || '', required: true, placeholder: S.dashboard.ccExample, maxlength: 8 })}
        </div>
      </div>

      <!-- Section: Identificacao Adicional -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.additionalId}</h4>
        <div class="space-y-4">
          ${Input({ name: 'nif', label: S.dashboard.nifLabel, value: child?.nif || '', placeholder: S.dashboard.nifExample, maxlength: 9 })}
          ${Input({ name: 'sns', label: S.dashboard.snsLabel, value: child?.sns || '', placeholder: S.dashboard.snsExample, maxlength: 9, minlength: 9, pattern: '\\d{9}' })}
          ${Input({ name: 'niss', label: S.dashboard.nissLabel, value: child?.niss || '', placeholder: S.dashboard.nissExample, maxlength: 11, minlength: 11, pattern: '\\d{11}' })}
        </div>
      </div>

      <!-- Section: Medico de Familia -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.familyDoctor}</h4>
        <div class="space-y-4">
          ${Input({ name: 'medico_nome', label: S.dashboard.doctorNameLabel, value: medico?.nome_medico || '', placeholder: S.dashboard.doctorNameExample })}
          ${Input({ name: 'medico_centro', label: S.dashboard.healthCenterLabel, value: medico?.centro_saude || '', placeholder: S.dashboard.healthCenterExample })}
          ${Input({ name: 'medico_telefone', label: S.dashboard.phoneLabel, value: medico?.telefone || '', placeholder: S.dashboard.phoneExample, type: 'tel', maxlength: 9 })}
          <div class="space-y-1">
            <label class="label">${S.dashboard.doctorNotesLabel}</label>
            <textarea name="medico_notas" rows="2" class="input w-full" placeholder="${S.dashboard.doctorNotesPlaceholder}">${medico?.notas || ''}</textarea>
          </div>
        </div>
      </div>

      <!-- Section: Saude & Biometria (Premium) -->
      <div class="form-section ${!isPremium ? 'opacity-60' : ''}">
        <h4 class="form-section-title">
          <span class="flex items-center gap-2">
            ${S.dashboard.healthBiometrics}
            ${!isPremium ? `<span class="premium-badge">${S.common.premium.toUpperCase()}</span>` : ''}
          </span>
        </h4>
        <div class="space-y-4">
          <div class="space-y-1">
            <label class="label">${S.dashboard.bloodType}</label>
            <select name="tipo_sangue" class="input w-full" ${!isPremium ? 'disabled' : ''}>
              <option value="">${S.dashboard.selectBloodType}</option>
              ${BLOOD_TYPES.map(t => `<option value="${t}" ${child?.tipo_sangue === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            ${Input({ name: 'peso', label: `${S.dashboard.weight} (kg)`, value: child?.peso || '', placeholder: 'Ex: 25.5', type: 'number', disabled: !isPremium })}
            ${Input({ name: 'altura', label: `${S.dashboard.height} (cm)`, value: child?.altura || '', placeholder: 'Ex: 120', type: 'number', disabled: !isPremium })}
          </div>
        </div>
      </div>

      <!-- Section: Notas de Saude -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.healthNotes}</h4>
        <div class="space-y-1">
          <textarea name="notas_saude" rows="3" class="input w-full" placeholder="${S.dashboard.healthNotesPlaceholder}">${child?.notas_saude || ''}</textarea>
        </div>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'child-edit-modal-dash',
    title: S.dashboard.editChild,
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('child-edit-modal-dash')" },
      { text: S.common.save, variant: 'primary', onclick: `window.__saveChildDash(${child.id})`, type: 'button' }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('child-edit-modal-dash')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('child-edit-modal-dash')
}

/**
 * Save child from dashboard edit modal
 */
async function saveChildFromDashboard(childId) {
  const form = document.getElementById('child-form-dash')
  if (!form) return

  const formData = new FormData(form)
  const family = getFamily()
  const isPremium = family?.isPremium || false

  const data = {
    nome: formData.get('nome'),
    data_nascimento: formData.get('data_nascimento'),
    cc: formData.get('cc'),
    nif: formData.get('nif'),
    sns: formData.get('sns'),
    niss: formData.get('niss'),
    notas_saude: formData.get('notas_saude')
  }

  // Validate field lengths
  if (data.cc && data.cc.length !== 8) {
    alert(S.dashboard.ccLength)
    return
  }
  if (data.nif && data.nif.length !== 9) {
    alert(S.dashboard.nifLength)
    return
  }
  if (data.sns && data.sns.length !== 9) {
    alert(S.dashboard.snsLength)
    return
  }
  if (data.niss && data.niss.length !== 11) {
    alert(S.dashboard.nissLength)
    return
  }

  if (isPremium) {
    data.tipo_sangue = formData.get('tipo_sangue') || ''
    data.peso = formData.get('peso') || ''
    data.altura = formData.get('altura') || ''
  }

  const medicoData = {
    nome_medico: formData.get('medico_nome') || '',
    centro_saude: formData.get('medico_centro') || '',
    telefone: formData.get('medico_telefone') || '',
    notas: formData.get('medico_notas') || ''
  }

  const hasMedicoData = medicoData.nome_medico || medicoData.centro_saude || medicoData.telefone || medicoData.notas

  // Validate medico phone length
  if (medicoData.telefone && medicoData.telefone.length !== 9) {
    alert(S.dashboard.phoneLength)
    return
  }

  try {
    const response = await updateCrianca(childId, data)

    if (response.success) {
      if (hasMedicoData) {
        await saveMedicoFamilia({ crianca_id: childId, ...medicoData })
      }
      hideModal('child-edit-modal-dash')
      // Reload dashboard data
      await loadDashboardData()
    } else {
      alert(response.error || S.common.errorSave)
    }
  } catch (e) {
    console.error('Error saving child:', e)
    alert(S.dashboard.errorSaveChild)
  }
}

/**
 * Show add child modal on dashboard
 */
async function showAddChildModal() {
  const family = getFamily()
  const isPremium = family?.isPremium || false

  const modalContent = `
    <form id="child-form-dash" class="space-y-6">
      <!-- Section: Dados Obrigatorios -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.requiredData}</h4>
        <div class="space-y-4">
          ${Input({ name: 'nome', label: S.dashboard.fullName, value: '', required: true, placeholder: S.dashboard.fullNameExample })}
          ${Input({ name: 'data_nascimento', label: S.dashboard.birthDateLabel, type: 'date', value: '' })}
          ${Input({ name: 'cc', label: S.dashboard.ccLabel, value: '', required: true, placeholder: S.dashboard.ccExample, maxlength: 8 })}
        </div>
      </div>

      <!-- Section: Identificacao Adicional -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.additionalId}</h4>
        <div class="space-y-4">
          ${Input({ name: 'nif', label: S.dashboard.nifLabel, value: '', placeholder: S.dashboard.nifExample, maxlength: 9 })}
          ${Input({ name: 'sns', label: S.dashboard.snsLabel, value: '', placeholder: S.dashboard.snsExample, maxlength: 9, minlength: 9, pattern: '\\d{9}' })}
          ${Input({ name: 'niss', label: S.dashboard.nissLabel, value: '', placeholder: S.dashboard.nissExample, maxlength: 11, minlength: 11, pattern: '\\d{11}' })}
        </div>
      </div>

      <!-- Section: Notas de Saude -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.healthNotes}</h4>
        <div class="space-y-1">
          <textarea name="notas_saude" rows="3" class="input w-full" placeholder="${S.dashboard.healthNotesPlaceholder}"></textarea>
        </div>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'child-add-modal-dash',
    title: S.dashboard.addChild,
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('child-add-modal-dash')" },
      { text: S.common.save, variant: 'primary', onclick: `window.__saveNewChildDash()`, type: 'button' }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('child-add-modal-dash')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('child-add-modal-dash')
}

/**
 * Save new child from dashboard
 */
async function saveNewChildFromDashboard() {
  const form = document.getElementById('child-form-dash')
  if (!form) return

  const formData = new FormData(form)

  const data = {
    nome: formData.get('nome'),
    data_nascimento: formData.get('data_nascimento'),
    cc: formData.get('cc'),
    nif: formData.get('nif'),
    sns: formData.get('sns'),
    niss: formData.get('niss'),
    notas_saude: formData.get('notas_saude')
  }

  if (!data.nome || !data.cc) {
    alert(S.dashboard.nameAndCCRequired)
    return
  }

  // Validate field lengths
  if (data.cc && data.cc.length !== 8) {
    alert(S.dashboard.ccLength)
    return
  }
  if (data.nif && data.nif.length !== 9) {
    alert(S.dashboard.nifLength)
    return
  }
  if (data.sns && data.sns.length !== 9) {
    alert(S.dashboard.snsLength)
    return
  }
  if (data.niss && data.niss.length !== 11) {
    alert(S.dashboard.nissLength)
    return
  }

  try {
    const response = await addCrianca(data)

    if (response.success) {
      hideModal('child-add-modal-dash')
      await loadDashboardData()
    } else {
      alert(response.error || S.common.errorSave)
    }
  } catch (e) {
    console.error('Error saving child:', e)
    alert(S.dashboard.errorSaveChild)
  }
}

// Flag to track if user just joined a family
let justJoinedFamily = false


/**
 * Show mandatory profile modal
 * Matches iOS ProfileSetupView design and explanations
 */
function showProfileModal() {
  const existingModal = document.getElementById('profile-required-modal')
  if (existingModal) return // Already showing

  // Different messages for new users vs users who just joined a family
  const title = justJoinedFamily ? S.dashboard.welcomeFamily : S.dashboard.setupProfile
  const subtitle = justJoinedFamily
    ? S.dashboard.setupSubtitleNew
    : S.dashboard.setupSubtitle
  const explanation = justJoinedFamily
    ? S.dashboard.setupExplanationJoin
    : S.dashboard.setupExplanation

  const modalHtml = `
    <div id="profile-required-modal" class="profile-modal-overlay">
      <div class="profile-modal-content">
        <div class="profile-modal-header">
          <div class="profile-modal-icon">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          </div>
          <h2 class="profile-modal-title">${title}</h2>
          <p class="profile-modal-subtitle">${subtitle}</p>
        </div>

        <!-- Explanation card (matches iOS) -->
        <div class="profile-modal-explanation">
          <svg class="w-5 h-5 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/>
          </svg>
          <p>${explanation}</p>
        </div>

        <form id="profile-required-form" class="profile-modal-form">
          <!-- Mandatory Fields Section -->
          <div class="profile-section">
            <h3 class="profile-section-title">${S.dashboard.requiredData}</h3>
            ${Input({ name: 'nome_completo', label: S.dashboard.fullNameProfile, placeholder: S.dashboard.fullNameProfilePlaceholder, required: true })}
            ${Select({ name: 'papel', label: S.dashboard.grauParentesco, options: ['Pai', 'Mãe', 'Outro'], placeholder: S.common.selectOption })}
            ${Input({ name: 'cartao_cidadao', label: S.dashboard.ccProfile, placeholder: S.dashboard.ccProfilePlaceholder, required: true, maxlength: 8 })}
          </div>

          <!-- Optional Fields Section -->
          <div class="profile-section">
            <h3 class="profile-section-title">Dados Opcionais</h3>
            ${Input({ name: 'morada', label: S.dashboard.addressLabel, placeholder: S.dashboard.addressPlaceholder })}
            ${Input({ name: 'nif', label: S.dashboard.nifLabel, placeholder: S.dashboard.nifProfilePlaceholder, maxlength: 9 })}
            ${Input({ name: 'iban', label: S.dashboard.ibanLabel, placeholder: S.dashboard.ibanPlaceholder })}
          </div>

          <div class="profile-modal-actions">
            ${Button({ text: S.dashboard.saveAndContinue, variant: 'primary', full: true, onclick: 'window.__saveRequiredProfile()' })}
          </div>
        </form>
      </div>
    </div>
  `

  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)
}

/**
 * Save required profile data
 */
async function saveRequiredProfile() {
  const form = document.getElementById('profile-required-form')
  if (!form) return

  const formData = new FormData(form)
  const nomeCompleto = formData.get('nome_completo')?.trim()
  const papel = formData.get('papel')?.trim()
  const data = {
    nome_completo: nomeCompleto,
    nome_display: nomeCompleto.split(' ')[0],
    papel: papel,
    cartao_cidadao: formData.get('cartao_cidadao')?.trim(),
    morada: formData.get('morada')?.trim(),
    nif: formData.get('nif')?.trim(),
    iban: formData.get('iban')?.trim().toUpperCase()
  }

  if (!nomeCompleto || !data.cartao_cidadao) {
    alert(S.dashboard.profileFieldsRequired)
    return
  }
  if (!papel) {
    alert(S.dashboard.grauParentescoRequired)
    return
  }

  // Validate field lengths
  if (data.cartao_cidadao.length !== 8) {
    alert(S.dashboard.ccLength)
    return
  }
  if (data.nif && data.nif.length !== 9) {
    alert(S.dashboard.nifLength)
    return
  }

  const saveBtn = form.querySelector('.btn-primary')
  if (saveBtn) {
    saveBtn.disabled = true
    saveBtn.innerHTML = `<span class="spinner"></span> ${S.common.saving}`
  }

  const response = await updateUser(data)

  if (response.success) {
    // Reset flag and remove modal
    justJoinedFamily = false
    const modal = document.getElementById('profile-required-modal')
    if (modal) modal.remove()
    loadDashboardData()
  } else {
    alert(response.error || S.common.errorSave)
    if (saveBtn) {
      saveBtn.disabled = false
      saveBtn.innerHTML = S.dashboard.saveAndContinue
    }
  }
}

/**
 * Load dashboard data
 */
async function loadDashboardData() {
  const container = document.getElementById('dashboard-data')
  if (!container) return

  try {
    // Load home data, personal data, partilha data, emergency contacts, minutas, and balance in parallel
    const [homeResponse, personalResponse, partilhaResponse, contactosResponse, minutasRes, balancoRes, acordoStatusRes] = await Promise.all([
      getDadosHome(),
      getDadosPessoais(),
      getPartilha({ tipo: 'a_rever' }),
      getContactosEmergencia(),
      getMinutasGeradas(),
      getBalanco().catch(() => ({})),
      getAcordoStatus().catch(() => ({}))
    ])

    // Parse minutas geradas (show last 5)
    if (minutasRes.status === 'success' || minutasRes.success) {
      minutasGeradasCache = (minutasRes.minutas || minutasRes.data || []).slice(0, 5)
    } else if (Array.isArray(minutasRes)) {
      minutasGeradasCache = minutasRes.slice(0, 5)
    } else {
      minutasGeradasCache = []
    }

    // Get pending items from partilha (backend returns {a_rever, historico, ...})
    const partilhaARever = partilhaResponse.a_rever || []
    // Get active topics from historico (filter out archived and concluded, take last 3)
    const partilhaHistorico = partilhaResponse.historico || []
    const topicosAtivos = partilhaHistorico
      .filter(i => !i.archived && !i.meu_arquivado_em && !i.concluded)
      .slice(0, 3)

    // Get emergency contacts
    contactosEmergenciaCache = (contactosResponse.success || contactosResponse.status === 'success')
      ? (contactosResponse.contactos || [])
      : []

    if (homeResponse.success) {
      // Backend returns criancas and membros at root level
      const familia = homeResponse.familia || {}
      const criancas = homeResponse.criancas || []
      const membros = homeResponse.membros || []
      const isPremium = familia.is_premium === 1
      const codigoPartilha = familia.codigo_partilha

      // Check if partner is linked
      const currentUser = getUser()
      const hasPartner = membros.some(m => m.id !== currentUser?.id)

      // Cache children for click handlers
      childrenCache = criancas

      // Update global partner status and store for navigation
      hasPartnerConnected = hasPartner
      setFamily({ parceiro: membros.find(m => m.id !== currentUser?.id) || null })

      // Check if user has completed their profile
      const dadosPessoais = personalResponse.success ? (personalResponse.dados || {}) : {}
      const hasProfile = dadosPessoais.nome_completo && dadosPessoais.cartao_cidadao

      // Update header with user's name if available (mobile + desktop greetings)
      if (dadosPessoais.nome_completo) {
        const firstName = dadosPessoais.nome_completo.split(' ')[0]
        const greeting = getTimeGreeting()
        document.querySelectorAll('.header-greeting').forEach(el => {
          el.textContent = `${greeting}, ${firstName}`
        })
      }

      // Show profile modal if profile is incomplete
      if (!hasProfile) {
        showProfileModal()
      }

      // Get custody info (backend uses guarda_hoje, not guarda_atual)
      const guardaHoje = homeResponse.guarda_hoje || {}
      const guardaResponsavelId = guardaHoje.responsavel_id || null
      const guardaAtual = guardaResponsavelId
        ? (String(guardaResponsavelId) === String(currentUser?.id) ? S.common.me : (firstNameOf(guardaHoje.papel_responsavel) || null))
        : null
      const guardaDataFim = guardaHoje.data_fim || null
      const proximoEvento = homeResponse.proximo_evento || null
      nextEventCache = proximoEvento

      // Get balance data
      const balanco = balancoRes.balanco || 0
      const balancoMes = new Date().toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })
      const balancoFormatted = (balanco >= 0 ? '+' : '') + parseFloat(balanco).toFixed(2).replace('.', ',') + ' €'
      const balancoColor = balanco >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'

      // Today's date formatted
      const hoje = new Date()
      const hojeFormatted = hoje.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
      const hojeCapitalized = hojeFormatted.charAt(0).toUpperCase() + hojeFormatted.slice(1)

      // Render the data sections
      container.innerHTML = `

        ${!hasPartner ? `
        <!-- Connect Family Section -->
        <div class="family-connect-wrapper">
          <div class="family-connect-card">
            <div class="family-connect-header">
              <div class="family-connect-header-text">
                <h3 class="family-connect-title">${S.dashboard.connectFamily}</h3>
                <p class="family-connect-subtitle">${S.dashboard.connectFamilyDesc}</p>
              </div>
              <div class="family-connect-icon">
                <svg fill="currentColor" viewBox="0 0 24 24">
                  <path d="M10.59 13.41c.41.39.41 1.03 0 1.42-.39.39-1.03.39-1.42 0a5.003 5.003 0 0 1 0-7.07l3.54-3.54a5.003 5.003 0 0 1 7.07 0 5.003 5.003 0 0 1 0 7.07l-1.49 1.49c.01-.82-.12-1.64-.4-2.42l.47-.48a2.982 2.982 0 0 0 0-4.24 2.982 2.982 0 0 0-4.24 0l-3.53 3.53a2.982 2.982 0 0 0 0 4.24zm2.82-4.24c.39-.39 1.03-.39 1.42 0a5.003 5.003 0 0 1 0 7.07l-3.54 3.54a5.003 5.003 0 0 1-7.07 0 5.003 5.003 0 0 1 0-7.07l1.49-1.49c-.01.82.12 1.64.4 2.43l-.47.47a2.982 2.982 0 0 0 0 4.24 2.982 2.982 0 0 0 4.24 0l3.53-3.53a2.982 2.982 0 0 0 0-4.24.973.973 0 0 1 0-1.42z"/>
                </svg>
              </div>
            </div>

            <!-- Partner Code Input -->
            <div class="family-connect-input-row">
              <input
                type="text"
                id="partner-code-input"
                class="family-connect-input"
                placeholder="${S.dashboard.codigoPlaceholder}"
                maxlength="8"
                oninput="this.value = this.value.toUpperCase()"
              />
              <button onclick="window.__linkPartnerFromDashboard()" class="family-connect-submit" id="link-partner-btn-dash">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </button>
            </div>

            <div class="family-connect-divider"></div>

            <!-- Your Code Section -->
            ${codigoPartilha ? `
            <div class="family-code-section">
              <div>
                <p class="family-code-label">${S.dashboard.yourCode}</p>
                <span class="family-code">${codigoPartilha}</span>
              </div>
              <button onclick="window.__copyCodeDash('${codigoPartilha}', this)" class="copy-code-btn" id="copy-code-btn-dash">
                <svg class="w-4 h-4 copy-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                </svg>
                <svg class="w-4 h-4 check-icon hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                <span class="copy-text">${S.common.copy}</span>
              </button>
            </div>

            <!-- PIN sharing tip -->
            <div class="pin-sharing-note">
              <svg class="w-3.5 h-3.5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <p class="text-xs text-white/70">
                ${S.dashboard.sharePinTip}
              </p>
            </div>
            ` : ''}
          </div>

          <!-- How it works info -->
          <div class="family-connect-info">
            <h4 class="connect-info-title">${S.dashboard.howItWorks}</h4>
            <div class="connect-steps">
              <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">${S.dashboard.shareCode}</p>
              <div class="connect-step">
                <div class="connect-step-num">1</div>
                <div>
                  <p class="connect-step-title">${S.dashboard.step1Title}</p>
                  <p class="connect-step-desc">${S.dashboard.step1Desc}</p>
                </div>
              </div>
              <div class="my-3 border-t border-slate-200 dark:border-slate-700"></div>
              <p class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">${S.dashboard.linkPartner}</p>
              <div class="connect-step">
                <div class="connect-step-num">2</div>
                <div>
                  <p class="connect-step-title">${S.dashboard.step2Title}</p>
                  <p class="connect-step-desc">${S.dashboard.step2Desc}</p>
                </div>
              </div>
              <div class="connect-step">
                <div class="connect-step-num">3</div>
                <div>
                  <p class="connect-step-title">${S.dashboard.step3Title}</p>
                  <p class="connect-step-desc">${S.dashboard.step3Desc}</p>
                </div>
              </div>
            </div>
            <div class="connect-info-footer">
              <svg class="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
              </svg>
              <p>${S.dashboard.allEncrypted}</p>
            </div>
          </div>
        </div>
        ` : ''}

        <!-- Main Dashboard Grid (2-col on desktop) -->
        <div class="dash-main-grid ${hasPartner ? 'dash-2col' : ''}">
          <!-- Events Area -->
          <div class="dash-area-events">
            ${!guardaAtual && !proximoEvento ? `
            <div class="dash-no-events-hero" onclick="window.location.hash='/agenda'">
              <svg class="w-10 h-10 text-white/40 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              <p class="text-lg font-bold text-white/70">${S.dashboard.noEvents}</p>
              <p class="text-xs text-white/50 mt-1">${hojeCapitalized}</p>
            </div>
            ` : `
            <div class="dash-agenda-column">
              ${guardaAtual ? (() => {
                let guardaFimLabel = ''
                if (guardaDataFim) {
                  const fim = new Date(guardaDataFim.replace(' ', 'T'))
                  const amanha = new Date(hoje)
                  amanha.setDate(amanha.getDate() + 1)
                  const fimDate = fim.toDateString()
                  const horaFim = fim.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
                  if (fimDate === hoje.toDateString()) {
                    guardaFimLabel = S.dashboard.endsToday(horaFim)
                  } else if (fimDate === amanha.toDateString()) {
                    guardaFimLabel = S.dashboard.endsTomorrow(horaFim)
                  } else {
                    guardaFimLabel = S.dashboard.endsOn(fim.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }), horaFim)
                  }
                }
                return `
              <div class="dash-custody-hero" onclick="window.location.hash='/agenda'">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-[10px] font-extrabold uppercase tracking-widest text-white/70">${S.dashboard.custodyToday}</span>
                  <div class="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
                    <svg class="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                  </div>
                </div>
                <p class="text-2xl font-extrabold text-white">${guardaAtual}</p>
                <p class="text-xs text-white/70 mt-1">${guardaFimLabel || hojeCapitalized}</p>
              </div>`
              })() : ''}

              ${proximoEvento ? (() => {
                const evTimeLabel = formatEventTime(proximoEvento.data_inicio, proximoEvento.data_fim)
                const evHexColor = getEventHexColor(proximoEvento.tipo)
                const isCustodia = proximoEvento.tipo === 'custodia'
                const tipoCapitalized = proximoEvento.tipo ? proximoEvento.tipo.charAt(0).toUpperCase() + proximoEvento.tipo.slice(1) : ''
                const evDate = new Date(proximoEvento.data_inicio.replace(' ', 'T'))
                const evDateLabel = evDate.toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' })
                const evIsMe = currentUser && String(proximoEvento.responsavel_id) === String(currentUser.id)
                const evResponsavel = evIsMe ? S.common.me : (firstNameOf(proximoEvento.responsavel_nome) || S.common.familiar)
                return `
              <div class="dash-next-event-hero" onclick="window.__showEventDetail()">
                <span class="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">${S.dashboard.nextEvent}</span>
                <div class="flex items-center gap-3">
                  <div style="width: 4px; height: 2.5rem; border-radius: 2px; background: ${evHexColor}; flex-shrink: 0;"></div>
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-slate-900 dark:text-white truncate">${proximoEvento.titulo || S.common.event}</p>
                    <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                      ${evDateLabel.charAt(0).toUpperCase() + evDateLabel.slice(1)} · ${evTimeLabel}
                      ${!isCustodia ? ` · ${tipoCapitalized}` : ''}
                      · ${evResponsavel}
                    </p>
                  </div>
                  <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </div>
              </div>`
              })() : `
              <div class="dash-next-event-hero" onclick="window.location.hash='/agenda'">
                <span class="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">${S.dashboard.nextEvent}</span>
                <p class="text-sm text-slate-400 dark:text-slate-500">${S.dashboard.noNextEvent}</p>
              </div>`}
            </div>
            `}
          </div>

          <!-- Children Area -->
          <div class="dash-area-children">
            <div class="dash-section">
              <div class="section-header-dash">
                <span class="section-title-dash">${S.dashboard.children}</span>
                <button onclick="window.__addChildDash()" class="section-add-text-btn">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                  </svg>
                  <span>${S.common.add}</span>
                </button>
              </div>
              ${criancas.length > 0 ? `
              <div class="space-y-2">
                ${criancas.map((child, idx) => {
                  const initial = (child.nome || 'C').charAt(0).toUpperCase()
                  const color = CHILD_COLORS[idx % CHILD_COLORS.length]
                  const age = calculateAge(child.data_nascimento)
                  return `
                  <div class="dash-child-card" onclick="window.__showChildDetailDash(${child.id})">
                    <div class="dash-child-avatar" style="background: ${color}">
                      <span>${initial}</span>
                    </div>
                    <div class="dash-child-info">
                      <p class="dash-child-name">${child.nome?.split(' ')[0] || S.common.child}</p>
                      <p class="dash-child-age">${[age !== null ? `${age} anos` : '', child.cc ? `CC ${child.cc}` : ''].filter(Boolean).join(' · ')}</p>
                    </div>
                    <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </div>`
                }).join('')}
              </div>
              ` : `
              <p class="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">Nenhuma criança adicionada</p>
              `}
            </div>
          </div>

          ${hasPartner ? `
          <!-- Recent Topics Area -->
          <div class="dash-area-topics">
            <div class="dash-section">
              <div class="section-header-dash">
                <span class="section-title-dash">Tópicos Recentes</span>
                <button onclick="window.location.hash='/partilha'" class="section-add-text-btn">
                  <span>Ver todos</span>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </div>
              ${topicosAtivos.length > 0 ? `
              <div class="space-y-2">
                ${topicosAtivos.map(topic => {
                  const color = topic.categoria_cor || '#64748b'
                  const commentCount = topic.comment_count || 0
                  const activityDate = topic.ultima_atividade || topic.data_upload || topic.criado_em || topic.data_criacao
                  const activityFormatted = activityDate ? new Date(activityDate).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }) : ''
                  return `
                  <div class="card card-sm cursor-pointer" onclick="window.__openPartilhaDetail(${topic.id})">
                    <div class="flex items-center gap-3">
                      <div class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background: ${color};"></div>
                      <div class="flex-1 min-w-0">
                        <p class="font-medium text-slate-900 dark:text-white text-sm truncate">${topic.titulo || 'Sem título'}</p>
                        <div class="flex items-center gap-2 mt-0.5">
                          ${commentCount > 0 ? `
                          <span class="flex items-center gap-1 text-[10px] text-slate-400 dark:text-slate-500">
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
                            ${S.partilha.comments(commentCount)}
                          </span>
                          ` : ''}
                          ${activityFormatted ? `<span class="text-[10px] text-slate-400 dark:text-slate-500">${activityFormatted}</span>` : ''}
                        </div>
                      </div>
                      <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>`
                }).join('')}
              </div>
              ` : `
              <p class="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">${S.partilha.noTopics}</p>
              `}
            </div>
          </div>
          ` : ''}

          ${hasPartner ? `
          <!-- Balance Area -->
          <div class="dash-area-balance">
            <div class="dash-balance-hero" onclick="window.location.hash='/financas'">
              <span class="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">${S.dashboard.balance}</span>
              <p class="text-2xl font-extrabold ${balancoColor} mt-1">${balancoFormatted}</p>
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1 capitalize">${balancoMes}</p>
            </div>
          </div>
          ` : ''}

          <!-- Emergency Contacts Area -->
          <div class="dash-area-emergency">
            <div class="dash-section dash-emergency-section">
              <span class="section-title-dash">${S.dashboard.emergencyContacts}</span>
              <div class="emergency-contacts-card" onclick="window.location.hash='/familia'">
                <div class="emergency-icon">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <div class="emergency-info">
                  <p class="emergency-title">${contactosEmergenciaCache.length > 0 ? S.dashboard.contactCount(contactosEmergenciaCache.length) : S.dashboard.addEmergencyContacts}</p>
                </div>
                <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </div>
            </div>
          </div>

          <!-- Minutas Area -->
          <div class="dash-area-minutas">
            <div class="dash-section">
              <div class="section-header-dash">
                <span class="section-title-dash">${S.dashboard.minutasGenerated}</span>
                <button onclick="window.__gotoMinutasGeradas()" class="section-add-text-btn">
                  <span>${S.common.viewAll}</span>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                  </svg>
                </button>
              </div>
              ${minutasGeradasCache.length > 0 ? `
              <div class="space-y-2">
                ${minutasGeradasCache.map(m => {
                  const sc = getMinutaStatusConfig(m)
                  const criadoEm = m.criado_em ? new Date(m.criado_em.replace(' ', 'T')).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''
                  const criadoPor = m.criado_por_nome || ''
                  return `
                  <div class="card card-sm cursor-pointer" onclick="window.__openMinutaDetail(${m.id})">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 ${sc.bgClass} rounded-lg flex items-center justify-center flex-shrink-0 ${sc.textClass}">
                        ${sc.icon}
                      </div>
                      <div class="flex-1 min-w-0">
                        <p class="font-medium text-slate-900 dark:text-white text-sm truncate">${m.titulo || m.nome || S.common.document}</p>
                        <div class="flex items-center gap-2 mt-1">
                          <span class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-full ${sc.badgeClasses}">${sc.label}</span>
                          ${criadoEm ? `<span class="text-[10px] text-slate-400 dark:text-slate-500">${criadoEm}</span>` : ''}
                        </div>
                        ${criadoPor ? `<p class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">Por ${criadoPor}</p>` : ''}
                      </div>
                      <svg class="w-4 h-4 text-slate-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>`
                }).join('')}
              </div>
              ` : `
              <p class="text-sm text-slate-400 dark:text-slate-500 py-4 text-center">Nenhuma minuta gerada</p>
              `}
            </div>
          </div>

          ${hasPartner ? renderAcordoCard(acordoStatusRes, isPremium) : ''}
        </div>

        ${hasPartner && partilhaARever.length > 0 ? `
        <!-- Pending Shares Alert (full width) -->
        <div class="dash-section">
          <div class="dash-alert-card" onclick="window.location.hash='/partilha'">
            <div class="w-10 h-10 bg-red-100 dark:bg-red-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-slate-900 dark:text-white text-sm">${S.dashboard.pendingShares(partilhaARever.length)}</p>
              <p class="text-xs text-slate-400">${S.dashboard.tapToView}</p>
            </div>
            <span class="badge-count">${partilhaARever.length}</span>
          </div>
        </div>
        ` : ''}

        ${!isPremium ? `
        <div class="premium-banner" onclick="window.location.hash='/premium'">
          <div class="premium-icon">
            ${IconStar()}
          </div>
          <div class="premium-text">
            <p class="premium-title">${S.dashboard.premiumTitle}</p>
            <p class="premium-subtitle">${S.dashboard.premiumSubtitle}</p>
          </div>
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </div>
        ` : ''}
      `

      // Inject inline premium banner in desktop greeting row
      const premiumInline = document.getElementById('dashboard-premium-inline')
      if (premiumInline) {
        if (!isPremium) {
          premiumInline.innerHTML = `
            <a href="#/premium" class="premium-banner-inline">
              ${IconStar()}
              <span>${S.dashboard.premiumTitle}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </a>
          `
        } else {
          premiumInline.innerHTML = ''
        }
      }
    }
  } catch (e) {
    console.error('Error loading dashboard data:', e)
    // Show error state instead of skeleton forever
    if (container) {
      container.innerHTML = `
        <div class="text-center py-16">
          <div class="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/>
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-slate-900 mb-2">${S.common.errorLoading || 'Erro ao carregar'}</h3>
          <p class="text-slate-500 mb-6 max-w-sm mx-auto">${S.common.tryAgain || 'Tente novamente ou verifique a sua ligação.'}</p>
          <button onclick="location.reload()" class="btn btn-primary px-6">
            ${S.common.retry || 'Tentar novamente'}
          </button>
        </div>
      `
    }
  }
}


export function renderDashboard() {
  const user = getUser()
  const firstName = user?.nome?.split(' ')[0] || 'Utilizador'

  // Load dashboard data after render
  setTimeout(() => loadDashboardData(), 100)

  // Attach handlers
  window.__copyCodeDash = (code, btn) => {
    navigator.clipboard.writeText(code)
    const copyIcon = btn.querySelector('.copy-icon')
    const checkIcon = btn.querySelector('.check-icon')
    const copyText = btn.querySelector('.copy-text')

    if (copyIcon && checkIcon && copyText) {
      copyIcon.classList.add('hidden')
      checkIcon.classList.remove('hidden')
      copyText.textContent = S.common.copied
      btn.classList.add('copied')

      setTimeout(() => {
        copyIcon.classList.remove('hidden')
        checkIcon.classList.add('hidden')
        copyText.textContent = S.common.copy
        btn.classList.remove('copied')
      }, 2000)
    }
  }
  window.__saveRequiredProfile = saveRequiredProfile
  window.__showChildDetailDash = (id) => {
    const child = childrenCache.find(c => c.id === id)
    if (child) {
      showChildDetailDashboard(child)
    }
  }
  window.__editChildDash = (id) => {
    const child = childrenCache.find(c => c.id === id)
    if (child) {
      showChildEditModal(child)
    }
  }
  window.__saveChildDash = saveChildFromDashboard
  window.__addChildDash = () => showAddChildModal()
  window.__saveNewChildDash = saveNewChildFromDashboard
  window.showModal = showModal
  window.hideModal = hideModal

  // Open partilha detail from dashboard - stores ID and navigates
  window.__openPartilhaDetail = (id) => {
    sessionStorage.setItem('elios_open_partilha_detail', String(id))
    window.location.hash = '/partilha'
  }

  // Show event detail modal from next event cache
  window.__showEventDetail = () => {
    const evt = nextEventCache
    if (!evt) {
      // Fallback: navigate to agenda if no cached event
      window.location.hash = '/agenda'
      return
    }

    const currentUser = getUser()
    const isMe = currentUser && String(evt.responsavel_id) === String(currentUser.id)
    const responsavel = isMe ? S.common.me : (firstNameOf(evt.responsavel_nome) || S.common.familiar)
    const evtHexColor = getEventHexColor(evt.tipo)
    const isCustodia = evt.tipo === 'custodia'
    const tipoLabel = evt.tipo && !isCustodia ? evt.tipo.charAt(0).toUpperCase() + evt.tipo.slice(1) : ''
    const evtTimeLabel = formatEventTime(evt.data_inicio, evt.data_fim)
    const startDate = evt.data_inicio ? new Date(evt.data_inicio.replace(' ', 'T')) : null
    const endDate = evt.data_fim ? new Date(evt.data_fim.replace(' ', 'T')) : null
    const timeFmt = (d) => d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
    const dateFmt = (d) => d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })
    let dataLabel = ''
    if (startDate) {
      if (evtTimeLabel === S.common.allDay) {
        dataLabel = dateFmt(startDate)
        if (endDate && endDate.toDateString() !== startDate.toDateString()) {
          dataLabel += ' - ' + dateFmt(endDate)
        }
        dataLabel += ` (${S.common.allDay})`
      } else {
        dataLabel = dateFmt(startDate) + ', ' + timeFmt(startDate)
        if (endDate) {
          if (endDate.toDateString() === startDate.toDateString()) {
            dataLabel += ' - ' + timeFmt(endDate)
          } else {
            dataLabel += ' - ' + dateFmt(endDate) + ', ' + timeFmt(endDate)
          }
        }
      }
    }

    // Escape HTML to prevent injection from event data
    const escHtml = (s) => s ? s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') : ''

    const modalId = 'event-detail-modal-dash'

    // Remove existing modal if any
    const existing = document.getElementById(modalId)
    if (existing) existing.remove()

    const modalHtml = Modal({
      id: modalId,
      title: escHtml(evt.titulo) || S.common.event,
      content: `
        <div class="space-y-4">
          <!-- Event banner with type color -->
          <div class="rounded-xl p-4" style="background: ${evtHexColor}; color: white">
            <div class="flex items-center gap-3 mb-2">
              ${tipoLabel ? `<span class="px-2 py-0.5 text-xs font-semibold bg-white/20 text-white rounded-full">${escHtml(tipoLabel)}</span>` : ''}
            </div>
            <div class="flex items-center gap-2 text-sm text-white/90">
              <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>${escHtml(evtTimeLabel)}</span>
            </div>
          </div>
          <div class="detail-card">
            <div class="detail-card-content">
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.responsible}</span>
                <span class="detail-value">${escHtml(responsavel)}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">${S.dashboard.date}</span>
                <span class="detail-value">${escHtml(dataLabel)}</span>
              </div>
              ${evt.notas_transicao ? `
              <div class="detail-row flex-col items-start">
                <span class="detail-label mb-1">${S.dashboard.transitionNotes}</span>
                <span class="detail-value text-sm">${escHtml(evt.notas_transicao)}</span>
              </div>
              ` : ''}
            </div>
          </div>
        </div>
      `,
      size: 'md',
      actions: [
        { text: S.common.close, variant: 'secondary', onclick: `window.hideModal('${modalId}')` },
        { text: S.dashboard.viewAgenda, variant: 'primary', onclick: `window.hideModal('${modalId}'); sessionStorage.setItem('elios_agenda_goto', JSON.stringify({date:'${evt.data_inicio ? evt.data_inicio.split('T')[0].split(' ')[0] : ''}', eventId:${evt.id || 0}})); window.location.hash='/agenda'` }
      ]
    })

    document.body.insertAdjacentHTML('beforeend', modalHtml)
    showModal(modalId)
  }

  // Navigate to minutas geradas tab
  window.__gotoMinutasGeradas = () => {
    sessionStorage.setItem('elios_minutas_tab_geradas', '1')
    window.location.hash = '/minutas'
  }
  // Open minuta detail - navigate to minutas page
  window.__openMinutaDetail = (id) => {
    sessionStorage.setItem('elios_open_minuta_detail', String(id))
    window.location.hash = '/minutas'
  }
  window.__linkPartnerFromDashboard = async () => {
    const input = document.getElementById('partner-code-input')
    const btn = document.getElementById('link-partner-btn-dash')
    const codigo = input?.value?.trim()

    if (!codigo) {
      alert(S.dashboard.emptyPartnerCode)
      return
    }

    if (btn) {
      btn.disabled = true
      btn.innerHTML = '<span class="spinner"></span>'
    }

    try {
      const { ligarParceiro } = await import('../lib/api.js')
      const response = await ligarParceiro(codigo)

      if (response.success) {
        // Set flag if user needs to re-enter personal data for new family
        if (response.requires_personal_data) {
          justJoinedFamily = true
        }
        await loadDashboardData()
      } else {
        alert(response.error || S.dashboard.invalidPartnerCode)
        if (btn) {
          btn.disabled = false
          btn.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>'
        }
      }
    } catch (e) {
      console.error('Error linking partner:', e)
      alert(S.dashboard.errorLinkPartner)
      if (btn) {
        btn.disabled = false
        btn.innerHTML = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>'
      }
    }
  }

  const greeting = getTimeGreeting()

  return `
    <div class="dashboard-page">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'inicio' })}
      </div>

      <!-- Mobile Header -->
      <header class="dashboard-header safe-area-top mobile-only">
        <div class="header-content">
          <div class="header-left">
            ${EliosLogo({ size: 36 })}
            <div class="header-text">
              <h1 class="header-greeting">${greeting}, ${firstName}</h1>
              <p class="header-subtitle">${S.dashboard.welcomeTo}</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:0.25rem;">
            <button onclick="window.location.hash='/familia'" class="header-btn">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </button>
            <button onclick="window.location.hash='/definicoes'" class="header-btn">
              ${IconSettings()}
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="dashboard-main">
        <!-- Desktop Greeting + Premium -->
        <div class="desktop-only dashboard-desktop-greeting">
          <div>
            <h1 class="header-greeting">${greeting}, ${firstName}</h1>
            <p class="header-subtitle">${S.dashboard.welcomeTo}</p>
          </div>
          <div id="dashboard-premium-inline"></div>
        </div>

        <!-- Dynamic Data Section -->
        <div id="dashboard-data">
          <!-- Loading skeleton -->
          <div class="dash-main-grid dash-2col">
            <div class="dash-area-events">
              <div class="dash-custody-hero skeleton-pulse" style="min-height: 120px;"></div>
            </div>
            <div class="dash-area-balance">
              <div class="dash-balance-hero skeleton-pulse" style="min-height: 120px;"></div>
            </div>
          </div>
        </div>

      </main>
    </div>
  `
}
