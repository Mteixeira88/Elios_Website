/**
 * Partilha (Sharing) Page - matches iOS PartilhaInfoView
 * Category/subcategory pills, stacked sections, verification codes, reports
 */
console.log('partilha.js loaded - change 21')

import { S } from '../lib/strings.js'
import { getUser, getPartilha, setPartilha, setPartilhaLoading, getFamily, setFamily, hasPartner, setPartilhaCategoryFilter, setPartilhaSubcategoryFilter, setPartilhaMonthFilter, setCurrentTopic, clearCurrentTopic, setPollingInterval } from '../lib/store.js'
import { getDadosHome, getPartilhaCategorias, getPartilha as fetchPartilha, addPartilha, confirmarLeitura, deletePartilha, getQuotaStatus, getFileUrl, getPartilhaReport, sendPartilhaReportEmail, joinTopic, addComment, getComments, concludeTopic, saveTopicPdf } from '../lib/api.js'
import { Button, Card, EmptyState, Skeleton, Badge, EncryptionInfoCard, IconDocument, IconPlus, IconTrash, IconCheck, IconEye, IconLink } from '../components/ui.js'
import { Modal, showModal, hideModal, showConfirm } from '../components/modal.js'
import { FileUpload, getSelectedFile } from '../components/file-upload.js'
import { DesktopNav } from '../components/navigation.js'

// ============================================
// Constants
// ============================================

const MONTH_NAMES = S.calendar.months
const POLL_INTERVAL_MS = 5000

// Module-level state for add form
let addFormCategoryId = null
let addFormSubcategoryId = null
let categoriesCache = []

// Tab state: 'join', 'active', 'concluded'
let currentTab = 'active'

// Topic detail state
let isInTopicDetail = false
let currentTopicData = null
let currentTopicComments = []
let currentTopicLimits = null
let pollInterval = null

// ============================================
// Utility Functions
// ============================================

