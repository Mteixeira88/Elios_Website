/**
 * Agenda Page
 * Calendar view with custody events, handover notes, and statistics
 */
console.log('agenda.js loaded - change 31')
import { S } from '../lib/strings.js'

// Track calendar compact state (mobile only)
let isCalendarCompact = false

import { getUser, getAgenda, setAgenda, setAgendaLoading, setSelectedDate, setAgendaMonth, getFamily, setFamily } from '../lib/store.js'
import { getDadosHome } from '../lib/api.js'
import { getGuarda, addEvento, deleteEvento, deleteEventoDay, deleteEventoFromDate, getNotasTransicao, selarNotaTransicao, solicitarTroca, cancelTroca, getEstatisticas, sendStatsReport } from '../lib/api.js'
import { Button, Card, EmptyState, Skeleton, Badge, Select, DateInput, IconCalendar, IconPlus, IconTrash, IconEdit, IconCheck, EncryptionInfoCard } from '../components/ui.js'
import { Modal, showModal, hideModal, showConfirm } from '../components/modal.js'
import { Calendar, getEventColor, getEventHexColor, getEventIcon, getMonthName } from '../components/calendar.js'
import { DesktopNav } from '../components/navigation.js'

const EVENT_TYPES = [
  { value: 'custodia', label: S.agenda.typeCustodia },
  { value: 'ferias', label: S.agenda.typeFerias },
  { value: 'saude', label: S.agenda.typeSaude },
  { value: 'escola', label: S.agenda.typeEscola },
  { value: 'extra', label: S.agenda.typeExtra }
]

// Swap limits (matches iOS maxFreeTrocas = 3)
const MAX_FREE_SWAPS = 3

/**
 * Check if partner is connected
 */
async function checkPartnerConnected() {
  const currentUser = getUser()
  const family = getFamily()

  if (!family.parceiro && !family.loading) {
    try {
      const response = await getDadosHome()
      if (response.success) {
        const membros = response.membros || []
        const parceiro = membros.find(m => m.id !== currentUser?.id) || null
        setFamily({ parceiro })
        return !!parceiro
      }
    } catch (e) {
      console.error('Error checking partner:', e)
    }
    return false
  }

  return !!family.parceiro
}

/**
 * Render no partner gating message
 */
function renderNoPartnerMessage() {
  const container = document.getElementById('agenda-content')
  if (!container) return

  // Hide FAB and desktop action bar when no partner
  const fab = document.querySelector('.fab')
  const desktopBar = document.querySelector('.desktop-action-bar')
  if (fab) fab.style.display = 'none'
  if (desktopBar) desktopBar.style.display = 'none'

  container.innerHTML = `
    <div class="text-center py-16">
      <div class="w-20 h-20 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <svg class="w-10 h-10 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
        </svg>
      </div>
      <h2 class="text-2xl font-bold text-slate-900 dark:text-white mb-3">${S.common.connectPartner}</h2>
      <p class="text-slate-500 dark:text-slate-400 mb-8 max-w-sm mx-auto">
        ${S.common.connectPartnerDesc}
      </p>
      <button onclick="window.location.hash='/familia'" class="btn btn-primary">
        ${S.common.goToFamily}
      </button>
    </div>
  `
}

/**
 * Load agenda data
 */
async function loadAgendaData() {
  // First check if partner is connected
  const hasPartner = await checkPartnerConnected()
  if (!hasPartner) {
    renderNoPartnerMessage()
    return
  }

  const { selectedMonth, selectedYear } = getAgenda()
  setAgendaLoading(true)

  try {
    const response = await getGuarda(selectedMonth, selectedYear)
    // getGuarda now returns { success, eventos } with all fields decrypted
    const eventos = response.eventos || []
    setAgenda({ eventos })
  } catch (e) {
    console.error('Error loading agenda:', e)
    setAgenda({ eventos: [] })
  }

  setAgendaLoading(false)
  renderAgendaContent()
}

/**
 * Group events by date, expanding multi-day events across all their days
 */
function groupEventsByDate(eventos) {
  const grouped = {}
  eventos.forEach(e => {
    const startStr = e.data || e.data_inicio
    const endStr = e.data_fim
    if (!startStr) return

    const startKey = startStr.split('T')[0].split(' ')[0]

    if (endStr) {
      const endKey = endStr.split('T')[0].split(' ')[0]
      // Expand multi-day events to each day they span
      const start = new Date(startKey + 'T00:00:00')
      const end = new Date(endKey + 'T00:00:00')
      const cursor = new Date(start)
      while (cursor <= end) {
        const key = cursor.toISOString().split('T')[0]
        if (!grouped[key]) grouped[key] = []
        grouped[key].push(e)
        cursor.setDate(cursor.getDate() + 1)
      }
    } else {
      if (!grouped[startKey]) grouped[startKey] = []
      grouped[startKey].push(e)
    }
  })
  return grouped
}

/**
 * Add event
 */
/**
 * Convert datetime-local format to MySQL format
 * Input: 2024-01-15T10:00 -> Output: 2024-01-15 10:00:00
 */
function formatDateTimeForDB(dateTimeLocal) {
  if (!dateTimeLocal) return ''
  // Replace T with space and add seconds if missing
  let formatted = dateTimeLocal.replace('T', ' ')
  if (formatted.length === 16) { // YYYY-MM-DD HH:MM
    formatted += ':00'
  }
  return formatted
}

async function addNewEvent() {
  const form = document.getElementById('event-form')
  if (!form) return

  const formData = new FormData(form)
  const responsavel_id = formData.get('responsavel_id')
  const titulo = formData.get('titulo') || ''
  const tipo = formData.get('tipo')
  const data_inicio_raw = formData.get('data_inicio')
  const data_fim_raw = formData.get('data_fim') || data_inicio_raw
  const recorrencia = formData.get('recorrencia') || ''
  const notas = formData.get('notas')

  if (!responsavel_id || !tipo || !data_inicio_raw) {
    alert(S.agenda.fillRequired)
    return
  }

  // Convert datetime format for MySQL
  const data_inicio = formatDateTimeForDB(data_inicio_raw)
  const data_fim = formatDateTimeForDB(data_fim_raw)

  // Don't encrypt here - addEvento() in api.js handles encryption via encryptFields()

  const saveBtn = document.getElementById('save-event-btn')
  if (saveBtn) {
    saveBtn.disabled = true
    saveBtn.innerHTML = `<span class="spinner"></span> ${S.common.saving}`
  }

  const payload = {
    responsavel_id: parseInt(responsavel_id),
    titulo,
    tipo,
    data_inicio,
    data_fim,
    notas: notas || ''
  }

  if (recorrencia) {
    payload.frequencia = recorrencia
  }

  const response = await addEvento(payload)

  if (response.success) {
    hideModal('event-modal')
    await loadAgendaData()
  } else {
    alert(response.error || S.agenda.errorCreateEvent)
    if (saveBtn) {
      saveBtn.disabled = false
      saveBtn.innerHTML = S.common.save
    }
  }
}

/**
 * Check if event spans multiple days
 */
function isEventMultiDay(event) {
  const startStr = (event.data_inicio || '').split('T')[0].split(' ')[0]
  const endStr = (event.data_fim || '').split('T')[0].split(' ')[0]
  return startStr !== endStr
}

/**
 * Get display text for notas_transicao (strip [TROCA] prefix added by backend)
 */
function getNotaDisplay(nota) {
  if (!nota) return ''
  return nota.startsWith('[TROCA] ') ? nota.slice(8) : nota
}

function firstName(fullName) {
  if (!fullName) return ''
  return fullName.trim().split(/\s+/)[0]
}

/**
 * Check if user can request a swap (3 free lifetime, unlimited premium)
 * Returns { canSwap, remaining }
 */
function checkSwapEligibility() {
  const family = getFamily()
  const isPremium = family?.isPremium === true
  if (isPremium) return { canSwap: true, remaining: null }

  const { eventos } = getAgenda()
  const totalSwaps = (eventos || []).filter(e => e.status === 'em_troca').length
  const remaining = Math.max(0, MAX_FREE_SWAPS - totalSwaps)
  return { canSwap: remaining > 0, remaining }
}

/**
 * Show premium paywall for swap limit
 */
function showSwapPaywall() {
  const modalContent = `
    <div class="text-center py-4">
      <div class="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/>
        </svg>
      </div>
      <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">${S.agenda.swapLimitTitle}</h3>
      <p class="text-slate-500 dark:text-slate-400 mb-2">
        ${S.agenda.swapLimitMsg(MAX_FREE_SWAPS)}
      </p>
      <p class="text-xs text-slate-400 dark:text-slate-500 mb-6">${S.premium.subtitle}</p>
      <button onclick="window.hideModal('swap-paywall-modal'); setTimeout(() => window.location.hash='/premium', 150)" class="btn btn-primary w-full">
        ${S.agenda.viewPremium}
      </button>
    </div>
  `

  const modalHtml = Modal({
    id: 'swap-paywall-modal',
    title: S.common.premium,
    content: modalContent,
    size: 'sm',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('swap-paywall-modal')" }
    ]
  })

  const existing = document.getElementById('swap-paywall-modal')
  if (existing) existing.remove()

  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)
  showModal('swap-paywall-modal')
}

/**
 * Check if event has past days (start date before today)
 */
function eventHasPastDays(event) {
  const startStr = (event.data_inicio || '').replace('T', ' ')
  const start = new Date(startStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return start < today
}

/**
 * Check if event has future days
 */
function eventHasFutureDays(event) {
  const endStr = (event.data_fim || event.data_inicio || '').replace('T', ' ')
  const end = new Date(endStr)
  return end >= new Date()
}

/**
 * Delete event - simple
 */
async function removeEvent(id) {
  const response = await deleteEvento(id)
  if (response.success) {
    await loadAgendaData()
  } else {
    alert(response.error || S.agenda.errorDelete)
  }
}

/**
 * Delete single day from multi-day event
 */
async function removeEventDay(id, dateStr) {
  const response = await deleteEventoDay(id, dateStr)
  if (response.success) {
    await loadAgendaData()
  } else {
    alert(response.error || S.agenda.errorDeleteDay)
  }
}

/**
 * Delete event from today onwards
 */
async function removeEventFromToday(id) {
  const today = new Date()
  const fromDate = today.getFullYear() + '-' +
    String(today.getMonth() + 1).padStart(2, '0') + '-' +
    String(today.getDate()).padStart(2, '0') + ' 00:00:00'
  const response = await deleteEventoFromDate(id, fromDate)
  if (response.success) {
    await loadAgendaData()
  } else {
    alert(response.error || S.agenda.errorDelete)
  }
}

/**
 * Show delete confirmation with appropriate options based on event type
 */
function showDeleteConfirmation(event) {
  const { selectedDate } = getAgenda()
  const multiDay = isEventMultiDay(event)

  if (!multiDay) {
    // Single day: simple confirm
    showConfirm({
      title: S.agenda.deleteEvent,
      message: S.agenda.confirmDelete,
      confirmText: S.agenda.deleteAll,
      confirmVariant: 'danger',
      onConfirm: () => removeEvent(event.id)
    })
    return
  }

  // Multi-day: show options modal
  const hasPastDays = eventHasPastDays(event)
  const dateDisplay = selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) : ''
  const dateRangeStr = formatDateRange(event.data_inicio, event.data_fim)

  const message = hasPastDays
    ? S.agenda.pastDaysWarning
    : S.agenda.multiDayWarning.replace('...', ` (${dateRangeStr})...`)

  // Build action buttons
  const actions = []

  // Option 1: Delete just this day
  if (selectedDate) {
    actions.push({
      text: S.agenda.deleteThisDay(dateDisplay),
      variant: 'danger',
      onclick: `window.__doDeleteDay(${event.id}, '${selectedDate}')`
    })
  }

  if (hasPastDays) {
    // Option 2: Delete from today onwards
    actions.push({
      text: S.agenda.deleteFromToday,
      variant: 'danger',
      onclick: `window.__doDeleteFromToday(${event.id})`
    })
  } else {
    // Option 2: Delete entire event
    actions.push({
      text: S.agenda.deleteAll,
      variant: 'danger',
      onclick: `window.__doDeleteAll(${event.id})`
    })
  }

  actions.push({
    text: S.common.cancel,
    variant: 'secondary',
    onclick: "window.hideModal('delete-options-modal')"
  })

  const modalHtml = Modal({
    id: 'delete-options-modal',
    title: S.agenda.deleteEvent,
    content: `<p class="text-slate-600 dark:text-slate-300">${message}</p>`,
    size: 'sm',
    actions
  })

  const existing = document.getElementById('delete-options-modal')
  if (existing) existing.remove()

  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)
  showModal('delete-options-modal')
}

const RECURRENCE_OPTIONS = [
  { value: '', label: S.common.noRepeat },
  { value: 'diaria', label: S.common.daily },
  { value: 'semanal', label: S.common.weekly },
  { value: 'quinzenal', label: S.common.biweekly },
  { value: 'mensal', label: S.common.monthly }
]

/**
 * Show event modal
 */