function hexToRgba(hex, alpha = 1) {
  if (!hex) return `rgba(100,116,139,${alpha})`
  hex = hex.replace('#', '')
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function isValidURL(str) {
  if (!str) return false
  let url = str.trim()
  if (!url.match(/^https?:\/\//i)) url = 'https://' + url
  try {
    const parsed = new URL(url)
    return parsed.host.includes('.')
  } catch {
    return false
  }
}

function normalizeURL(str) {
  if (!str) return str
  const trimmed = str.trim()
  if (!trimmed.match(/^https?:\/\//i)) return 'https://' + trimmed
  return trimmed
}

function linkifyText(text) {
  if (!text) return ''
  const urlRegex = /(https?:\/\/[^\s<]+)/gi
  return text.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener" class="text-blue-500 underline break-all">$1</a>')
}

function getDomainFromUrl(url) {
  try {
    return new URL(normalizeURL(url)).hostname
  } catch {
    return url
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatMonthLabel(mes, ano) {
  return `${MONTH_NAMES[mes - 1]} ${ano}`
}

function getFirstName(fullName) {
  if (!fullName) return ''
  return fullName.split(' ')[0]
}

/** Map SF Symbol names to simple SVG icons */
function getCategoryIcon(iconName, size = 16) {
  const icons = {
    'folder.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>`,
    'cross.case.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM10 4h4v2h-4V4zm5 11h-2v2c0 .55-.45 1-1 1s-1-.45-1-1v-2H9c-.55 0-1-.45-1-1s.45-1 1-1h2v-2c0-.55.45-1 1-1s1 .45 1 1v2h2c.55 0 1 .45 1 1s-.45 1-1 1z"/></svg>`,
    'doc.text.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 9H8v2h5v-2zm2-2H8v2h7V9zm-7 6h5v-2H8v2zm13-8h-5V2l5 5z"/></svg>`,
    'banknote.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M2 7c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V7zm10 8c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3z"/></svg>`,
    'scale.3d': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>`,
    'ellipsis.circle.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 10c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm4 2c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm4 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>`,
    'tray.full.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 14H6v-2h12v2zm0-4H6v-2h12v2zm0-4H6V6h12v2z"/></svg>`,
    'text.bubble.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 10H6v-2h12v2zm0-3H6V7h12v2z"/></svg>`,
    'photo.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>`,
    'link': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>`,
    'doc.fill': `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6z"/></svg>`,
  }
  return icons[iconName] || icons['doc.text.fill']
}

// ============================================
// Partner Checking
// ============================================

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

function renderNoPartnerMessage() {
  const mobileAction = document.querySelector('.mobile-bottom-action')
  const desktopBar = document.querySelector('.desktop-action-bar')
  if (mobileAction) mobileAction.style.display = 'none'
  if (desktopBar) desktopBar.style.display = 'none'

  const container = document.getElementById('partilha-content')
  if (!container) return
  container.innerHTML = `
    <div class="flex flex-col items-center justify-center py-16 px-4">
      <div class="w-20 h-20 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mb-6">
        <svg class="w-10 h-10 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
        </svg>
      </div>
      <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-3 text-center">${S.common.connectPartner}</h2>
      <p class="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-center">
        ${S.common.connectPartnerShort}
      </p>
      <button onclick="window.location.hash='/familia'" class="btn btn-primary">${S.common.goToFamily}</button>
    </div>
  `
}

// ============================================
// Data Loading
// ============================================

async function loadPartilhaData(filters = {}) {
  const hasPartner = await checkPartnerConnected()
  if (!hasPartner) {
    renderNoPartnerMessage()
    return
  }

  setPartilhaLoading(true)
  renderPartilhaContent()

  try {
    // Build filter params
    const apiFilters = {}
    const { selectedMes } = getPartilha()
    if (selectedMes) {
      apiFilters.mes = selectedMes.mes
      apiFilters.ano = selectedMes.ano
    }

    const [categoriasRes, partilhaRes, quotaRes] = await Promise.all([
      getPartilhaCategorias(),
      fetchPartilha(apiFilters),
      getQuotaStatus()
    ])

    // Store categories
    const categorias = categoriasRes.success ? (categoriasRes.categorias || categoriasRes.data || []) : []
    categoriesCache = categorias

    // Get a_rever and historico (already decrypted by api.js)
    const aRever = partilhaRes.a_rever || []
    const historico = partilhaRes.historico || []
    const mesesDisponiveis = partilhaRes.meses_disponiveis || []

    // Split historico into ativos and concluded
    const ativos = historico.filter(i => !i.concluded && !i.archived && !i.meu_arquivado_em)
    const concluded = historico.filter(i => i.concluded)

    // Quota
    const quota = quotaRes.success ? (quotaRes.data || quotaRes) : null

    setPartilha({ categorias, aRever, ativos, concluded, mesesDisponiveis, quota })
  } catch (e) {
    console.error('Error loading partilha:', e)
  }

  setPartilhaLoading(false)
  renderPartilhaContent()

  // Auto-open detail if navigated from dashboard
  const pendingDetailId = sessionStorage.getItem('elios_open_partilha_detail')
  if (pendingDetailId) {
    sessionStorage.removeItem('elios_open_partilha_detail')
    setTimeout(() => showTopicDetail(parseInt(pendingDetailId, 10)), 300)
  }
}

// ============================================
// Filtering
// ============================================

function getFilteredItems(items, selectedCategoryId, selectedSubcategoryId) {
  let filtered = items
  if (selectedCategoryId) {
    filtered = filtered.filter(i => i.categoria_id === selectedCategoryId)
  }
  if (selectedSubcategoryId) {
    filtered = filtered.filter(i => i.subcategoria_id === selectedSubcategoryId)
  }
  return filtered
}

// ============================================
// Rendering
// ============================================

function renderPartilhaContent() {
  // If in topic detail, don't re-render list
  if (isInTopicDetail) return

  const container = document.getElementById('partilha-content')
  if (!container) return

  const { categorias, aRever, ativos, concluded, mesesDisponiveis, quota, selectedCategoryId, selectedSubcategoryId, selectedMes, loading } = getPartilha()

  if (loading) {
    container.innerHTML = `
      <div class="space-y-4">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'list', lines: 4 })}
      </div>
    `
    return
  }

  // Filter items client-side
  const filteredJoin = getFilteredItems(aRever || [], selectedCategoryId, selectedSubcategoryId)
  const filteredActive = getFilteredItems(ativos || [], selectedCategoryId, selectedSubcategoryId)
  const filteredConcluded = getFilteredItems(concluded || [], selectedCategoryId, selectedSubcategoryId)

  // Find selected category for subcategories
  const selectedCategory = selectedCategoryId ? (categorias || []).find(c => c.id === selectedCategoryId) : null

  // Tab counts
  const joinCount = (aRever || []).length
  const activeCount = (ativos || []).length
  const concludedCount = (concluded || []).length

  container.innerHTML = `
    ${renderQuotaCard(quota)}
    ${renderHeaderRow(mesesDisponiveis, selectedMes, quota)}
    ${renderCategoryPills(categorias || [], selectedCategoryId)}
    ${selectedCategory ? renderSubcategoryPills(selectedCategory, selectedSubcategoryId) : ''}
    ${renderTabs(joinCount, activeCount, concludedCount)}
    ${renderTabContent(filteredJoin, filteredActive, filteredConcluded)}
    <div class="mt-6">
      ${EncryptionInfoCard()}
    </div>
  `
}

function renderTabs(joinCount, activeCount, concludedCount) {
  const tabs = [
    { key: 'join', label: S.partilha.toJoin, count: joinCount, color: 'red' },
    { key: 'active', label: S.partilha.active, count: activeCount, color: 'blue' },
    { key: 'concluded', label: S.partilha.concluded, count: concludedCount, color: 'green' }
  ]
  return `
    <div class="flex gap-1 mb-4 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
      ${tabs.map(t => `
        <button onclick="window.__selectTab('${t.key}')"
          class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all
          ${currentTab === t.key
            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
          }">
          <span>${t.label}</span>
          ${t.count > 0 ? `<span class="text-xs px-1.5 py-0.5 rounded-full ${
            currentTab === t.key
              ? (t.color === 'red' ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400' : t.color === 'blue' ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400' : t.color === 'green' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' : 'bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-300')
              : 'bg-slate-200 dark:bg-slate-600 text-slate-500 dark:text-slate-400'
          }">${t.count}</span>` : ''}
        </button>
      `).join('')}
    </div>
  `
}

function renderTabContent(joinItems, activeItems, concludedItems) {
  if (currentTab === 'join') {
    return renderTopicList(joinItems, 'join')
  } else if (currentTab === 'active') {
    return renderTopicList(activeItems, 'active')
  } else {
    return renderTopicList(concludedItems, 'concluded')
  }
}

function renderTopicList(items, tabType) {
  if (!items || items.length === 0) {
    const emptyMsg = tabType === 'join' ? S.partilha.noTopics : tabType === 'active' ? S.partilha.noTopics : S.partilha.noTopics
    return `
      <div class="text-center py-8 text-slate-400 dark:text-slate-500">
        <svg class="w-10 h-10 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
        </svg>
        <p class="text-sm">${emptyMsg}</p>
        ${tabType === 'active' ? `<p class="text-xs mt-1 text-slate-400">${S.partilha.noTopicsDesc}</p>` : ''}
      </div>
    `
  }
  return `<div class="space-y-2">${items.map(item => renderPartilhaCard(item, tabType)).join('')}</div>`
}

function selectTab(tab) {
  currentTab = tab
  renderPartilhaContent()
}

function renderQuotaCard(quota) {
  if (!quota || quota.is_premium) return ''
  const usado = quota.mes_count || 0
  const limite = quota.limite || 5
  const atLimit = usado >= limite
  return `
    <div class="mb-4 p-3 rounded-xl ${atLimit ? 'bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30' : 'bg-blue-50 dark:bg-blue-500/10'}">
      <div class="flex items-center justify-between">
        <div>
          <p class="font-medium text-sm ${atLimit ? 'text-orange-700 dark:text-orange-400' : 'text-blue-700 dark:text-blue-400'}">
            ${S.partilha.usageCount(usado, limite)}
          </p>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            ${atLimit ? S.partilha.limitReached : S.partilha.remaining(limite - usado)}
          </p>
        </div>
        ${atLimit ? `<button onclick="window.location.hash='/premium'" class="btn btn-sm btn-primary">Premium</button>` : ''}
      </div>
    </div>
  `
}

function renderHeaderRow(mesesDisponiveis, selectedMes, quota) {
  const label = selectedMes ? formatMonthLabel(selectedMes.mes, selectedMes.ano) : S.partilha.viewMonth
  const isPremium = quota?.is_premium

  return `
    <div class="partilha-header-row mb-4">
      <div class="relative">
        <button onclick="window.__toggleMonthMenu()" class="partilha-month-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>${label}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div id="month-menu" class="partilha-month-menu hidden">
          <button onclick="window.__selectMonth(null)" class="partilha-month-menu-item ${!selectedMes ? 'active' : ''}">
            ${S.partilha.allMonths}
          </button>
          ${(mesesDisponiveis || []).map(m => `
            <button onclick="window.__selectMonth(${m.mes}, ${m.ano})" class="partilha-month-menu-item ${selectedMes && selectedMes.mes === m.mes && selectedMes.ano === m.ano ? 'active' : ''}">
              ${formatMonthLabel(m.mes, m.ano)}
            </button>
          `).join('')}
        </div>
      </div>
      <button onclick="window.__showReportModal()" class="partilha-report-btn ${isPremium ? '' : 'orange'}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        <span>${S.common.report}</span>
      </button>
    </div>
  `
}

function renderCategoryPills(categorias, selectedCategoryId) {
  if (!categorias || categorias.length === 0) return ''

  const allPill = `
    <button onclick="window.__selectCategory(null)" class="partilha-pill ${!selectedCategoryId ? 'active' : ''}"
      style="${!selectedCategoryId ? 'background: #64748b; color: white;' : 'background: rgba(100,116,139,0.1); color: #64748b;'}">
      ${getCategoryIcon('tray.full.fill', 14)}
      <span>${S.partilha.all}</span>
    </button>
  `

  const catPills = categorias.map(cat => {
    const isActive = selectedCategoryId === cat.id
    const color = cat.cor || '#64748b'
    const style = isActive
      ? `background: ${color}; color: white;`
      : `background: ${hexToRgba(color, 0.1)}; color: ${color};`

    return `
      <button onclick="window.__selectCategory(${cat.id})" class="partilha-pill ${isActive ? 'active' : ''}" style="${style}">
        ${getCategoryIcon(cat.icon, 14)}
        <span>${cat.nome}</span>
      </button>
    `
  }).join('')

  return `<div class="partilha-pills-scroll mb-3">${allPill}${catPills}</div>`
}

function renderSubcategoryPills(category, selectedSubcategoryId) {
  if (!category || !category.subcategorias || category.subcategorias.length === 0) return ''

  const allPill = `
    <button onclick="window.__selectSubcategory(null)" class="partilha-subpill ${!selectedSubcategoryId ? 'active' : ''}">
      ${S.partilha.all}
    </button>
  `

  const subPills = category.subcategorias.map(sub => {
    const isActive = selectedSubcategoryId === sub.id
    return `
      <button onclick="window.__selectSubcategory(${sub.id})" class="partilha-subpill ${isActive ? 'active' : ''}">
        ${sub.nome}
      </button>
    `
  }).join('')

  return `<div class="partilha-pills-scroll mb-3">${allPill}${subPills}</div>`
}

function renderPartilhaCard(item, tabType) {
  const color = item.categoria_cor || '#64748b'
  const user = getUser()
  const isSentByMe = item.enviado_por_mim || (item.enviado_por_id === user?.id)
  const iconName = item.subcategoria_icon || 'text.bubble.fill'
  const commentCount = item.comment_count || 0
  const unreadCount = item.unread_count || 0
  const isJoinTab = tabType === 'join'

  // Right side: comment count + unread badge, or join button
  let rightHtml = ''
  if (isJoinTab) {
    rightHtml = `
      <button onclick="event.stopPropagation();window.__joinTopicFromList(${item.id})" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors">
        ${S.partilha.join}
      </button>
    `
  } else {
    rightHtml = `
      <div class="flex flex-col items-end gap-1">
        ${commentCount > 0 ? `
          <span class="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            ${commentCount}
          </span>
        ` : ''}
        ${unreadCount > 0 ? `
          <span class="text-xs font-semibold px-1.5 py-0.5 rounded-full bg-red-500 text-white">${unreadCount}</span>
        ` : ''}
        ${tabType === 'concluded' ? `
          <span class="text-xs text-green-500 italic font-medium">${S.partilha.concludedLabel}</span>
        ` : ''}
      </div>
    `
  }

  // Attachment indicator
  const attachmentHtml = item.url_ficheiro ? `
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" class="mt-0.5 inline-block"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
  ` : ''

  const activityDate = item.ultima_atividade || item.data_upload || item.criado_em || item.data_criacao

  return `
    <div class="partilha-card" onclick="window.__showTopicDetail(${item.id})">
      <div class="flex items-start gap-3">
        <div class="partilha-cat-icon" style="background: ${hexToRgba(color, 0.15)}; color: ${color};">
          ${getCategoryIcon(iconName, 20)}
        </div>
        <div class="flex-1 min-w-0">
          <p class="${unreadCount > 0 ? 'font-semibold' : 'font-medium'} text-slate-900 dark:text-white truncate text-sm">${item.titulo || 'Sem título'}</p>
          <div class="flex items-center gap-2 mt-0.5 flex-wrap">
            ${item.categoria_nome ? `<span class="partilha-cat-badge" style="background: ${hexToRgba(color, 0.1)}; color: ${color};">${item.categoria_nome}</span>` : ''}
            ${item.subcategoria_nome ? `<span class="text-xs text-slate-500 dark:text-slate-400">${item.subcategoria_nome}</span>` : ''}
            ${attachmentHtml}
          </div>
          <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">
            ${isSentByMe ? S.partilha.you : getFirstName(item.enviado_por_nome || S.common.familiar)} · ${formatDate(activityDate)}
          </p>
        </div>
        <div class="flex-shrink-0">
          ${rightHtml}
        </div>
      </div>
    </div>
  `
}

// ============================================
// Add Modal
// ============================================

function showAddModal() {
  const { quota } = getPartilha()

  // Check quota
  const usado = quota?.mes_count || 0
  const limite = quota?.limite || 5
  if (quota && !quota.is_premium && usado >= limite) {
    showConfirm({
      title: S.partilha.limitReachedTitle,
      message: S.partilha.limitMsg(limite),
      confirmText: S.common.premium,
      confirmVariant: 'primary',
      cancelText: S.common.close,
      onConfirm: () => { window.location.hash = '/premium' }
    })
    return
  }

  // Check partner
  if (!hasPartner()) {
    showConfirm({
      title: S.common.connectPartner,
      message: S.partilha.needPartner,
      confirmText: S.common.goToFamily,
      confirmVariant: 'primary',
      cancelText: S.common.close,
      onConfirm: () => { window.location.hash = '/familia' }
    })
    return
  }

  // Reset form state
  addFormCategoryId = null
  addFormSubcategoryId = null

  const cats = categoriesCache.length > 0 ? categoriesCache : (getPartilha().categorias || [])
  const isPremium = quota?.is_premium

  const modalContent = `
    <div id="add-share-form" class="space-y-4">
      <!-- Encryption disclaimer -->
      <div class="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20">
        <div class="flex items-start gap-2">
          <svg class="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>
          <div>
            <p class="font-semibold text-sm text-blue-800 dark:text-blue-300">${S.partilha.encryptedVerifiable}</p>
            <p class="text-xs text-blue-600 dark:text-blue-400 mt-0.5">${S.partilha.encryptedVerifiableDesc}</p>
          </div>
        </div>
      </div>

      ${!isPremium ? `
        <div class="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
          <svg class="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
          <span class="text-xs text-slate-500">${S.partilha.freeLimit}</span>
        </div>
      ` : ''}

      <!-- Category selection -->
      <div>
        <label class="label mb-2">${S.partilha.categoryLabel}</label>
        <div id="add-cat-list" class="space-y-1">
          ${renderCategoryList(cats)}
        </div>
      </div>

      <!-- Subcategory selection (hidden initially) -->
      <div id="add-subcat-section" class="hidden">
        <label class="label mb-2">${S.partilha.subcategoryLabel}</label>
        <div id="add-subcat-list" class="space-y-1"></div>
      </div>

      <!-- Prompt to select category+subcategory -->
      <div id="add-fields-prompt" class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-center">
        <p class="text-sm text-slate-500 dark:text-slate-400">${S.partilha.selectCategoryHint}</p>
      </div>

      <!-- Title (hidden until cat+subcat selected) -->
      <div id="add-title-section" class="hidden">
        <label class="label" for="share-titulo">${S.partilha.titleLabel}</label>
        <input type="text" id="share-titulo" class="input w-full" placeholder="${S.partilha.titlePlaceholder}" />
      </div>

      <!-- Content section (hidden until cat+subcat selected, changes based on subcategory) -->
      <div id="add-content-section" class="hidden">
        <label class="label" id="add-content-label">${S.partilha.messageLabel}</label>
        <textarea id="share-conteudo" rows="4" class="input w-full" placeholder="${S.partilha.messagePlaceholder}"></textarea>
      </div>

      <!-- URL validation feedback (hidden initially) -->
      <div id="add-url-feedback" class="hidden"></div>

      <!-- Attachment section (hidden initially) -->
      <div id="add-attachment-section" class="hidden">
        ${FileUpload({
          id: 'share-file',
          accept: 'image/*,.pdf',
          maxSize: 5 * 1024 * 1024,
          label: S.partilha.attachmentLabel,
          hint: S.partilha.attachmentHint
        })}
      </div>
    </div>
  `

  const modalHtml = Modal({
    id: 'add-share-modal',
    title: S.partilha.newTopic,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('add-share-modal')" },
      { text: S.partilha.createTopic, variant: 'primary', onclick: 'window.__submitShare()', disabled: true }
    ]
  })

  const existing = document.getElementById('add-share-modal')
  if (existing) existing.remove()

  const wrapper = document.createElement('div')
  wrapper.innerHTML = modalHtml
  document.body.appendChild(wrapper.firstElementChild)

  // Set ID on submit button for later reference
  const submitBtn = document.querySelector('#add-share-modal .btn-primary')
  if (submitBtn) submitBtn.id = 'add-submit-btn'

  showModal('add-share-modal')

  // Add input listeners for validation (title/content hidden initially, listeners added when shown)
  setTimeout(() => {
    const tituloInput = document.getElementById('share-titulo')
    if (tituloInput) tituloInput.addEventListener('input', updateSubmitState)
  }, 150)
}

function renderCategoryList(cats) {
  return cats.map(cat => {
    const color = cat.cor || '#64748b'
    const isSelected = addFormCategoryId === cat.id
    return `
      <button onclick="window.__pickCategory(${cat.id})" class="partilha-cat-list-item ${isSelected ? 'selected' : ''}">
        <div class="partilha-cat-icon" style="background: ${hexToRgba(color, 0.15)}; color: ${color}; width: 36px; height: 36px;">
          ${getCategoryIcon(cat.icon, 18)}
        </div>
        <span class="flex-1 text-sm font-medium text-slate-800 dark:text-slate-200">${cat.nome}</span>
        ${isSelected ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
      </button>
    `
  }).join('')
}

function renderSubcategoryList(subcats) {
  return subcats.map(sub => {
    const isSelected = addFormSubcategoryId === sub.id
    return `
      <button onclick="window.__pickSubcategory(${sub.id})" class="partilha-cat-list-item ${isSelected ? 'selected' : ''}">
        <span class="flex-1 text-sm text-slate-700 dark:text-slate-300">
          ${sub.nome}
          ${sub.permite_anexo ? '<span class="text-xs text-slate-400 ml-1">(anexo)</span>' : ''}
        </span>
        ${isSelected ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
      </button>
    `
  }).join('')
}

function pickCategory(catId) {
  addFormCategoryId = catId
  addFormSubcategoryId = null

  const cats = categoriesCache.length > 0 ? categoriesCache : (getPartilha().categorias || [])
  const cat = cats.find(c => c.id === catId)

  // Re-render category list
  const catList = document.getElementById('add-cat-list')
  if (catList) catList.innerHTML = renderCategoryList(cats)

  // Show/update subcategory section
  const subSection = document.getElementById('add-subcat-section')
  const subList = document.getElementById('add-subcat-list')
  if (cat && cat.subcategorias && cat.subcategorias.length > 0 && subSection && subList) {
    subSection.classList.remove('hidden')
    subList.innerHTML = renderSubcategoryList(cat.subcategorias)
  } else if (subSection) {
    subSection.classList.add('hidden')
  }

  // Reset content and attachment
  resetContentSection()
  updateSubmitState()
}

function pickSubcategory(subId) {
  addFormSubcategoryId = subId

  // Find subcategory
  const cats = categoriesCache.length > 0 ? categoriesCache : (getPartilha().categorias || [])
  const cat = cats.find(c => c.id === addFormCategoryId)
  const sub = cat?.subcategorias?.find(s => s.id === subId)

  // Re-render subcategory list
  const subList = document.getElementById('add-subcat-list')
  if (subList && cat) subList.innerHTML = renderSubcategoryList(cat.subcategorias)

  // Show title and content sections (hide prompt)
  const promptDiv = document.getElementById('add-fields-prompt')
  const titleSection = document.getElementById('add-title-section')
  if (promptDiv) promptDiv.classList.add('hidden')
  if (titleSection) titleSection.classList.remove('hidden')

  // Update content section based on subcategory
  const contentSection = document.getElementById('add-content-section')
  if (contentSection) contentSection.classList.remove('hidden')
  const contentLabel = document.getElementById('add-content-label')
  const feedbackDiv = document.getElementById('add-url-feedback')
  const attachmentSection = document.getElementById('add-attachment-section')

  const isLinks = sub && sub.nome.toLowerCase() === 'links'
  if (isLinks && contentSection) {
    contentLabel.textContent = S.partilha.linkLabel
    contentSection.innerHTML = `
      <label class="label" id="add-content-label">${S.partilha.linkLabel}</label>
      <input type="url" id="share-conteudo" class="input w-full" placeholder="${S.partilha.linkPlaceholder}" />
    `
    const input = document.getElementById('share-conteudo')
    if (input) input.addEventListener('input', onContentInput)
    if (feedbackDiv) feedbackDiv.classList.remove('hidden')
  } else if (contentSection) {
    contentLabel.textContent = S.partilha.messageLabel
    contentSection.innerHTML = `
      <label class="label" id="add-content-label">${S.partilha.messageLabel}</label>
      <textarea id="share-conteudo" rows="4" class="input w-full" placeholder="${S.partilha.messagePlaceholder}"></textarea>
    `
    const input = document.getElementById('share-conteudo')
    if (input) input.addEventListener('input', onContentInput)
    if (feedbackDiv) feedbackDiv.classList.add('hidden')
  }

  // Show/hide attachment
  if (attachmentSection) {
    if (sub && sub.permite_anexo) {
      attachmentSection.classList.remove('hidden')
    } else {
      attachmentSection.classList.add('hidden')
    }
  }

  updateSubmitState()
}

function resetContentSection() {
  const contentSection = document.getElementById('add-content-section')
  const feedbackDiv = document.getElementById('add-url-feedback')
  const attachmentSection = document.getElementById('add-attachment-section')
  const titleSection = document.getElementById('add-title-section')
  const promptDiv = document.getElementById('add-fields-prompt')

  // Hide title/content, show prompt (subcategory not yet selected)
  if (titleSection) titleSection.classList.add('hidden')
  if (promptDiv) promptDiv.classList.remove('hidden')

  if (contentSection) {
    contentSection.classList.add('hidden')
    contentSection.innerHTML = `
      <label class="label" id="add-content-label">${S.partilha.messageLabel}</label>
      <textarea id="share-conteudo" rows="4" class="input w-full" placeholder="${S.partilha.messagePlaceholder}"></textarea>
    `
    const input = document.getElementById('share-conteudo')
    if (input) input.addEventListener('input', onContentInput)
  }
  if (feedbackDiv) feedbackDiv.classList.add('hidden')
  if (attachmentSection) attachmentSection.classList.add('hidden')
}

function onContentInput() {
  // URL validation feedback for links subcategory
  const cats = categoriesCache.length > 0 ? categoriesCache : (getPartilha().categorias || [])
  const cat = cats.find(c => c.id === addFormCategoryId)
  const sub = cat?.subcategorias?.find(s => s.id === addFormSubcategoryId)
  const isLinks = sub && sub.nome.toLowerCase() === 'links'

  const feedbackDiv = document.getElementById('add-url-feedback')
  const conteudo = document.getElementById('share-conteudo')?.value || ''

  if (isLinks && feedbackDiv && conteudo.trim()) {
    if (isValidURL(conteudo)) {
      feedbackDiv.innerHTML = `<div class="flex items-center gap-1 text-green-600 text-xs"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> ${S.partilha.validUrl}</div>`
      feedbackDiv.classList.remove('hidden')
    } else {
      feedbackDiv.innerHTML = `<div class="flex items-center gap-1 text-red-500 text-xs"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> ${S.partilha.invalidUrl}</div>`
      feedbackDiv.classList.remove('hidden')
    }
  } else if (feedbackDiv) {
    feedbackDiv.classList.add('hidden')
  }

  updateSubmitState()
}

function updateSubmitState() {
  const btn = document.getElementById('add-submit-btn')
  if (!btn) return

  const titulo = document.getElementById('share-titulo')?.value?.trim() || ''
  const conteudo = document.getElementById('share-conteudo')?.value?.trim() || ''
  const file = getSelectedFile('share-file')

  // Check if links subcategory
  const cats = categoriesCache.length > 0 ? categoriesCache : (getPartilha().categorias || [])
  const cat = cats.find(c => c.id === addFormCategoryId)
  const sub = cat?.subcategorias?.find(s => s.id === addFormSubcategoryId)
  const isLinks = sub && sub.nome.toLowerCase() === 'links'

  const hasTitle = titulo.length > 0
  const hasCat = !!addFormCategoryId
  const hasSub = !!addFormSubcategoryId
  const hasContent = isLinks ? isValidURL(conteudo) : (conteudo.length > 0 || !!file)

  const canSubmit = hasTitle && hasCat && hasSub && hasContent
  btn.disabled = !canSubmit
}

async function submitShare() {
  const titulo = document.getElementById('share-titulo')?.value?.trim() || ''
  const conteudo = document.getElementById('share-conteudo')?.value?.trim() || ''
  const file = getSelectedFile('share-file')

  if (!titulo || !addFormCategoryId || !addFormSubcategoryId) return

  // Validate file type (only images and PDFs allowed)
  if (file) {
    const isImage = file.type?.startsWith('image/')
    const isPdf = file.type === 'application/pdf' || file.name?.toLowerCase().endsWith('.pdf')
    if (!isImage && !isPdf) {
      alert(S.partilha.onlyImageOrPdf)
      return
    }
  }

  const btn = document.getElementById('add-submit-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  // Determine tipo_conteudo
  const cats = categoriesCache.length > 0 ? categoriesCache : (getPartilha().categorias || [])
  const cat = cats.find(c => c.id === addFormCategoryId)
  const sub = cat?.subcategorias?.find(s => s.id === addFormSubcategoryId)
  const isLinks = sub && sub.nome.toLowerCase() === 'links'

  const payload = {
    titulo,
    categoria_id: addFormCategoryId,
    subcategoria_id: addFormSubcategoryId,
    conteudo_texto: isLinks ? normalizeURL(conteudo) : conteudo,
    tipo_conteudo: file ? (file.type?.startsWith('image') ? 'imagem' : 'ficheiro') : 'texto'
  }

  if (file) payload.ficheiro = file

  try {
    const response = await addPartilha(payload)
    if (response.success || response.status === 'success') {
      hideModal('add-share-modal')
      await loadPartilhaData()
    } else {
      const msg = response.error || response.message || S.partilha.errorTopic
      if (msg.toLowerCase().includes('limite')) {
        showConfirm({
          title: S.partilha.limitReachedTitle,
          message: msg,
          confirmText: S.common.premium,
          confirmVariant: 'primary',
          cancelText: S.common.close,
          onConfirm: () => { window.location.hash = '/premium' }
        })
        hideModal('add-share-modal')
      } else {
        alert(msg)
        if (btn) { btn.disabled = false; btn.innerHTML = S.partilha.createTopic }
      }
    }
  } catch (e) {
    console.error('Error submitting share:', e)
    alert(S.partilha.errorTopic)
    if (btn) { btn.disabled = false; btn.innerHTML = S.partilha.createTopic }
  }
}

// ============================================
// Topic Detail View
// ============================================

function showTopicDetail(topicId) {
  isInTopicDetail = true

  // Hide list-specific elements
  const mobileAction = document.querySelector('.mobile-bottom-action')
  const desktopBar = document.querySelector('.desktop-action-bar')
  if (mobileAction) mobileAction.style.display = 'none'
  if (desktopBar) desktopBar.style.display = 'none'

  // Update header
  const headerTitle = document.querySelector('.mobile-header-title')
  const backBtn = document.querySelector('.mobile-header-back')
  if (headerTitle) headerTitle.textContent = S.partilha.topicDetail
  if (backBtn) backBtn.onclick = (e) => { e.preventDefault(); closeTopicDetail() }

  // Show loading in content area
  const container = document.getElementById('partilha-content')
  if (container) {
    container.innerHTML = `
      <div class="space-y-4">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'list', lines: 6 })}
      </div>
    `
  }

  loadTopicDetail(topicId)
}

async function loadTopicDetail(topicId) {
  try {
    const result = await getComments(topicId)
    if (!result || result.error) {
      const container = document.getElementById('partilha-content')
      if (container) container.innerHTML = `<div class="text-center py-8 text-red-500">${S.common.errorLoad}</div>`
      return
    }

    currentTopicData = result.topic || {}
    currentTopicComments = result.comments || []
    currentTopicLimits = result.limits || {}

    renderTopicDetail()
    startPolling(topicId)
    // Scroll comments to bottom after render
    const thread = document.getElementById('comments-thread')
    if (thread) thread.scrollTop = thread.scrollHeight
  } catch (e) {
    console.error('Error loading topic detail:', e)
    const container = document.getElementById('partilha-content')
    if (container) container.innerHTML = `<div class="text-center py-8 text-red-500">${S.common.errorLoad}</div>`
  }
}

function renderTopicDetail() {
  const container = document.getElementById('partilha-content')
  if (!container) return

  const topic = currentTopicData
  const comments = currentTopicComments
  const limits = currentTopicLimits
  const user = getUser()
  const isSentByMe = topic.enviado_por_id && String(topic.enviado_por_id) === String(user?.id)
  const color = topic.categoria_cor || '#64748b'

  // Determine if user can comment (creator or joined)
  const isJoined = topic.joined || topic.meu_confirmado_em || isSentByMe
  const hasNoJoinedRecipients = !topic.joined && !topic.meu_confirmado_em && isSentByMe

  // Verification
  const truncatedHash = topic.hash_conteudo ? topic.hash_conteudo.substring(0, 32) + '...' : ''

  // Limits display for free users
  let limitsHtml = ''
  if (limits && limits.comments_max && limits.comments_max < 999) {
    limitsHtml = `
      <div class="flex items-center justify-between px-3 py-2 text-xs text-slate-400 dark:text-slate-500">
        <div class="flex items-center gap-3">
          <span>${S.partilha.commentsCount(limits.comments_used || 0, limits.comments_max)}</span>
          <span>${S.partilha.filesCount(limits.files_used || 0, limits.files_max)}</span>
        </div>
        <a href="#/premium" class="flex items-center gap-1 text-orange-500 hover:text-orange-600 font-semibold whitespace-nowrap">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
          Subscrever Premium
        </a>
      </div>
    `
  }

  container.innerHTML = `
    <!-- Back to list -->
    <button onclick="window.__closeTopicDetail()" class="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 font-medium mb-4">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
      ${S.partilha.backToTopics}
    </button>

    <!-- Topic Info Card -->
    <div class="p-4 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 mb-4">
      <div class="flex items-center gap-2 flex-wrap mb-2">
        ${topic.categoria_nome ? `<span class="partilha-cat-badge" style="background: ${hexToRgba(color, 0.1)}; color: ${color};">${topic.categoria_nome}</span>` : ''}
        ${topic.subcategoria_nome ? `<span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">${topic.subcategoria_nome}</span>` : ''}
      </div>
      <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-1">${topic.titulo || 'Sem título'}</h3>
      <p class="text-xs text-slate-400 dark:text-slate-500">
        ${isSentByMe ? S.partilha.you : getFirstName(topic.enviado_por_nome || S.common.familiar)} · ${formatDate(topic.data_upload || topic.criado_em)}
      </p>

      ${!topic.concluded ? `
        <div class="mt-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-500/10">
          <div class="flex items-center gap-2 mb-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#3B82F6"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
            <span class="text-xs font-semibold text-blue-800 dark:text-blue-300">${S.partilha.verifyInfoTitle}</span>
          </div>
          <p class="text-xs text-blue-700/70 dark:text-blue-400/70">${S.partilha.verifyInfoDesc}</p>
          <p class="text-xs text-blue-600/50 dark:text-blue-400/50 mt-1 font-medium">${S.partilha.verifyInfoNote}</p>
        </div>
      ` : ''}

      ${topic.concluded ? `
        <!-- Concluded status -->
        <div class="mt-3 p-4 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-100 dark:border-green-500/20">
          <div class="flex items-center gap-2 mb-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#22C55E"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
            <span class="text-sm font-bold text-green-800 dark:text-green-300">${S.partilha.topicConcluded}</span>
          </div>
          <p class="text-xs text-green-700/70 dark:text-green-400/70 mb-3">${S.partilha.topicConcludedDesc} ${topic.concluido_em ? S.partilha.concludedAt(formatDate(topic.concluido_em)) : ''}</p>

          ${topic.codigo_verificacao ? `
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs text-green-700 dark:text-green-400 font-medium">${S.partilha.verificationCode}</span>
              <code class="font-mono text-xs text-green-600 dark:text-green-400">${topic.codigo_verificacao}</code>
              <button onclick="navigator.clipboard.writeText('${topic.codigo_verificacao}');this.textContent='\u2713';setTimeout(()=>this.textContent='${S.common.copy}',1500)" class="text-xs text-green-500">${S.common.copy}</button>
            </div>
          ` : ''}
          ${topic.hash_conteudo ? `<p class="text-xs text-green-600/50 font-mono">${S.partilha.sha256} ${topic.hash_conteudo.substring(0, 32)}...</p>` : ''}
          <p class="text-xs text-green-600/40 dark:text-green-500/40 mt-1">${S.partilha.verifyAt}</p>

          <div class="flex items-center gap-2 mt-3 pt-3 border-t border-green-100 dark:border-green-500/20">
            <button onclick="window.__printTopic()" class="btn btn-sm flex items-center gap-1.5 bg-green-600 text-white hover:bg-green-700">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              ${S.partilha.printTopic}
            </button>
            <button onclick="window.__saveTopicPdf(${topic.id})" class="btn btn-sm flex items-center gap-1.5 ${topic.pdf_verificado ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400' : 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400'}">
              ${topic.pdf_verificado ? `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
                PDF Guardado
              ` : `
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                ${S.partilha.savePdf}
                <span class="text-[10px] bg-orange-200 dark:bg-orange-500/30 rounded px-1 py-0.5 font-bold">PREMIUM</span>
              `}
            </button>
          </div>
        </div>
      ` : ''}

      ${!topic.concluded ? `
        <!-- Active topic actions -->
        <div class="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
          <button onclick="window.__concludeTopicAction(${topic.id})" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
            ${S.partilha.conclude}
          </button>
        </div>
      ` : ''}
    </div>

    ${!isJoined ? `
      <!-- Join Prompt -->
      <div class="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-center mb-4">
        <p class="text-sm text-blue-700 dark:text-blue-300 mb-3">${S.partilha.joinToComment}</p>
        <button id="join-topic-btn" onclick="window.__joinTopicAction(${topic.id})" class="btn btn-primary">
          ${S.partilha.joinButton}
        </button>
      </div>
    ` : ''}

    <!-- Comments Thread -->
    <div id="comments-thread" class="flex flex-col gap-3 mb-4" style="min-height: 100px;">
      ${renderCommentBubbles(comments)}
    </div>

    ${isJoined && !topic.concluded ? `
      <!-- Comment Input -->
      <div class="sticky bottom-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700 p-3 rounded-xl shadow-sm">
        <div class="flex items-end gap-2">
          <input type="file" id="comment-file-input" class="hidden" accept="image/*,.pdf" onchange="window.__onCommentFileChange()" />
          <button onclick="document.getElementById('comment-file-input').click()" class="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-slate-200 flex-shrink-0" title="${S.partilha.attachFile}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/></svg>
          </button>
          <textarea id="comment-text" rows="1" class="input flex-1" placeholder="${S.partilha.writeComment}" oninput="window.__updateCommentSubmit()"></textarea>
          <button id="comment-submit-btn" onclick="window.__submitComment()" class="p-2 rounded-lg bg-blue-500 text-white disabled:opacity-40 flex-shrink-0" disabled>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </div>
        <div id="comment-file-preview" class="hidden mt-2 flex items-center gap-2 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs text-slate-600">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/></svg>
          <span id="comment-file-name" class="flex-1 truncate"></span>
          <button onclick="window.__clearCommentFile()" class="text-red-500">&#x2715;</button>
        </div>
        ${limitsHtml}
      </div>
    ` : ''}
  `

  // Auto-scroll to bottom of comments
  const thread = document.getElementById('comments-thread')
  if (thread) thread.scrollTop = thread.scrollHeight
}

function renderCommentBubbles(comments) {
  if (!comments || comments.length === 0) {
    // For old items with no comments, show topic content directly
    const topic = currentTopicData
    if (topic && topic.conteudo_texto) {
      const user = getUser()
      const isMine = String(topic.enviado_por_id) === String(user?.id)
      return renderSingleBubble(topic.conteudo_texto, topic.url_ficheiro, topic.data_upload || topic.criado_em, isMine, isMine ? S.partilha.you : getFirstName(topic.enviado_por_nome || ''))
    }
    return `<div class="text-center py-6 text-slate-400 text-sm">${S.partilha.noTopicsDesc}</div>`
  }

  const user = getUser()
  return comments.map(c => {
    // System messages (e.g. "[SYSTEM] joined", "[SYSTEM] concluded") render as centered info
    if (c.conteudo && c.conteudo.startsWith('[SYSTEM]')) {
      const authorName = String(c.autor_id) === String(user?.id) ? S.partilha.you : getFirstName(c.autor_nome || S.common.familiar)
      const dateStr = c.criado_em ? new Date(c.criado_em).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' }) : ''

      let systemText = ''
      if (c.conteudo.includes('concluded')) {
        systemText = `${authorName} concluiu o t\u00f3pico`
      } else {
        systemText = `${authorName} aderiu ao t\u00f3pico`
      }

      return `<div class="text-center py-2">
        <span class="inline-block text-xs text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700/50 rounded-full px-3 py-1">${systemText}${dateStr ? ` \u00b7 ${dateStr}` : ''}</span>
      </div>`
    }
    const isMine = String(c.autor_id) === String(user?.id)
    const name = isMine ? S.partilha.you : getFirstName(c.autor_nome || '')
    return renderSingleBubble(c.conteudo, c.url_ficheiro, c.criado_em, isMine, name)
  }).join('')
}

function renderSingleBubble(text, fileUrl, date, isMine, authorName) {
  const bubbleAlign = isMine ? 'ml-auto' : 'mr-auto'
  const bubbleBg = isMine ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
  const bubbleRadius = isMine ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-bl-sm'
  const timeColor = isMine ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'
  const nameColor = isMine ? '' : 'text-slate-500 dark:text-slate-400'
  const initial = authorName ? authorName.charAt(0).toUpperCase() : '?'

  let fileHtml = ''
  if (fileUrl) {
    const isImage = fileUrl.match(/\.(jpg|jpeg|png|gif|webp|heic)/i)
    fileHtml = `
      <button onclick="window.__viewFile('partilha', '${fileUrl}')" class="flex items-center gap-2 mt-1 px-2 py-1 rounded-lg ${isMine ? 'bg-blue-400/30 hover:bg-blue-400/50' : 'bg-slate-200 dark:bg-slate-600 hover:bg-slate-300'} text-xs transition-colors">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/></svg>
        ${isImage ? S.partilha.viewAttachment : S.partilha.viewPdf}
      </button>
    `
  }

  const timeStr = date ? new Date(date).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : ''
  const dateStr = date ? formatDate(date) : ''

  return `
    <div class="flex ${isMine ? 'justify-end' : 'justify-start'} gap-2">
      ${!isMine ? `<div class="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 flex-shrink-0 mt-auto">${initial}</div>` : ''}
      <div class="max-w-[80%] ${bubbleAlign}">
        ${!isMine ? `<p class="text-xs ${nameColor} mb-0.5 ml-1">${authorName}</p>` : ''}
        <div class="${bubbleBg} ${bubbleRadius} px-3.5 py-2.5">
          ${text ? `<p class="text-sm whitespace-pre-wrap break-words">${linkifyText(text)}</p>` : ''}
          ${fileHtml}
          <p class="text-xs ${timeColor} mt-1 text-right">${dateStr} ${timeStr}</p>
        </div>
      </div>
    </div>
  `
}

function closeTopicDetail() {
  isInTopicDetail = false
  stopPolling()
  currentTopicData = null
  currentTopicComments = []
  currentTopicLimits = null

  // Restore header
  const headerTitle = document.querySelector('.mobile-header-title')
  const backBtn = document.querySelector('.mobile-header-back')
  if (headerTitle) headerTitle.textContent = S.nav.sharing
  if (backBtn) backBtn.onclick = () => { window.location.hash = '/' }

  // Show action bars
  const mobileAction = document.querySelector('.mobile-bottom-action')
  const desktopBar = document.querySelector('.desktop-action-bar')
  if (mobileAction) mobileAction.style.display = ''
  if (desktopBar) desktopBar.style.display = ''

  // Re-render list
  renderPartilhaContent()
}

// ============================================
// Polling
// ============================================

function startPolling(topicId) {
  stopPolling()
  pollInterval = setInterval(() => pollComments(topicId), POLL_INTERVAL_MS)
}

function stopPolling() {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
}

async function pollComments(topicId, force = false) {
  try {
    const result = await getComments(topicId)
    if (result && result.comments) {
      const newCount = result.comments.length
      const oldCount = currentTopicComments.length
      if (force || newCount !== oldCount) {
        currentTopicComments = result.comments
        if (result.limits) currentTopicLimits = result.limits
        if (result.topic) currentTopicData = result.topic
        const thread = document.getElementById('comments-thread')
        if (thread) {
          thread.innerHTML = renderCommentBubbles(result.comments)
          thread.scrollTop = thread.scrollHeight
        }
      }
    }
  } catch (e) {
    // Silent - don't disrupt the UI on polling errors
  }
}

// ============================================
// Comment Submission
// ============================================

function onCommentFileChange() {
  const input = document.getElementById('comment-file-input')
  const preview = document.getElementById('comment-file-preview')
  const nameEl = document.getElementById('comment-file-name')
  if (input?.files?.length > 0) {
    const file = input.files[0]
    if (nameEl) nameEl.textContent = file.name
    if (preview) preview.classList.remove('hidden')
  }
  updateCommentSubmitState()
}

function clearCommentFile() {
  const input = document.getElementById('comment-file-input')
  const preview = document.getElementById('comment-file-preview')
  if (input) input.value = ''
  if (preview) preview.classList.add('hidden')
  updateCommentSubmitState()
}

function updateCommentSubmitState() {
  const btn = document.getElementById('comment-submit-btn')
  if (!btn) return
  const text = document.getElementById('comment-text')?.value?.trim() || ''
  const file = document.getElementById('comment-file-input')?.files?.[0]
  btn.disabled = !text && !file
}

async function submitCommentAction() {
  const textEl = document.getElementById('comment-text')
  const fileInput = document.getElementById('comment-file-input')
  const btn = document.getElementById('comment-submit-btn')

  const text = textEl?.value?.trim() || ''
  const file = fileInput?.files?.[0] || null

  if (!text && !file) return
  if (!currentTopicData) return

  // Check limits
  if (currentTopicLimits) {
    if (text && currentTopicLimits.comments_used >= currentTopicLimits.comments_max) {
      showConfirm({
        title: S.partilha.limitReachedTitle,
        message: S.partilha.limitCommentsMsg,
        confirmText: S.common.premium,
        confirmVariant: 'primary',
        cancelText: S.common.close,
        onConfirm: () => { window.location.hash = '/premium' }
      })
      return
    }
    if (file && currentTopicLimits.files_used >= currentTopicLimits.files_max) {
      showConfirm({
        title: S.partilha.limitReachedTitle,
        message: S.partilha.limitFilesMsg,
        confirmText: S.common.premium,
        confirmVariant: 'primary',
        cancelText: S.common.close,
        onConfirm: () => { window.location.hash = '/premium' }
      })
      return
    }
  }

  if (btn) btn.disabled = true

  try {
    const topicId = currentTopicData.id
    const result = await addComment(topicId, text || null, file || null)
    if (result.success || result.status === 'success') {
      // Clear input
      if (textEl) textEl.value = ''
      clearCommentFile()
      // Full reload of topic detail to ensure all comments render correctly
      await loadTopicDetail(topicId)
    } else {
      alert(result.error || result.message || S.partilha.errorComment)
    }
  } catch (e) {
    console.error('Error submitting comment:', e)
    alert(S.partilha.errorComment)
  }

  if (btn) btn.disabled = false
  updateCommentSubmitState()
}

// ============================================
// Report Modal
// ============================================

let reportMes = new Date().getMonth() + 1
let reportAno = new Date().getFullYear()

function showReportModal() {
  reportMes = new Date().getMonth() + 1
  reportAno = new Date().getFullYear()

  const modalContent = `
    <div id="report-content">
      <div id="report-inner">
        <div class="flex items-center justify-center py-8">
          <span class="spinner"></span>
        </div>
      </div>
    </div>
  `

  const modalHtml = Modal({
    id: 'report-modal',
    title: S.common.report,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('report-modal')" }
    ]
  })

  const existing = document.getElementById('report-modal')
  if (existing) existing.remove()

  const wrapper = document.createElement('div')
  wrapper.innerHTML = modalHtml
  document.body.appendChild(wrapper.firstElementChild)

  showModal('report-modal')
  loadReport()
}

async function loadReport() {
  const inner = document.getElementById('report-inner')
  if (!inner) return

  const { quota } = getPartilha()
  const isPremium = quota?.is_premium
  const now = new Date()
  const isCurrentMonth = reportMes === (now.getMonth() + 1) && reportAno === now.getFullYear()
  const canAccess = isCurrentMonth || isPremium

  // Month navigation
  const monthNav = `
    <div class="flex items-center justify-between mb-4">
      <button onclick="window.__reportPrevMonth()" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="font-bold text-lg text-slate-900 dark:text-white">${formatMonthLabel(reportMes, reportAno)}</span>
      <button onclick="window.__reportNextMonth()" class="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 ${isCurrentMonth ? 'opacity-30 pointer-events-none' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  `

  if (!canAccess) {
    inner.innerHTML = `
      ${monthNav}
      <div class="text-center py-8">
        <div class="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="#F97316"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
        </div>
        <h3 class="font-bold text-lg text-slate-900 dark:text-white mb-2">${S.partilha.premiumFeature}</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-4 max-w-xs mx-auto">${S.partilha.premiumReportDesc}</p>
        <button onclick="window.location.hash='/premium';window.hideModal('report-modal')" class="btn btn-primary" style="background: #F97316;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" class="mr-1"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
          ${S.partilha.subscribePremium}
        </button>
      </div>
    `
    return
  }

  inner.innerHTML = `
    ${monthNav}
    <div class="flex items-center justify-center py-8"><span class="spinner"></span></div>
  `

  try {
    const result = await getPartilhaReport(reportMes, reportAno)
    const report = result.success ? result : (result.status === 'success' ? result : null)

    if (!report || ((report.total_topicos || report.total_partilhas || 0) === 0 && (!report.por_membro || report.por_membro.length === 0))) {
      inner.innerHTML = `
        ${monthNav}
        <div class="text-center py-8 text-slate-400">
          <svg class="w-10 h-10 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          <p class="text-sm">${S.partilha.noDataForMonth}</p>
        </div>
      `
      return
    }

    // Resolve member names: use "Eu" for current user, partner name for other
    const currentUser = getUser()
    const family = getFamily()
    const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'
    if (report.por_membro) {
      for (const m of report.por_membro) {
        if (currentUser && String(m.membro_id) === String(currentUser.id)) {
          m.membro_nome = S.common.me
        } else {
          m.membro_nome = partnerName
        }
      }
    }

    const membersHtml = (report.por_membro || []).map(m => `
      <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 mb-2">
        <div class="flex items-center justify-between mb-2">
          <p class="font-semibold text-sm text-slate-900 dark:text-white">${m.membro_nome || S.partilha.member}</p>
        </div>
        <div class="space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          <p>${S.partilha.topicsCreated}: ${m.topicos_criados || m.total_enviados || 0}</p>
          <p>${S.partilha.commentsSent}: ${m.comentarios_enviados || 0}</p>
          <p>${S.partilha.filesShared}: ${m.ficheiros_partilhados || 0}</p>
        </div>
      </div>
    `).join('')

    const totalTopics = report.total_topicos || report.total_partilhas || 0
    const totalComments = report.total_comentarios || 0

    inner.innerHTML = `
      ${monthNav}
      <div class="grid grid-cols-2 gap-3 mb-4">
        <div class="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#3B82F6" class="mx-auto mb-1"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 10H6v-2h12v2zm0-3H6V7h12v2z"/></svg>
          <p class="text-xl font-bold text-slate-900 dark:text-white">${totalTopics}</p>
          <p class="text-xs text-slate-500">${S.partilha.total} ${S.partilha.topicsCreated.toLowerCase()}</p>
        </div>
        <div class="p-3 rounded-xl bg-green-50 dark:bg-green-500/10 text-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#22c55e"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          <p class="text-xl font-bold text-slate-900 dark:text-white">${totalComments}</p>
          <p class="text-xs text-slate-500">${S.partilha.total} ${S.partilha.commentsSent.toLowerCase()}</p>
        </div>
      </div>
      ${membersHtml}
      <button id="report-email-btn" onclick="window.__sendReportEmail()" class="w-full btn btn-primary flex items-center justify-center gap-2 mt-4">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        ${S.partilha.sendByEmail(S.common.send)}
      </button>
    `
  } catch (e) {
    console.error('Error loading report:', e)
    inner.innerHTML = `
      ${monthNav}
      <div class="text-center py-8 text-red-500">
        <p class="text-sm">${S.common.errorLoad}</p>
      </div>
    `
  }
}

function reportPrevMonth() {
  reportMes--
  if (reportMes < 1) { reportMes = 12; reportAno-- }
  loadReport()
}

function reportNextMonth() {
  const now = new Date()
  const isCurrentMonth = reportMes === (now.getMonth() + 1) && reportAno === now.getFullYear()
  if (isCurrentMonth) return
  reportMes++
  if (reportMes > 12) { reportMes = 1; reportAno++ }
  loadReport()
}

async function sendReportEmail() {
  const btn = document.getElementById('report-email-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    const result = await sendPartilhaReportEmail(reportMes, reportAno)
    if (result.success || result.status === 'success') {
      if (btn) btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> ${S.partilha.emailSent}`
    } else {
      alert(result.error || result.message || S.common.errorGeneric)
      if (btn) { btn.disabled = false; btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> ${S.partilha.sendByEmail(S.common.send)}` }
    }
  } catch (e) {
    alert(S.common.errorGeneric)
    if (btn) { btn.disabled = false; btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> ${S.partilha.sendByEmail(S.common.send)}` }
  }
}

// ============================================
// Topic Actions
// ============================================

async function joinTopicAction(topicId) {
  const btn = document.getElementById('join-topic-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    const response = await joinTopic(topicId)
    if (response.success || response.status === 'success') {
      // Reload topic detail to show comments and input
      await loadTopicDetail(topicId)
    } else {
      alert(response.error || response.message || S.partilha.errorJoin)
      if (btn) { btn.disabled = false; btn.innerHTML = S.partilha.joinButton }
    }
  } catch (e) {
    alert(S.partilha.errorJoin)
    if (btn) { btn.disabled = false; btn.innerHTML = S.partilha.joinButton }
  }
}

async function joinTopicFromList(topicId) {
  try {
    const response = await joinTopic(topicId)
    if (response.success || response.status === 'success') {
      // Switch to active tab and reload
      currentTab = 'active'
      await loadPartilhaData()
    } else {
      alert(response.error || response.message || S.partilha.errorJoin)
    }
  } catch (e) {
    alert(S.partilha.errorJoin)
  }
}

function generateTopicHtml() {
  const topic = currentTopicData
  const comments = currentTopicComments
  if (!topic) return ''

  const user = getUser()
  const title = topic.titulo || 'Sem t\u00edtulo'
  const category = topic.categoria_nome || ''
  const subcategory = topic.subcategoria_nome || ''
  const createdBy = String(topic.enviado_por_id) === String(user?.id) ? (user?.nome_completo || topic.enviado_por_nome || S.common.familiar) : (topic.enviado_por_nome || S.common.familiar)
  const createdAt = formatDate(topic.data_upload || topic.criado_em)
  const verificationCode = topic.codigo_verificacao || ''
  const hash = topic.hash_conteudo || ''
  const concludedAt = topic.concluido_em ? formatDate(topic.concluido_em) : ''

  let commentsHtml = ''
  if (comments && comments.length > 0) {
    commentsHtml = comments.map(c => {
      if (c.conteudo && c.conteudo.startsWith('[SYSTEM]')) {
        const authorName = String(c.autor_id) === String(user?.id) ? (user?.nome_completo || c.autor_nome || S.common.familiar) : (c.autor_nome || S.common.familiar)
        const dateStr = c.criado_em ? formatDate(c.criado_em) : ''
        const action = c.conteudo.includes('concluded') ? 'concluiu o t\u00f3pico' : 'aderiu ao t\u00f3pico'
        return `<tr><td colspan="3" style="text-align:center;padding:8px;color:#94a3b8;font-style:italic;font-size:13px;">${authorName} ${action} \u2014 ${dateStr}</td></tr>`
      }
      const authorName = String(c.autor_id) === String(user?.id) ? (user?.nome_completo || c.autor_nome || S.common.familiar) : (c.autor_nome || S.common.familiar)
      const dateStr = c.criado_em ? new Date(c.criado_em).toLocaleString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''
      const content = c.conteudo ? c.conteudo.replace(/</g, '&lt;').replace(/>/g, '&gt;') : ''
      const fileNote = c.url_ficheiro ? ' [Ficheiro anexado]' : ''
      return `<tr><td style="padding:8px;border-bottom:1px solid #e2e8f0;white-space:nowrap;vertical-align:top;font-weight:600;">${authorName}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;white-space:pre-wrap;">${content}${fileNote}</td><td style="padding:8px;border-bottom:1px solid #e2e8f0;white-space:nowrap;vertical-align:top;color:#94a3b8;font-size:13px;">${dateStr}</td></tr>`
    }).join('')
  } else if (topic.conteudo_texto) {
    commentsHtml = `<tr><td style="padding:8px;font-weight:600;">${createdBy}</td><td style="padding:8px;white-space:pre-wrap;">${topic.conteudo_texto.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</td><td style="padding:8px;color:#94a3b8;font-size:13px;">${createdAt}</td></tr>`
  }

  return `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8">
<title>${title} \u2014 Elios</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; color: #1e293b; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; margin-right: 6px; }
  .verification { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; }
  .verification .label { font-size: 12px; font-weight: 600; color: #166534; margin-bottom: 4px; }
  .verification code { font-size: 14px; color: #16a34a; }
  .verification .hash { font-size: 11px; color: #94a3b8; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  table th { text-align: left; padding: 8px; border-bottom: 2px solid #e2e8f0; font-size: 13px; color: #64748b; text-transform: uppercase; }
  .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center; }
  .concluded-badge { display: inline-flex; align-items: center; gap: 4px; background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; margin-bottom: 16px; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
  <div style="display:flex;align-items:center;gap:8px;margin-bottom:24px;">
    <svg width="28" height="28" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#3B82F6"/><text x="16" y="22" text-anchor="middle" fill="white" font-size="18" font-weight="bold" font-family="sans-serif">E</text></svg>
    <span style="font-size:18px;font-weight:700;color:#3B82F6;">Elios</span>
  </div>
  ${topic.concluded ? `<div class="concluded-badge">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#166534"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
    T\u00f3pico Conclu\u00eddo${concludedAt ? ` \u00b7 ${concludedAt}` : ''}
  </div>` : ''}
  ${category ? `<span class="badge" style="background:${hexToRgba(topic.categoria_cor || '#64748b', 0.15)};color:${topic.categoria_cor || '#64748b'};">${category}</span>` : ''}
  ${subcategory ? `<span class="badge" style="background:#f1f5f9;color:#64748b;">${subcategory}</span>` : ''}
  <h1>${title}</h1>
  <p class="meta">${S.partilha.from}: ${createdBy} \u00b7 ${createdAt}</p>
  ${verificationCode ? `
  <div class="verification">
    <div class="label">${S.partilha.verifiableDocument}</div>
    <div><code>${verificationCode}</code></div>
    ${hash ? `<div class="hash">SHA-256: ${hash}</div>` : ''}
    <div style="font-size:12px;color:#64748b;margin-top:6px;">${S.partilha.verifyAt}</div>
  </div>
  ` : ''}
  <table>
    <thead><tr><th>Autor</th><th>Mensagem</th><th>Data</th></tr></thead>
    <tbody>${commentsHtml}</tbody>
  </table>
  <div class="footer">
    Documento verificado pela Elios \u00b7 ${new Date().toLocaleString('pt-PT')} \u00b7 elios.pt/verificacao
  </div>
</body>
</html>`
}

function printTopic() {
  const html = generateTopicHtml()
  if (!html) return

  const printWindow = window.open('', '_blank')
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.onload = () => printWindow.print()
}

async function saveTopicPdfAction(topicId) {
  const topic = currentTopicData
  if (!topic || !topic.concluded) return

  // Check if already saved
  if (topic.pdf_verificado) {
    window.__viewFile('partilha', topic.pdf_verificado)
    return
  }

  // Check premium
  const user = getUser()
  const family = getFamily()
  if (!user?.is_premium && !family?.is_premium) {
    showConfirm({
      title: S.partilha.savePdf,
      message: S.partilha.savePdfPremiumRequired,
      confirmText: 'Premium',
      confirmVariant: 'primary',
      onConfirm: () => { window.location.hash = '/premium' }
    })
    return
  }

  // Generate HTML as blob
  const htmlContent = generateTopicHtml()
  if (!htmlContent) return

  // Compute hash
  const encoder = new TextEncoder()
  const data = encoder.encode(htmlContent)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

  // Create file blob
  const blob = new File([htmlContent], `topico_${topicId}.html`, { type: 'text/html' })

  try {
    const response = await saveTopicPdf(topicId, blob, hash)
    if (response.success || response.status === 'success') {
      alert(S.partilha.pdfSaved)
      await loadTopicDetail(topicId)
    } else {
      alert(response.error || response.message || S.partilha.errorSavePdf)
    }
  } catch (e) {
    alert(S.partilha.errorSavePdf)
  }
}

async function concludeTopicAction(topicId) {
  try {
    // Compute hash from all comments
    const allText = currentTopicComments
      .filter(c => c.conteudo)
      .map(c => c.conteudo)
      .join('\n')

    // Use Web Crypto API for SHA-256
    const encoder = new TextEncoder()
    const data = encoder.encode(allText)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    const response = await concludeTopic(topicId, hash)
    if (response.success || response.status === 'success') {
      // Reload the topic detail to show concluded state
      await loadTopicDetail(topicId)
    } else if (response.code === 'CONCLUDE_LIMIT_REACHED') {
      showConfirm({
        title: S.partilha.limitReached,
        message: S.partilha.concludeLimit,
        confirmText: 'Premium',
        confirmVariant: 'primary',
        onConfirm: () => { window.location.hash = '/premium' }
      })
    } else {
      alert(response.error || response.message || S.partilha.errorConclude)
    }
  } catch (e) {
    alert(S.partilha.errorConclude)
  }
}

async function deleteTopicAction(topicId) {
  try {
    const response = await deletePartilha(topicId)
    if (response.success || response.status === 'success') {
      closeTopicDetail()
      await loadPartilhaData()
    } else {
      alert(response.error || response.message || S.common.errorDelete)
    }
  } catch (e) {
    alert(S.common.errorDelete)
  }
}

function viewFile(tipo, nome) {
  const url = getFileUrl(tipo, nome)
  window.open(url, '_blank')
}

// ============================================
// Month Menu
// ============================================

function toggleMonthMenu() {
  const menu = document.getElementById('month-menu')
  if (menu) menu.classList.toggle('hidden')
}

function selectMonth(mes, ano) {
  const menu = document.getElementById('month-menu')
  if (menu) menu.classList.add('hidden')

  if (mes === null) {
    setPartilhaMonthFilter(null)
  } else {
    setPartilhaMonthFilter({ mes, ano })
  }
  loadPartilhaData()
}

// Close month menu on outside click
document.addEventListener('click', (e) => {
  const menu = document.getElementById('month-menu')
  if (menu && !menu.classList.contains('hidden')) {
    if (!e.target.closest('.partilha-month-btn') && !e.target.closest('.partilha-month-menu')) {
      menu.classList.add('hidden')
    }
  }
})

// ============================================
// Main Export
// ============================================

export function renderPartilha() {
  // Reset state when entering page
  isInTopicDetail = false
  stopPolling()
  currentTopicData = null
  currentTopicComments = []
  currentTopicLimits = null

  // Attach global handlers
  window.__selectCategory = (catId) => {
    setPartilhaCategoryFilter(catId)
    renderPartilhaContent()
  }
  window.__selectSubcategory = (subId) => {
    setPartilhaSubcategoryFilter(subId)
    renderPartilhaContent()
  }
  window.__selectTab = selectTab
  window.__toggleMonthMenu = toggleMonthMenu
  window.__selectMonth = selectMonth
  window.__showAddModal = showAddModal
  window.__submitShare = submitShare
  window.__showTopicDetail = showTopicDetail
  window.__joinTopicAction = joinTopicAction
  window.__joinTopicFromList = joinTopicFromList
  window.__concludeTopicAction = (id) => {
    showConfirm({
      title: S.partilha.concludeConfirmTitle,
      message: S.partilha.concludeConfirmMsg,
      confirmText: S.partilha.conclude,
      confirmVariant: 'primary',
      onConfirm: () => concludeTopicAction(id)
    })
  }
  window.__deleteTopicAction = (id) => {
    showConfirm({
      title: `${S.partilha.deleteTopic}?`,
      message: S.partilha.confirmDeleteMsg,
      confirmText: S.common.delete,
      confirmVariant: 'danger',
      onConfirm: () => deleteTopicAction(id)
    })
  }
  window.__printTopic = printTopic
  window.__saveTopicPdf = saveTopicPdfAction
  window.__closeTopicDetail = closeTopicDetail
  window.__submitComment = submitCommentAction
  window.__updateCommentSubmit = updateCommentSubmitState
  window.__onCommentFileChange = onCommentFileChange
  window.__clearCommentFile = clearCommentFile
  window.__viewFile = viewFile
  window.__showReportModal = showReportModal
  window.__reportPrevMonth = reportPrevMonth
  window.__reportNextMonth = reportNextMonth
  window.__sendReportEmail = sendReportEmail
  window.__pickCategory = pickCategory
  window.__pickSubcategory = pickSubcategory

  // Load data
  loadPartilhaData()

  return `
    <div class="app-layout bg-mesh">
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'partilha' })}
      </div>

      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.nav.sharing}</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <main class="app-main">
        <div id="partilha-content" class="content-container">
          <div class="space-y-4">
            ${Skeleton({ type: 'card' })}
            ${Skeleton({ type: 'list', lines: 4 })}
          </div>
        </div>
      </main>

      <div class="desktop-action-bar">
        <div class="flex items-center gap-3">
          ${Button({ text: S.common.report, variant: 'secondary', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`, onclick: 'window.__showReportModal()' })}
          ${Button({ text: S.partilha.newTopic, variant: 'primary', icon: IconPlus(), onclick: 'window.__showAddModal()' })}
        </div>
      </div>

      <div class="mobile-bottom-action safe-area-bottom">
        <div class="flex items-center gap-2 w-full">
          <button onclick="window.__showReportModal()" class="btn btn-secondary flex items-center justify-center gap-2 flex-shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </button>
          <button onclick="window.__showAddModal()" class="btn btn-primary flex-1 flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            <span>${S.partilha.newTopic}</span>
          </button>
        </div>
      </div>
    </div>
  `
}