function showEventModal(date = null) {
  const family = getFamily()
  const currentUser = getUser()

  // Build members list for responsavel selector
  const membros = []
  if (currentUser) {
    membros.push({ value: currentUser.id, label: S.common.me })
  }
  if (family?.parceiro) {
    // Use nome_completo (decrypted) or nome, extract first name
    const partnerName = family.parceiro.nome_completo || family.parceiro.nome || 'Parceiro'
    const partnerFirstName = partnerName.split(' ')[0]
    membros.push({ value: family.parceiro.id, label: partnerFirstName })
  }

  // Default datetime (today at current hour)
  const now = new Date()
  const defaultDate = date || now.toISOString().split('T')[0]
  const defaultHour = now.getHours().toString().padStart(2, '0')
  const defaultDateTime = `${defaultDate}T${defaultHour}:00`

  // End time 2 hours later
  const endHour = ((now.getHours() + 2) % 24).toString().padStart(2, '0')
  const defaultEndDateTime = `${defaultDate}T${endHour}:00`

  const modalContent = `
    <form id="event-form" class="space-y-4">
      ${Select({
        name: 'responsavel_id',
        label: S.agenda.responsibleLabel,
        options: membros,
        placeholder: S.common.selectOption
      })}
      ${Select({
        name: 'tipo',
        label: S.agenda.typeLabel,
        options: EVENT_TYPES,
        placeholder: S.common.selectOption
      })}
      <div class="space-y-1">
        <label class="label">${S.agenda.titleLabel}</label>
        <input type="text" name="titulo" class="input w-full" placeholder="${S.agenda.titlePlaceholder}" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="space-y-1">
          <label class="label" for="data_inicio">${S.agenda.startLabel}</label>
          <input type="datetime-local" id="data_inicio" name="data_inicio" class="input w-full" value="${defaultDateTime}" required />
        </div>
        <div class="space-y-1">
          <label class="label" for="data_fim">${S.agenda.endLabel}</label>
          <input type="datetime-local" id="data_fim" name="data_fim" class="input w-full" value="${defaultEndDateTime}" min="${defaultDateTime}" />
        </div>
      </div>
      ${Select({
        name: 'recorrencia',
        label: S.agenda.repeatLabel,
        options: RECURRENCE_OPTIONS
      })}
      <div class="space-y-1">
        <label class="label">${S.agenda.notesLabel}</label>
        <textarea
          name="notas"
          rows="3"
          class="input w-full"
          placeholder="${S.agenda.notesPlaceholder}"
        ></textarea>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'event-modal',
    title: S.agenda.newEvent,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('event-modal')" },
      { text: S.common.save, variant: 'primary', onclick: 'window.__addEvent()' }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('event-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  // Set save button ID
  const saveBtn = document.querySelector('#event-modal .btn-primary')
  if (saveBtn) saveBtn.id = 'save-event-btn'

  // When start date changes, update end date min and adjust if needed
  const startInput = document.getElementById('data_inicio')
  const endInput = document.getElementById('data_fim')
  if (startInput && endInput) {
    startInput.addEventListener('change', () => {
      endInput.min = startInput.value
      if (endInput.value && endInput.value < startInput.value) {
        endInput.value = startInput.value
      }
    })
  }

  showModal('event-modal')
}

/**
 * Format date range for event display
 */
function formatDateRange(startStr, endStr) {
  if (!startStr) return ''
  const start = new Date(startStr)
  const startDate = start.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })
  const startTime = start.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })

  if (!endStr) return `${startDate} as ${startTime}`

  const end = new Date(endStr)
  const endDate = end.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' })
  const endTime = end.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })

  const sameDay = start.toDateString() === end.toDateString()

  if (sameDay) {
    return `${startDate}, ${startTime} - ${endTime}`
  }
  return `${startDate} ${startTime} - ${endDate} ${endTime}`
}

/**
 * Get Tailwind color classes for event type
 */
function getEventColorClasses(tipo) {
  const map = {
    custodia: { bg: 'bg-blue-500', bgLight: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
    ferias: { bg: 'bg-orange-500', bgLight: 'bg-orange-50 dark:bg-orange-500/10', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-800' },
    saude: { bg: 'bg-red-500', bgLight: 'bg-red-50 dark:bg-red-500/10', text: 'text-red-700 dark:text-red-300', border: 'border-red-200 dark:border-red-800' },
    escola: { bg: 'bg-purple-500', bgLight: 'bg-purple-50 dark:bg-purple-500/10', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
    extra: { bg: 'bg-emerald-500', bgLight: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  }
  return map[tipo?.toLowerCase()] || map.custodia
}

/**
 * Show event detail
 */
function showEventDetail(event) {
  const color = getEventColor(event.tipo)
  const colorClasses = getEventColorClasses(event.tipo)
  const currentUser = getUser()
  const isMe = String(event.responsavel_id) === String(currentUser?.id)
  const isCustodia = event.tipo === 'custodia'
  const isSwap = event.status === 'em_troca'

  // Build date range string
  const dateRange = formatDateRange(event.data_inicio, event.data_fim)

  const modalContent = `
    <div class="space-y-4">
      <!-- Event info banner with event color (orange for swaps) -->
      <div class="rounded-xl p-4" style="background: ${isSwap ? '#F97316' : getEventHexColor(event.tipo)}; color: white">
        <div class="flex items-center gap-3 mb-2">
          <span class="text-white">${isSwap ? `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>` : getEventIcon(event.tipo)}</span>
          ${isSwap ? `<span class="px-2 py-0.5 text-xs font-black bg-white/20 text-white rounded-full">TROCA</span>` : ''}
          ${!isCustodia && !isSwap ? `<span class="px-2 py-0.5 text-xs font-semibold bg-white/20 text-white rounded-full">${event.tipo}</span>` : ''}
        </div>
        <div class="flex items-center gap-2 text-sm text-white/90">
          <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
          <span>${dateRange}</span>
        </div>
      </div>

      ${event.notas ? `
        <div class="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase mb-1">${S.agenda.notesLabel}</p>
          <p class="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">${event.notas}</p>
        </div>
      ` : ''}

      ${event.papel_responsavel ? `
        <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
          <span>${S.dashboard.responsible}: <span class="font-medium text-slate-700 dark:text-slate-300">${isMe ? S.common.me : (firstName(event.papel_responsavel) || S.common.familiar)}</span></span>
        </div>
      ` : ''}

      <!-- Action buttons -->
      <div class="flex gap-2 pt-2">
        <button onclick="window.__showHandoverNotes(${event.id})" class="btn btn-secondary flex-1 flex items-center justify-center gap-2 text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          ${event.notas_transicao ? S.agenda.handoverNotes : S.agenda.notesLabel}
        </button>
        ${isMe && !isSwap ? (() => {
          const { canSwap, remaining } = checkSwapEligibility()
          return `
          <button onclick="window.__requestSwap(${JSON.stringify(event).replace(/"/g, '&quot;')})" class="btn btn-secondary flex-1 flex items-center justify-center gap-2 text-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/>
            </svg>
            ${S.agenda.swap}
            ${remaining !== null ? `<span class="text-xs ${remaining > 0 ? 'text-slate-400' : 'text-red-500'}">(${remaining})</span>` : ''}
          </button>`
        })() : ''}
      </div>
    </div>
  `

  const detailActions = []
  if (isSwap && eventHasFutureDays(event)) {
    // Swap events: show "Cancelar Troca" (either parent can cancel)
    detailActions.push({
      text: S.agenda.cancelSwap,
      variant: 'danger',
      onclick: `window.__cancelTroca(${event.id})`
    })
  } else if (isMe && !isSwap && eventHasFutureDays(event)) {
    // Regular events: show "Eliminar" (only owner)
    detailActions.push({
      text: S.common.delete,
      variant: 'danger',
      onclick: `window.__confirmDeleteEvent(JSON.parse(decodeURIComponent('${encodeURIComponent(JSON.stringify(event))}')));`
    })
  }
  detailActions.push({ text: S.common.close, variant: 'secondary', onclick: "window.hideModal('event-detail-modal')" })

  const modalHtml = Modal({
    id: 'event-detail-modal',
    title: event.titulo || (isCustodia ? S.agenda.typeCustodia : event.tipo),
    content: modalContent,
    size: 'md',
    actions: detailActions
  })

  // Remove existing modal if any
  const existing = document.getElementById('event-detail-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('event-detail-modal')
}

/**
 * Show handover notes modal for an event
 */
async function showHandoverNotesModal(eventoId) {
  // Close event detail modal if open
  hideModal('event-detail-modal')

  const modalContent = `<div id="handover-content"><div class="text-center py-8"><div class="spinner mx-auto mb-4"></div><p class="text-slate-500">${S.agenda.reviewingNotes}</p></div></div>`

  const modalHtml = Modal({
    id: 'handover-modal',
    title: S.agenda.handoverNotes,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('handover-modal')" }
    ]
  })

  // Remove existing modal
  const existing = document.getElementById('handover-modal')
  if (existing) existing.remove()

  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)
  showModal('handover-modal')

  // Load notes
  try {
    const result = await getNotasTransicao(eventoId)
    const notas = (result.success && result.notas) ? result.notas : []
    const currentUser = getUser()

    const handoverContainer = document.getElementById('handover-content')
    if (!handoverContainer) return

    handoverContainer.innerHTML = `
      <!-- Notes list -->
      <div class="space-y-3 mb-4 max-h-64 overflow-y-auto">
        ${notas.length > 0 ? notas.map(nota => `
          <div class="bg-slate-50 dark:bg-slate-800 rounded-lg p-3">
            <div class="flex items-center justify-between mb-1">
              <span class="text-sm font-medium text-slate-700 dark:text-slate-300">${nota.autor_id === currentUser?.id ? S.common.me : (nota.autor_nome || 'Parceiro')}</span>
              <span class="text-xs text-slate-400">${new Date(nota.selado_em).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <p class="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">${getNotaDisplay(nota.conteudo)}</p>
          </div>
        `).join('') : `
          <div class="text-center py-6 text-slate-400">
            <svg class="w-10 h-10 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <p class="text-sm">${S.agenda.noHandoverNotes}</p>
          </div>
        `}
      </div>

      <!-- New note input -->
      <div class="border-t border-slate-200 dark:border-slate-700 pt-4">
        <textarea id="handover-note-input" rows="3" class="input w-full mb-3" placeholder="${S.agenda.writeNote}"></textarea>
        <button id="seal-handover-btn" onclick="window.__sealHandoverNote(${eventoId})" class="btn btn-primary w-full flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
          ${S.agenda.registerNote}
        </button>
      </div>
    `
  } catch (e) {
    console.error('Error loading handover notes:', e)
    const handoverContainer = document.getElementById('handover-content')
    if (handoverContainer) {
      handoverContainer.innerHTML = `<div class="text-center py-8 text-red-500"><p>${S.api.errorLoadNotes}</p></div>`
    }
  }
}

/**
 * Seal a handover note
 */
async function sealHandoverNote(eventoId) {
  const input = document.getElementById('handover-note-input')
  const btn = document.getElementById('seal-handover-btn')
  const conteudo = input?.value?.trim()

  if (!conteudo) {
    alert(S.agenda.writeNoteFirst)
    return
  }

  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    const result = await selarNotaTransicao(eventoId, conteudo)
    if (result.success) {
      // Reload events to update the preview on event card
      loadAgendaData()
      // Reload the handover notes modal
      await showHandoverNotesModal(eventoId)
    } else {
      alert(result.error || S.agenda.errorRegisterNote)
      if (btn) {
        btn.disabled = false
        btn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg> ${S.agenda.registerNote}`
      }
    }
  } catch (e) {
    console.error('Error sealing note:', e)
    alert(S.agenda.errorRegisterNote)
    if (btn) {
      btn.disabled = false
      btn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg> ${S.agenda.registerNote}`
    }
  }
}

/**
 * Show swap request modal
 */
function showSwapModal(event) {
  // Close event detail modal
  hideModal('event-detail-modal')

  const family = getFamily()
  const currentUser = getUser()

  // Build members list for swap target (exclude current user)
  const membros = []
  if (family?.parceiro) {
    const partnerName = family.parceiro.nome_completo || family.parceiro.nome || 'Parceiro'
    const partnerFirstName = partnerName.split(' ')[0]
    membros.push({ value: family.parceiro.id, label: partnerFirstName })
  }

  // Convert dates for min/max attributes (datetime-local needs YYYY-MM-DDTHH:MM)
  const eventStartDT = (event.data_inicio || '').replace(' ', 'T').slice(0, 16)
  const eventEndDT = (event.data_fim || '').replace(' ', 'T').slice(0, 16)

  const modalContent = `
    <form id="swap-form" class="space-y-4">
      <div class="bg-blue-50 dark:bg-blue-500/10 rounded-lg p-3 text-sm text-blue-700 dark:text-blue-300">
        <p class="font-medium mb-1">${S.agenda.originalPeriod}</p>
        <p>${formatDateRange(event.data_inicio, event.data_fim)}</p>
        <p class="text-xs mt-1 opacity-70">${S.agenda.originalPeriodNote}</p>
      </div>

      ${Select({
        name: 'responsavel_troca_id',
        label: S.agenda.swapWith,
        options: membros,
        placeholder: S.common.selectOption
      })}

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="space-y-1">
          <label class="label" for="swap_inicio">${S.agenda.newStart}</label>
          <input type="datetime-local" id="swap_inicio" name="nova_inicio" class="input w-full" value="${eventStartDT}" min="${eventStartDT}" max="${eventEndDT}" required />
        </div>
        <div class="space-y-1">
          <label class="label" for="swap_fim">${S.agenda.newEnd}</label>
          <input type="datetime-local" id="swap_fim" name="nova_fim" class="input w-full" value="${eventEndDT}" min="${eventStartDT}" max="${eventEndDT}" required />
        </div>
      </div>

      <div class="space-y-1">
        <label class="label">${S.agenda.reason}</label>
        <textarea name="motivo" rows="3" class="input w-full" placeholder="${S.agenda.reasonPlaceholder}" maxlength="500" required></textarea>
        <p class="text-xs text-slate-400">${S.agenda.swapPermanent}</p>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'swap-modal',
    title: S.agenda.swapRequest,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('swap-modal')" },
      { text: S.agenda.swapRequest, variant: 'primary', onclick: `window.__submitSwap(${event.id}, '${(event.data_inicio || '').replace(/'/g, "\\'")}', '${(event.data_fim || '').replace(/'/g, "\\'")}')` }
    ]
  })

  // Remove existing modal
  const existing = document.getElementById('swap-modal')
  if (existing) existing.remove()

  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  // Set save button ID
  const saveBtn = document.querySelector('#swap-modal .btn-primary')
  if (saveBtn) saveBtn.id = 'swap-submit-btn'

  showModal('swap-modal')
}

/**
 * Submit swap request
 */
async function submitSwapRequest(eventoId, origStart, origEnd) {
  const form = document.getElementById('swap-form')
  if (!form) return

  const formData = new FormData(form)
  const responsavel_troca_id = formData.get('responsavel_troca_id')
  const nova_inicio = formData.get('nova_inicio')
  const nova_fim = formData.get('nova_fim')
  const motivo = formData.get('motivo')?.trim() || ''

  if (!responsavel_troca_id || !nova_inicio || !nova_fim) {
    alert(S.agenda.fillAllRequired)
    return
  }

  if (!motivo) {
    alert(S.agenda.reasonRequired)
    return
  }

  // Validate dates are within original event range
  const novaInTS = new Date(nova_inicio).getTime()
  const novaOutTS = new Date(nova_fim).getTime()
  const origInTS = new Date(origStart.replace(' ', 'T')).getTime()
  const origOutTS = new Date(origEnd.replace(' ', 'T')).getTime()

  if (novaInTS < origInTS || novaOutTS > origOutTS) {
    alert(S.agenda.swapOutOfRange)
    return
  }

  if (novaInTS >= novaOutTS) {
    alert(S.agenda.startBeforeEnd)
    return
  }

  const btn = document.getElementById('swap-submit-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    const result = await solicitarTroca({
      evento_id: eventoId,
      responsavel_troca_id: parseInt(responsavel_troca_id),
      nova_data_inicio: formatDateTimeForDB(nova_inicio),
      nova_data_fim: formatDateTimeForDB(nova_fim),
      motivo
    })

    if (result.success) {
      hideModal('swap-modal')
      await loadAgendaData()
    } else {
      alert(result.error || S.agenda.swapRequest)
      if (btn) {
        btn.disabled = false
        btn.innerHTML = S.agenda.swapRequest
      }
    }
  } catch (e) {
    console.error('Error submitting swap:', e)
    alert(S.agenda.swapRequest)
    if (btn) {
      btn.disabled = false
      btn.innerHTML = S.agenda.swapRequest
    }
  }
}

/**
 * Select day
 */
function selectDay(dateKey) {
  setSelectedDate(dateKey)
  renderAgendaContent()
}

/**
 * Change month
 */
function changeMonth(delta) {
  const { selectedMonth, selectedYear } = getAgenda()
  let newMonth = selectedMonth + delta
  let newYear = selectedYear

  if (newMonth < 1) {
    newMonth = 12
    newYear--
  } else if (newMonth > 12) {
    newMonth = 1
    newYear++
  }

  setAgendaMonth(newMonth, newYear)
  setSelectedDate(null) // Clear selection on month change
  loadAgendaData().then(() => renderAgendaContent())
}

/**
 * Toggle calendar compact mode
 */
function toggleCalendarCompact() {
  isCalendarCompact = !isCalendarCompact
  renderAgendaContent()
}

// Statistics state
let statsData = null
let statsMonth = new Date().getMonth() + 1
let statsYear = new Date().getFullYear()
let statsLoading = false

const STAT_MONTHS = S.calendar.months

/**
 * Check if current month for stats
 */
function isCurrentMonthStats(mes, ano) {
  const now = new Date()
  return mes === now.getMonth() + 1 && ano === now.getFullYear()
}

/**
 * Check if user can access stats for selected month
 * Current month is always free, previous months require premium
 */
function canAccessStats() {
  if (isCurrentMonthStats(statsMonth, statsYear)) {
    return true
  }
  const family = getFamily()
  return family?.isPremium === true
}

/**
 * Load statistics data
 */
async function loadStatsData() {
  // Check premium access before loading
  if (!canAccessStats()) {
    statsData = null
    statsLoading = false
    renderStatsContent()
    return
  }

  statsLoading = true
  renderStatsContent()

  try {
    const result = await getEstatisticas(statsMonth, statsYear)
    if (result.success !== false && Array.isArray(result)) {
      statsData = result
    } else if (result.error) {
      statsData = { error: result.error }
    } else {
      statsData = result
    }
  } catch (e) {
    console.error('Error loading stats:', e)
    statsData = { error: 'Erro ao carregar estatisticas' }
  }

  statsLoading = false
  renderStatsContent()
}

/**
 * Change stats month
 */
function changeStatsMonth(delta) {
  let newMonth = statsMonth + delta
  let newYear = statsYear

  if (newMonth < 1) {
    newMonth = 12
    newYear--
  } else if (newMonth > 12) {
    newMonth = 1
    newYear++
  }

  // Don't allow future months
  const now = new Date()
  if (newYear > now.getFullYear() || (newYear === now.getFullYear() && newMonth > now.getMonth() + 1)) {
    return
  }

  statsMonth = newMonth
  statsYear = newYear
  loadStatsData()
}

/**
 * Send stats by email
 */
async function sendStatsEmail() {
  const btn = document.getElementById('send-stats-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    if (!statsData || !Array.isArray(statsData) || statsData.length === 0) {
      alert('Sem dados para enviar')
      return
    }

    const currentUser = getUser()
    const totalHours = statsData.reduce((sum, s) => sum + (s.total_horas || 0), 0)
    const totalTurnos = statsData.reduce((sum, s) => sum + (s.total_turnos || 0), 0)
    const totalSaude = statsData.reduce((sum, s) => sum + (s.count_saude || 0), 0)
    const totalEscola = statsData.reduce((sum, s) => sum + (s.count_escola || 0), 0)
    const totalExtra = statsData.reduce((sum, s) => sum + (s.count_extra || 0), 0)

    // --- Summary table ---
    let emailHtml = `<h3 style="color: #1E293B; margin-bottom: 16px;">Resumo de Assiduidade</h3>`
    emailHtml += `<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">`
    emailHtml += `<tr style="background: #F3F4F6;"><th style="text-align: left; padding: 10px;">${S.dashboard.responsible}</th><th style="text-align: center; padding: 10px;">Horas</th><th style="text-align: center; padding: 10px;">%</th><th style="text-align: center; padding: 10px;">Transicoes</th></tr>`
    statsData.forEach(stat => {
      const pct = totalHours > 0 ? Math.round((stat.total_horas / totalHours) * 100) : 0
      emailHtml += `<tr><td style="padding: 10px; border-bottom: 1px solid #E5E7EB;">${firstName(stat.nome) || S.common.familiar}</td><td style="text-align: center; padding: 10px; border-bottom: 1px solid #E5E7EB;">${stat.total_horas}h</td><td style="text-align: center; padding: 10px; border-bottom: 1px solid #E5E7EB;">${pct}%</td><td style="text-align: center; padding: 10px; border-bottom: 1px solid #E5E7EB;">${stat.total_turnos || 0}</td></tr>`
    })
    emailHtml += `</table>`

    // --- Category breakdown ---
    if (totalSaude > 0 || totalEscola > 0 || totalExtra > 0) {
      emailHtml += `<h3 style="color: #1E293B; margin-bottom: 12px;">Por Categoria</h3><table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">`
      if (totalSaude > 0) emailHtml += `<tr><td style="padding: 8px; border-bottom: 1px solid #E5E7EB;">${S.agenda.typeSaude}</td><td style="text-align: center; padding: 8px; border-bottom: 1px solid #E5E7EB; font-weight: bold;">${totalSaude}</td></tr>`
      if (totalEscola > 0) emailHtml += `<tr><td style="padding: 8px; border-bottom: 1px solid #E5E7EB;">${S.agenda.typeEscola}</td><td style="text-align: center; padding: 8px; border-bottom: 1px solid #E5E7EB; font-weight: bold;">${totalEscola}</td></tr>`
      if (totalExtra > 0) emailHtml += `<tr><td style="padding: 8px; border-bottom: 1px solid #E5E7EB;">${S.agenda.typeExtra}</td><td style="text-align: center; padding: 8px; border-bottom: 1px solid #E5E7EB; font-weight: bold;">${totalExtra}</td></tr>`
      emailHtml += `</table>`
    }

    // --- Detailed event log ---
    const { eventos } = getAgenda()
    const monthEvents = (eventos || []).filter(ev => {
      const d = new Date(ev.data_inicio)
      return d.getMonth() + 1 === statsMonth && d.getFullYear() === statsYear
    }).sort((a, b) => new Date(a.data_inicio) - new Date(b.data_inicio))

    if (monthEvents.length > 0) {
      const typeColors = { custodia: '#3B82F6', ferias: '#F97316', saude: '#EF4444', escola: '#8B5CF6', extra: '#10B981' }
      emailHtml += `<h3 style="color: #1E293B; margin-bottom: 16px;">Log Detalhado</h3>`
      emailHtml += `<div style="margin-bottom: 24px;">`
      monthEvents.forEach(ev => {
        const dt = new Date(ev.data_inicio)
        const dateStr = `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`
        const color = typeColors[ev.tipo] || '#3B82F6'
        const isCustodia = ev.tipo === 'custodia'
        const title = ev.titulo || (isCustodia ? S.agenda.typeCustodia : ev.tipo)
        const isMe = String(ev.responsavel_id) === String(currentUser?.id)
        const nome = isMe ? S.common.me : (firstName(ev.papel_responsavel) || S.common.familiar)
        const notaPreview = ev.notas_transicao ? getNotaDisplay(ev.notas_transicao) : ''

        emailHtml += `<div style="padding: 12px; background: #F9FAFB; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid ${color};">`
        emailHtml += `<strong style="color: #1E293B;">${title}</strong>`
        if (ev.status === 'em_troca') emailHtml += ` <span style="background: #F97316; color: white; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">TROCA</span>`
        if (!isCustodia && ev.status !== 'em_troca') emailHtml += ` <span style="background: ${color}20; color: ${color}; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">${ev.tipo}</span>`
        emailHtml += `<br><span style="font-size: 12px; color: #6B7280;">${dateStr} - ${nome}</span>`
        if (notaPreview) emailHtml += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #E5E7EB; font-size: 12px; color: #6B7280;">Nota: ${notaPreview}</div>`
        emailHtml += `</div>`
      })
      emailHtml += `</div>`
    }

    const result = await sendStatsReport(statsMonth, statsYear, emailHtml)
    if (result.success) {
      if (btn) {
        btn.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
          </svg>
          <span>Email enviado</span>
        `
      }
    } else {
      alert(result.error || 'Erro ao enviar email')
      if (btn) {
        btn.disabled = false
        btn.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          <span>Enviar por Email</span>
        `
      }
    }
  } catch (e) {
    alert('Erro ao enviar email')
    if (btn) {
      btn.disabled = false
      btn.innerHTML = `
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
        </svg>
        <span>Enviar por Email</span>
      `
    }
  }
}

/**
 * Show statistics modal
 */
function showStatsModal() {
  // Reset to current month
  statsMonth = new Date().getMonth() + 1
  statsYear = new Date().getFullYear()
  statsData = null

  const modalContent = `<div id="stats-content"></div>`

  const modalHtml = Modal({
    id: 'stats-modal',
    title: 'Relatório de Guarda',
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('stats-modal')" }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('stats-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('stats-modal')

  // Load data after modal is shown
  loadStatsData()
}

/**
 * Render statistics content inside modal
 */
function renderStatsContent() {
  const container = document.getElementById('stats-content')
  if (!container) return

  const now = new Date()
  const canGoForward = !(statsYear === now.getFullYear() && statsMonth === now.getMonth() + 1)
  const currentUser = getUser()

  // Month navigation
  let html = `
    <div class="flex items-center justify-between mb-6">
      <button onclick="window.__changeStatsMonth(-1)" class="btn btn-icon btn-secondary">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
      <h3 class="text-lg font-bold text-slate-900 dark:text-white">
        ${STAT_MONTHS[statsMonth - 1]} ${statsYear}
      </h3>
      <button onclick="window.__changeStatsMonth(1)" class="btn btn-icon btn-secondary" ${!canGoForward ? 'disabled' : ''}>
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  `

  // Check premium access for previous months
  if (!canAccessStats()) {
    html += `
      <div class="text-center py-8">
        <div class="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
          </svg>
        </div>
        <h4 class="text-lg font-bold text-slate-900 dark:text-white mb-2">${S.premium.title}</h4>
        <p class="text-slate-500 dark:text-slate-400 mb-2 max-w-sm mx-auto">
          Visualizar estatisticas de meses anteriores requer uma subscricao Elios Premium Familia. O mes atual e sempre gratuito.
        </p>
        <p class="text-xs text-slate-400 dark:text-slate-500 mb-6">${S.premium.subtitle}</p>
        <button onclick="window.hideModal('stats-modal'); setTimeout(() => window.location.hash='/premium', 150)" class="btn btn-primary">
          <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
          </svg>
          ${S.agenda.viewPremium}
        </button>
      </div>
    `
    container.innerHTML = html
    return
  }

  if (statsLoading) {
    html += `
      <div class="text-center py-8">
        <div class="spinner mx-auto mb-4"></div>
        <p class="text-slate-500">${S.common.loading}</p>
      </div>
    `
    container.innerHTML = html
    return
  }

  if (statsData?.error) {
    html += `
      <div class="text-center py-8 text-red-500">
        <p>${statsData.error}</p>
      </div>
    `
    container.innerHTML = html
    return
  }

  if (!statsData || !Array.isArray(statsData) || statsData.length === 0) {
    html += `
      <div class="text-center py-8">
        <div class="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
          ${IconCalendar()}
        </div>
        <p class="text-slate-500 dark:text-slate-400">Sem dados para este mes</p>
      </div>
    `
    container.innerHTML = html
    return
  }

  // Calculate totals
  const totalHours = statsData.reduce((sum, s) => sum + (s.total_horas || 0), 0)
  const totalTurnos = statsData.reduce((sum, s) => sum + (s.total_turnos || 0), 0)
  const colors = ['#3B82F6', '#F97316', '#22C55E', '#8B5CF6']

  // My stats
  const myStat = statsData.find(s => String(s.responsavel_id) === String(currentUser?.id))
  const myHours = myStat?.total_horas || 0
  const myPct = totalHours > 0 ? Math.round((myHours / totalHours) * 100) : 0

  // Equilibrio de Tempo (matches iOS BalanceDonutSection)
  html += `
    <div class="mb-6">
      <h4 class="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">Equilibrio de Tempo</h4>
      <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <div class="flex items-center gap-6 mb-4">
          <div class="relative w-24 h-24 flex-shrink-0">
            <svg viewBox="0 0 36 36" class="w-24 h-24 -rotate-90">
              <circle cx="18" cy="18" r="14" fill="none" stroke-width="4" class="stroke-slate-100 dark:stroke-slate-700"/>
              ${statsData.map((stat, i) => {
                const pct = totalHours > 0 ? (stat.total_horas / totalHours) * 100 : 0
                const prevPct = statsData.slice(0, i).reduce((sum, s) => sum + (totalHours > 0 ? (s.total_horas / totalHours) * 100 : 0), 0)
                const circumference = 2 * Math.PI * 14
                return `<circle cx="18" cy="18" r="14" fill="none" stroke="${colors[i % colors.length]}" stroke-width="4"
                  stroke-dasharray="${(pct / 100) * circumference} ${circumference}"
                  stroke-dashoffset="${-(prevPct / 100) * circumference}"
                  stroke-linecap="round"/>`
              }).join('')}
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class="text-lg font-black text-slate-900 dark:text-white">${myPct}%</span>
              <span class="text-[8px] font-bold text-slate-400 uppercase">O meu tempo</span>
            </div>
          </div>
          <div class="flex flex-col gap-3">
            ${statsData.map((stat, i) => {
              const isMe = String(stat.responsavel_id) === String(currentUser?.id)
              const label = isMe ? S.common.me : (firstName(stat.nome) || S.common.familiar)
              return `
                <div class="flex items-center gap-2">
                  <div class="w-2 h-2 rounded-full" style="background: ${colors[i % colors.length]}"></div>
                  <span class="text-xs font-medium text-slate-500 dark:text-slate-400">${label}</span>
                  <span class="text-xs font-bold text-slate-900 dark:text-white ml-auto">${stat.total_horas}h</span>
                </div>`
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `

  // Metrics grid (matches iOS metricsGrid)
  html += `
    <div class="grid grid-cols-2 gap-3 mb-6">
      <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <svg class="w-5 h-5 text-blue-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <p class="text-2xl font-black text-slate-900 dark:text-white">${totalHours}h</p>
        <p class="text-[10px] font-bold text-slate-400 uppercase">Total Horas</p>
      </div>
      <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <svg class="w-5 h-5 text-orange-500 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>
        <p class="text-2xl font-black text-slate-900 dark:text-white">${totalTurnos}</p>
        <p class="text-[10px] font-bold text-slate-400 uppercase">Transicoes</p>
      </div>
    </div>
  `

  // Foco por Categoria with split bars (matches iOS CategoryBreakdownSection)
  const totalSaude = statsData.reduce((sum, s) => sum + (s.count_saude || 0), 0)
  const totalEscola = statsData.reduce((sum, s) => sum + (s.count_escola || 0), 0)
  const totalExtra = statsData.reduce((sum, s) => sum + (s.count_extra || 0), 0)

  if (totalSaude > 0 || totalEscola > 0 || totalExtra > 0) {
    const mySaude = myStat?.count_saude || 0
    const myEscola = myStat?.count_escola || 0
    const myExtra = myStat?.count_extra || 0
    const otherSaude = totalSaude - mySaude
    const otherEscola = totalEscola - myEscola
    const otherExtra = totalExtra - myExtra

    function categoryBar(label, icon, myVal, otherVal) {
      const total = myVal + otherVal
      if (total === 0) return ''
      const myPct = Math.round((myVal / total) * 100)
      const otherPct = 100 - myPct
      return `
        <div class="mb-4 last:mb-0">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              ${icon}
              <span class="text-xs font-bold text-slate-700 dark:text-slate-300">${label}</span>
            </div>
            <span class="text-xs font-bold text-slate-400">${total}</span>
          </div>
          <div class="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex">
            <div class="h-full rounded-l-full" style="width: ${myPct}%; background: #3B82F6"></div>
            <div class="h-full rounded-r-full" style="width: ${otherPct}%; background: #F97316"></div>
          </div>
        </div>`
    }

    html += `
      <div class="mb-6">
        <h4 class="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">Foco por Categoria</h4>
        <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
          ${categoryBar(S.agenda.typeSaude,
            '<svg class="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/></svg>',
            mySaude, otherSaude)}
          ${categoryBar(S.agenda.typeEscola,
            '<svg class="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
            myEscola, otherEscola)}
          ${categoryBar(S.agenda.typeExtra,
            '<svg class="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 24 24"><path d="M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-.3 0-.5.1-.8.1l-5.2 2.2v4.7h2v-3.4l1.8-.7-1.6 8.1-4.9-1-.4 2 7 1.4z"/></svg>',
            myExtra, otherExtra)}
        </div>
      </div>
    `
  }

  // Assiduidade de Turnos (matches iOS TurnHistorySection)
  html += `
    <div class="mb-6">
      <h4 class="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">Assiduidade de Turnos</h4>
      <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
        ${statsData.map((stat, i) => {
          const isMe = String(stat.responsavel_id) === String(currentUser?.id)
          const label = isMe ? S.common.me : (firstName(stat.nome) || S.common.familiar)
          return `
            <div class="flex items-center justify-between p-3">
              <span class="font-medium text-slate-900 dark:text-white">${label}</span>
              <span class="text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg">${stat.total_turnos || 0} turnos</span>
            </div>`
        }).join('')}
      </div>
    </div>
  `

  // Export/Email button (matches iOS exportButton)
  html += `
    <button id="send-stats-btn" onclick="window.__sendStatsEmail()" class="btn btn-primary w-full flex items-center justify-center gap-2">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
      </svg>
      <span>Enviar por Email</span>
    </button>
  `

  container.innerHTML = html
}

/**
 * Format date
 */
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })
}

/**
 * Format time
 */
function formatTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Format event time label based on context of the viewed day (matches iOS formatarLabelHorario)
 * - Same day: "Das HH:MM ate HH:MM"
 * - Starts today, ends later: "Comeca as HH:MM"
 * - Ends today, started before: "Termina as HH:MM"
 * - Middle day: "Dia Todo"
 */
function formatEventTimeLabel(event, viewingDate) {
  if (!event.data_inicio) return ''
  const startStr = (event.data_inicio || '').replace('T', ' ')
  const endStr = (event.data_fim || event.data_inicio || '').replace('T', ' ')
  const start = new Date(startStr)
  const end = new Date(endStr)
  const viewing = new Date(viewingDate + 'T00:00:00')

  const startDay = start.toDateString()
  const endDay = end.toDateString()
  const viewDay = viewing.toDateString()

  const timeFmt = (d) => d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })

  const isStartToday = startDay === viewDay
  const isEndToday = endDay === viewDay

  if (isStartToday && isEndToday) {
    return `Das ${timeFmt(start)} até ${timeFmt(end)}`
  } else if (isStartToday) {
    return `Começa às ${timeFmt(start)}`
  } else if (isEndToday) {
    return `Termina às ${timeFmt(end)}`
  } else {
    return S.common.allDay
  }
}

/**
 * Render agenda content
 */
function renderAgendaContent() {
  const container = document.getElementById('agenda-content')
  if (!container) return

  const { eventos, selectedDate, selectedMonth, selectedYear, loading } = getAgenda()

  if (loading) {
    container.innerHTML = `
      <div class="space-y-6">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'list', lines: 5 })}
      </div>
    `
    return
  }

  // Group events by date
  const eventsByDate = groupEventsByDate(eventos)

  // Get events for selected date
  const selectedDateEvents = selectedDate ? (eventsByDate[selectedDate] || []) : []

  container.innerHTML = `
    <!-- Calendar -->
    ${Calendar({
      month: selectedMonth,
      year: selectedYear,
      events: eventsByDate,
      selectedDate,
      onDayClick: 'window.__selectDay',
      onMonthChange: 'window.__changeMonth',
      compact: isCalendarCompact,
      onToggleCompact: 'window.__toggleCalendarCompact'
    })}

    <!-- Selected Day Events -->
    ${selectedDate ? `
      <div class="mt-6">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">${formatDate(selectedDate)}</h3>

        <div class="space-y-3">
          ${selectedDateEvents.length > 0 ? selectedDateEvents.map(event => {
            const evColor = getEventColor(event.tipo)
            const isCustodiaEv = event.tipo === 'custodia'
            const isSwapEv = event.status === 'em_troca'
            const currentUserEv = getUser()
            const isMeEv = String(event.responsavel_id) === String(currentUserEv?.id)
            const responsavelDisplay = isMeEv ? S.common.me : (firstName(event.papel_responsavel) || S.common.familiar)

            // Swap events: orange theme. Normal events: type color
            const hexColor = isSwapEv ? '#F97316' : getEventHexColor(event.tipo)
            const swapIcon = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>`

            return `<div class="rounded-xl p-4 event-card-agenda" data-event-id="${event.id}" style="background: ${hexColor}0D; border: 1px solid ${hexColor}25;">
            <div class="cursor-pointer" onclick="window.__showEventDetail(${JSON.stringify(event).replace(/"/g, '&quot;')})">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg flex items-center justify-center" style="background: ${hexColor}; color: white">
                    ${isSwapEv ? swapIcon : getEventIcon(event.tipo)}
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="font-medium ${isSwapEv ? 'text-orange-600 dark:text-orange-400' : 'text-slate-900 dark:text-white'}">${event.titulo || (isCustodiaEv ? S.agenda.typeCustodia : event.tipo)}</p>
                      ${isSwapEv ? `
                        <span class="px-1.5 py-0.5 text-xs font-black bg-orange-500 text-white rounded">TROCA</span>
                      ` : ''}
                    </div>
                    <div class="flex items-center gap-2 mt-0.5">
                      ${!isCustodiaEv && !isSwapEv ? Badge({ text: event.tipo, color: evColor, size: 'sm' }) : ''}
                      <span class="text-sm ${isSwapEv ? 'text-orange-500 dark:text-orange-400 font-semibold' : 'text-slate-500'}">${formatEventTimeLabel(event, selectedDate)}</span>
                      ${responsavelDisplay ? `<span class="text-sm text-slate-400">• ${responsavelDisplay}</span>` : ''}
                    </div>
                  </div>
                </div>
                <svg class="w-5 h-5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </div>
              ${event.notas_transicao ? `
                <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <svg class="w-4 h-4 ${isSwapEv ? 'text-orange-500' : 'text-blue-500'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                  </svg>
                  <span class="truncate">${getNotaDisplay(event.notas_transicao)}</span>
                </div>
              ` : ''}
            </div>
          </div>`}).join('') : `
            <div class="text-center py-8 text-slate-500 dark:text-slate-400">
              <p>Sem eventos neste dia</p>
            </div>
          `}
        </div>
      </div>
    ` : `
      <div class="mt-6 text-center py-8 text-slate-500 dark:text-slate-400">
        <p>Selecione um dia para ver os eventos</p>
      </div>
    `}

    <!-- Encryption info -->
    <div class="mt-6">
      ${EncryptionInfoCard()}
    </div>
  `
}

/**
 * Main render function
 */
export function renderAgenda() {
  // Attach global handlers
  window.__selectDay = selectDay
  window.__changeMonth = changeMonth
  window.__toggleCalendarCompact = toggleCalendarCompact
  window.__showEventModal = showEventModal
  window.__showEventDetail = showEventDetail
  window.__addEvent = addNewEvent
  window.__showStatsModal = showStatsModal
  window.__changeStatsMonth = changeStatsMonth
  window.__sendStatsEmail = sendStatsEmail
  window.__confirmDeleteEvent = (event) => {
    hideModal('event-detail-modal')
    showDeleteConfirmation(event)
  }
  window.__doDeleteAll = (id) => {
    hideModal('delete-options-modal')
    removeEvent(id)
  }
  window.__doDeleteDay = (id, dateStr) => {
    hideModal('delete-options-modal')
    removeEventDay(id, dateStr)
  }
  window.__doDeleteFromToday = (id) => {
    hideModal('delete-options-modal')
    removeEventFromToday(id)
  }
  window.__showHandoverNotes = showHandoverNotesModal
  window.__sealHandoverNote = sealHandoverNote
  window.__showSwapModal = (event) => showSwapModal(event)
  window.__requestSwap = (event) => {
    const { canSwap } = checkSwapEligibility()
    if (canSwap) {
      showSwapModal(event)
    } else {
      hideModal('event-detail-modal')
      showSwapPaywall()
    }
  }
  window.__submitSwap = submitSwapRequest
  window.__cancelTroca = (eventoId) => {
    showConfirm(
      S.agenda.cancelSwap,
      'Tem a certeza que deseja cancelar esta troca? O horario original sera restaurado.',
      async () => {
        try {
          const result = await cancelTroca(eventoId)
          if (result.success) {
            hideModal('event-detail-modal')
            await loadAgendaData()
          } else {
            alert(result.error || 'Erro ao cancelar troca')
          }
        } catch (e) {
          console.error('Error cancelling swap:', e)
          alert('Erro ao cancelar troca')
        }
      }
    )
  }

  // Check if navigating to a specific date/event from dashboard
  const gotoData = sessionStorage.getItem('elios_agenda_goto')
  let gotoEventId = null
  if (gotoData) {
    sessionStorage.removeItem('elios_agenda_goto')
    try {
      const { date, eventId } = JSON.parse(gotoData)
      gotoEventId = eventId || null
      if (date) {
        const [y, m] = date.split('-').map(Number)
        setAgendaMonth(m, y)
        setSelectedDate(date)
      } else {
        const today = new Date().toISOString().split('T')[0]
        setSelectedDate(today)
      }
    } catch (e) {
      console.error('Error parsing agenda goto data:', e)
      const today = new Date().toISOString().split('T')[0]
      setSelectedDate(today)
    }
  } else {
    const today = new Date().toISOString().split('T')[0]
    setSelectedDate(today)
  }

  // Initial load, then blink event if navigating from dashboard
  loadAgendaData().then(() => {
    if (gotoEventId) {
      setTimeout(() => {
        const card = document.querySelector(`[data-event-id="${gotoEventId}"]`)
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' })
          card.classList.add('event-highlight-blink')
          setTimeout(() => card.classList.remove('event-highlight-blink'), 3000)
        }
      }, 400)
    }
  })

  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'agenda' })}
      </div>

      <!-- Mobile Header -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.nav.agenda}</h1>
          <button onclick="window.__showStatsModal()" class="mobile-header-action">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="agenda-content" class="content-container">
          <div class="space-y-6">
            ${Skeleton({ type: 'card' })}
            ${Skeleton({ type: 'list', lines: 5 })}
          </div>
        </div>
      </main>

      <!-- Desktop Action Bar -->
      <div class="desktop-action-bar">
        <div class="flex items-center gap-3">
          ${Button({ text: S.common.report, variant: 'secondary', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`, onclick: 'window.__showStatsModal()' })}
          ${Button({ text: `${S.common.add} ${S.common.event}`, variant: 'primary', icon: IconPlus(), onclick: 'window.__showEventModal()' })}
        </div>
      </div>

      <!-- FAB for Mobile - Full width button -->
      <div class="mobile-bottom-action safe-area-bottom">
        <button onclick="window.__showEventModal()" class="btn btn-primary w-full flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>${S.common.add} ${S.common.event}</span>
        </button>
      </div>
    </div>
  `
}
