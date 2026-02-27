/**
 * Finances Page
 * Expenses, Balance, Settlements, Reports
 */
console.log('financas.js loaded - change 18')
import { S } from '../lib/strings.js'

import { getUser, getFinancas, setFinancas, setFinancasLoading, setFinancasMonth, getFamily, setFamily } from '../lib/store.js'
import { getDadosHome } from '../lib/api.js'
import { getDespesas, getBalanco, uploadDespesa, deleteDespesa, addLiquidacao, getLiquidacoes, getFileUrl, getRelatorioFinancas, enviarRelatorioFinancasEmail } from '../lib/api.js'
import { Button, Card, TabNav, EmptyState, Skeleton, Badge, CurrencyInput, DateInput, Select, IconWallet, IconPlus, IconTrash, IconEye, IconCheck, EncryptionInfoCard } from '../components/ui.js'
import { Modal, showModal, hideModal, showConfirm } from '../components/modal.js'
import { FileUpload, getSelectedFile } from '../components/file-upload.js'
import { DesktopNav } from '../components/navigation.js'

const MONTHS = S.calendar.months

// Category labels for display (backend uses: escola, saude, roupa, alimentacao, atividades, outro)
const CATEGORY_LABELS = {
  escola: S.financas.catSchool,
  saude: S.financas.catHealth,
  roupa: S.financas.catClothing,
  alimentacao: S.financas.catFood,
  atividades: S.financas.catActivities,
  outro: S.financas.catOther
}

/**
 * Check if partner is connected
 */
async function checkPartnerConnected() {
  const currentUser = getUser()
  const family = getFamily()

  // If we don't have family data, fetch it
  if (!family.parceiro && !family.loading) {
    try {
      const response = await getDadosHome()
      if (response.success) {
        const membros = response.membros || []
        const parceiro = membros.find(m => m.id !== currentUser?.id) || null
        const criancas = response.criancas || []
        const familia = response.familia || {}
        setFamily({ parceiro, criancas, isPremium: familia.is_premium === 1 || familia.is_premium === true })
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
  const container = document.getElementById('finances-content')
  if (!container) return

  // Hide action areas when no partner
  const mobileAction = document.querySelector('.mobile-bottom-action')
  const desktopBar = document.querySelector('.desktop-action-bar')
  if (mobileAction) mobileAction.style.display = 'none'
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
 * Extract receipt filename from backend URL
 */
function getReceiptFilename(url) {
  if (!url) return null
  try {
    const urlObj = new URL(url)
    return urlObj.searchParams.get('nome')
  } catch {
    return url
  }
}

/**
 * Filter expenses by month/year (client-side since backend returns all)
 */
function filterByMonth(despesas, month, year) {
  return despesas.filter(d => {
    if (!d.data_despesa) return false
    const date = new Date(d.data_despesa)
    return date.getMonth() + 1 === month && date.getFullYear() === year
  })
}

/**
 * Load finances data
 */
async function loadFinancesData() {
  // First check if partner is connected
  const hasPartner = await checkPartnerConnected()
  if (!hasPartner) {
    renderNoPartnerMessage()
    return
  }

  const { selectedMonth, selectedYear } = getFinancas()
  setFinancasLoading(true)

  try {
    const [despesasRes, balancoRes, liquidacoesRes] = await Promise.all([
      getDespesas(selectedMonth, selectedYear),
      getBalanco(),
      getLiquidacoes()
    ])

    // getDespesas returns { success, despesas, meses_disponiveis } - already decrypted by api.js
    const allDespesas = despesasRes.success ? (despesasRes.despesas || []) : []
    const mesesDisponiveis = despesasRes.meses_disponiveis || []
    // Backend returns all expenses - filter client-side by selected month
    const despesas = filterByMonth(allDespesas, selectedMonth, selectedYear)

    // getBalanco returns flat object with balanco, devem_me, devo, mes_atual, etc.
    const balanco = balancoRes.success ? balancoRes : null

    // getLiquidacoes returns { success, liquidacoes } - notas already decrypted by api.js
    const liquidacoes = liquidacoesRes.success ? (liquidacoesRes.liquidacoes || []) : []

    setFinancas({
      despesas,
      balanco,
      liquidacoes,
      mesesDisponiveis
    })
  } catch (e) {
    console.error('Error loading finances:', e)
  }

  setFinancasLoading(false)
  renderFinancesContent()
}

/**
 * Add expense
 */
async function addExpense() {
  const form = document.getElementById('expense-form')
  if (!form) return

  const formData = new FormData(form)
  const file = getSelectedFile('expense-receipt')

  const descricao = formData.get('descricao')
  const valor = parseFloat(formData.get('valor')?.replace(',', '.') || '0')
  const data = formData.get('data')
  const categoria = formData.get('categoria')
  const crianca_id = formData.get('crianca_id')
  const percentagem_divisao = parseInt(formData.get('percentagem_divisao') || '50')

  if (!descricao || !valor || !data) {
    alert(S.financas.fillRequired)
    return
  }

  const saveBtn = document.getElementById('save-expense-btn')
  if (saveBtn) {
    saveBtn.disabled = true
    saveBtn.innerHTML = `<span class="spinner"></span> ${S.common.saving}`
  }

  // Pass plain text - uploadDespesa in api.js handles encryption via encryptFields
  const payload = {
    descricao,
    valor,
    data,
    categoria,
    percentagem_divisao
  }

  if (crianca_id) {
    payload.crianca_id = crianca_id
  }

  if (file) {
    payload.ficheiro = file
  }

  try {
    const response = await uploadDespesa(payload)

    if (response.success) {
      hideModal('expense-modal')
      await loadFinancesData()
    } else {
      // Handle receipt limit error
      if (response.code === 'RECEIPT_LIMIT_REACHED') {
        alert(S.financas.receiptLimit)
      } else {
        alert(response.error || S.financas.errorSaveExpense)
      }
      if (saveBtn) {
        saveBtn.disabled = false
        saveBtn.innerHTML = S.common.save
      }
    }
  } catch (err) {
    console.error('Error adding expense:', err)
    alert(S.financas.errorSaveExpense)
    if (saveBtn) {
      saveBtn.disabled = false
      saveBtn.innerHTML = S.common.save
    }
  }
}

/**
 * Delete expense
 */
async function removeExpense(id) {
  const response = await deleteDespesa(id)

  if (response.success) {
    await loadFinancesData()
    renderFinancesContent()
  } else {
    alert(response.error || S.common.errorDelete)
  }
}

/**
 * Add settlement
 */
async function addSettlement() {
  const form = document.getElementById('settlement-form')
  if (!form) return

  const formData = new FormData(form)
  const valor = parseFloat(formData.get('valor')?.replace(',', '.') || '0')
  const data = formData.get('data')
  const notas = formData.get('notas') || ''

  if (!valor || !data) {
    alert(S.financas.fillAll)
    return
  }

  // Get partner ID and current user ID
  const family = getFamily()
  const user = getUser()
  const partnerId = family?.parceiro?.id
  if (!partnerId) {
    alert(S.financas.partnerNotFound)
    return
  }

  const saveBtn = document.getElementById('save-settlement-btn')
  if (saveBtn) {
    saveBtn.disabled = true
    saveBtn.innerHTML = '<span class="spinner"></span>'
  }

  // Determine direction based on balance:
  // saldo > 0 means partner owes me → partner pays, I receive
  // saldo <= 0 means I owe partner → I pay, partner receives
  const { balanco } = getFinancas()
  const saldo = balanco?.balanco || 0

  let payload
  if (saldo > 0) {
    // Partner pays me (I'm receiving money owed to me)
    payload = { valor, data, pago_por_id: partnerId, recebido_por_id: user?.id, notas }
  } else {
    // I pay partner (I'm paying what I owe)
    payload = { valor, data, pago_por_id: user?.id, recebido_por_id: partnerId, notas }
  }

  // Pass plain text notas - addLiquidacao in api.js handles encryption
  const response = await addLiquidacao(payload)

  if (response.success) {
    hideModal('settlement-modal')
    await loadFinancesData()
    renderFinancesContent()
  } else {
    alert(response.error || S.financas.errorSettlement)
    if (saveBtn) {
      saveBtn.disabled = false
      saveBtn.innerHTML = S.financas.register
    }
  }
}

/**
 * Show expense modal
 */
function showExpenseModal() {
  const today = new Date().toISOString().split('T')[0]
  const { criancas } = getFamily()

  // Build child options
  const childOptions = (criancas || []).map(c => ({
    value: c.id,
    label: c.nome
  }))

  const modalContent = `
    <form id="expense-form" class="space-y-4">
      <div class="space-y-1">
        <label class="label">${S.financas.descriptionLabel}</label>
        <input type="text" name="descricao" class="input w-full" placeholder="${S.financas.descriptionPlaceholder}" required />
      </div>
      ${CurrencyInput({ name: 'valor', label: S.financas.amountLabel, placeholder: '0.00', required: true })}
      ${DateInput({ name: 'data', label: S.financas.dateLabel, value: today, required: true })}
      ${childOptions.length > 0 ? Select({
        name: 'crianca_id',
        label: S.financas.childLabel,
        options: childOptions,
        placeholder: S.common.allChildren
      }) : ''}
      ${Select({
        name: 'categoria',
        label: S.financas.categoryLabel,
        options: [
          { value: 'escola', label: S.financas.catSchool },
          { value: 'saude', label: S.financas.catHealth },
          { value: 'alimentacao', label: S.financas.catFood },
          { value: 'roupa', label: S.financas.catClothing },
          { value: 'atividades', label: S.financas.catActivities },
          { value: 'outro', label: S.financas.catOther }
        ],
        placeholder: S.common.selectOption
      })}
      <div class="space-y-1">
        <label class="label">${S.financas.divisionLabel}</label>
        <div class="flex items-center gap-3">
          <span class="text-sm text-slate-500 w-16 text-right" id="split-my">${S.financas.divisionMe(50)}</span>
          <input type="range" name="percentagem_divisao" min="0" max="100" step="5" value="50"
            class="flex-1 accent-blue-500"
            oninput="document.getElementById('split-my').textContent='${S.common.me}: '+this.value+'%'; document.getElementById('split-partner').textContent='${S.common.familiar}: '+(100-this.value)+'%'" />
          <span class="text-sm text-slate-500 w-24" id="split-partner">${S.financas.divisionPartner(50)}</span>
        </div>
        <p class="text-xs text-slate-400 mt-1">${S.financas.divisionHint}</p>
      </div>
      ${FileUpload({
        id: 'expense-receipt',
        accept: 'image/*,.pdf',
        maxSize: 5 * 1024 * 1024,
        label: S.financas.receiptLabel,
        hint: S.financas.receiptHint
      })}
    </form>
  `

  const modalHtml = Modal({
    id: 'expense-modal',
    title: S.financas.newExpense,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('expense-modal')" },
      { text: S.common.save, variant: 'primary', onclick: 'window.__addExpense()' }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('expense-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  // Set save button ID
  const saveBtn = document.querySelector('#expense-modal .btn-primary')
  if (saveBtn) saveBtn.id = 'save-expense-btn'

  showModal('expense-modal')
}

/**
 * Show settlement modal
 */
function showSettlementModal() {
  const today = new Date().toISOString().split('T')[0]
  const { balanco } = getFinancas()
  const user = getUser()
  const family = getFamily()
  const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'

  // Suggest current balance as settlement value
  const saldo = balanco?.balanco || 0
  const suggestedValue = saldo !== 0 ? Math.abs(saldo).toFixed(2) : ''

  // Determine direction text
  let directionText = S.financas.settleHint
  if (saldo > 0) {
    directionText = S.financas.registerWhenReceived(partnerName, formatCurrency(saldo))
  } else if (saldo < 0) {
    directionText = S.financas.registerPayment(partnerName, formatCurrency(Math.abs(saldo)))
  }

  const modalContent = `
    <form id="settlement-form" class="space-y-4">
      <p class="text-slate-600 dark:text-slate-400">${directionText}</p>
      ${CurrencyInput({ name: 'valor', label: S.financas.amountLabel, value: suggestedValue, required: true })}
      ${DateInput({ name: 'data', label: S.financas.dateLabel, value: today, required: true })}
      <div class="space-y-1">
        <label class="label">${S.financas.settlementNotesLabel}</label>
        <textarea name="notas" class="input w-full" rows="2" placeholder="${S.financas.settlementNotesPlaceholder}"></textarea>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'settlement-modal',
    title: S.financas.newSettlement,
    content: modalContent,
    size: 'sm',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('settlement-modal')" },
      { text: S.financas.register, variant: 'primary', onclick: 'window.__addSettlement()' }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('settlement-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  // Set save button ID
  const saveBtn = document.querySelector('#settlement-modal .btn-primary')
  if (saveBtn) saveBtn.id = 'save-settlement-btn'

  showModal('settlement-modal')
}

/**
 * View receipt
 */
function viewReceipt(filename) {
  // Use direct URL with token/device_id params (works on Safari which blocks async window.open)
  const url = getFileUrl('despesa', filename)
  window.open(url, '_blank')
}

/**
 * Show expense detail modal
 */
function showExpenseDetail(expenseId) {
  const { despesas } = getFinancas()
  const d = despesas?.find(e => e.id === expenseId || String(e.id) === String(expenseId))
  if (!d) return

  const user = getUser()
  const family = getFamily()
  const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'
  const isMyExpense = String(d.pago_por_id) === String(user?.id)
  const payerLabel = isMyExpense ? S.common.me : partnerName
  const payerColor = isMyExpense ? 'blue' : 'orange'
  const receiptFilename = getReceiptFilename(d.url_comprovativo)
  const splitMy = d.percentagem_divisao ?? 50
  const splitPartner = 100 - splitMy

  const detailRows = [
    // Category
    d.categoria ? `
      <div class="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700">
        <div class="w-10 h-10 bg-${getCategoryColor(d.categoria)}-100 dark:bg-${getCategoryColor(d.categoria)}-500/20 rounded-lg flex items-center justify-center text-${getCategoryColor(d.categoria)}-600 dark:text-${getCategoryColor(d.categoria)}-400">
          ${getCategoryIcon(d.categoria)}
        </div>
        <div class="flex-1">
          <p class="text-xs text-slate-400 uppercase">${S.financas.category}</p>
          <p class="font-medium text-slate-900 dark:text-white">${CATEGORY_LABELS[d.categoria] || d.categoria}</p>
        </div>
      </div>
    ` : '',
    // Paid by
    `<div class="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700">
      <div class="w-10 h-10 bg-${payerColor}-100 dark:bg-${payerColor}-500/20 rounded-lg flex items-center justify-center">
        <svg class="w-5 h-5 text-${payerColor}-600 dark:text-${payerColor}-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
      </div>
      <div class="flex-1">
        <p class="text-xs text-slate-400 uppercase">${S.financas.paidBy}</p>
        <p class="font-medium text-slate-900 dark:text-white">${payerLabel}</p>
      </div>
    </div>`,
    // Date
    `<div class="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700">
      <div class="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
        <svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
        </svg>
      </div>
      <div class="flex-1">
        <p class="text-xs text-slate-400 uppercase">${S.financas.date}</p>
        <p class="font-medium text-slate-900 dark:text-white">${formatDateLong(d.data_despesa)}</p>
      </div>
    </div>`,
    // Child (conditional)
    d.crianca_nome ? `
      <div class="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-slate-700">
        <div class="w-10 h-10 bg-purple-100 dark:bg-purple-500/20 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div class="flex-1">
          <p class="text-xs text-slate-400 uppercase">${S.financas.childField}</p>
          <p class="font-medium text-slate-900 dark:text-white">${d.crianca_nome}</p>
        </div>
      </div>
    ` : '',
    // Split ratio
    `<div class="flex items-center gap-3 py-3">
      <div class="w-10 h-10 bg-purple-100 dark:bg-purple-500/20 rounded-lg flex items-center justify-center">
        <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/>
        </svg>
      </div>
      <div class="flex-1">
        <p class="text-xs text-slate-400 uppercase">${S.financas.division}</p>
        <p class="font-medium text-slate-900 dark:text-white">${splitMy}% / ${splitPartner}%</p>
      </div>
    </div>`
  ].filter(Boolean).join('')

  const modalContent = `
    <div class="text-center mb-6">
      ${d.categoria ? `
        <div class="w-16 h-16 bg-${getCategoryColor(d.categoria)}-100 dark:bg-${getCategoryColor(d.categoria)}-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3 text-${getCategoryColor(d.categoria)}-600 dark:text-${getCategoryColor(d.categoria)}-400">
          ${getCategoryIcon(d.categoria)}
        </div>
      ` : ''}
      <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-1">${d.descricao || '(sem descricao)'}</h3>
      <p class="text-3xl font-bold text-slate-900 dark:text-white">${formatCurrency(d.valor)}</p>
    </div>
    <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 px-4">
      ${detailRows}
    </div>
    ${receiptFilename ? `
      <div class="mt-4">
        <button onclick="window.__viewReceipt('${receiptFilename}')" class="btn btn-secondary w-full flex items-center justify-center gap-2">
          ${IconEye()}
          <span>${S.financas.viewReceipt}</span>
        </button>
      </div>
    ` : ''}
    ${isMyExpense ? `
      <div class="mt-3">
        <button onclick="window.hideModal('expense-detail-modal'); window.__confirmDeleteExpense(${d.id})" class="btn btn-danger w-full flex items-center justify-center gap-2">
          ${IconTrash()}
          <span>${S.financas.deleteExpense}</span>
        </button>
      </div>
    ` : ''}
  `

  const modalHtml = Modal({
    id: 'expense-detail-modal',
    title: S.financas.expenseDetail,
    content: modalContent,
    size: 'sm',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('expense-detail-modal')" }
    ]
  })

  const existing = document.getElementById('expense-detail-modal')
  if (existing) existing.remove()

  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('expense-detail-modal')
}

/**
 * Build month dropdown menu items (from available months)
 */
function buildFinancasMonthMenu(mesesDisponiveis, selectedMonth, selectedYear) {
  // Always include current month even if no data
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const hasCurrentMonth = mesesDisponiveis.some(m => parseInt(m.mes) === currentMonth && parseInt(m.ano) === currentYear)

  let items = ''
  if (!hasCurrentMonth) {
    const isSelected = selectedMonth === currentMonth && selectedYear === currentYear
    items += `<button onclick="window.__selectFinancasMonth(${currentMonth}, ${currentYear})" class="partilha-month-menu-item ${isSelected ? 'active' : ''}">${MONTHS[currentMonth - 1]} ${currentYear}</button>`
  }

  for (const m of mesesDisponiveis) {
    const mes = parseInt(m.mes)
    const ano = parseInt(m.ano)
    const isSelected = mes === selectedMonth && ano === selectedYear
    items += `<button onclick="window.__selectFinancasMonth(${mes}, ${ano})" class="partilha-month-menu-item ${isSelected ? 'active' : ''}">${MONTHS[mes - 1]} ${ano}</button>`
  }

  if (!items) {
    const isSelected = selectedMonth === currentMonth && selectedYear === currentYear
    items = `<button onclick="window.__selectFinancasMonth(${currentMonth}, ${currentYear})" class="partilha-month-menu-item ${isSelected ? 'active' : ''}">${MONTHS[currentMonth - 1]} ${currentYear}</button>`
  }

  return items
}

function toggleFinancasMonthMenu() {
  const menu = document.getElementById('financas-month-menu')
  if (menu) menu.classList.toggle('hidden')
}

function selectFinancasMonth(mes, ano) {
  const menu = document.getElementById('financas-month-menu')
  if (menu) menu.classList.add('hidden')
  setFinancasMonth(mes, ano)
  loadFinancesData().then(() => renderFinancesContent())
}

// Close month menu on outside click
document.addEventListener('click', (e) => {
  const menu = document.getElementById('financas-month-menu')
  if (menu && !menu.classList.contains('hidden')) {
    if (!e.target.closest('.partilha-month-btn') && !e.target.closest('.partilha-month-menu')) {
      menu.classList.add('hidden')
    }
  }
})

/**
 * Render finances content
 */
function renderFinancesContent() {
  const container = document.getElementById('finances-content')
  if (!container) return

  const user = getUser()
  const { despesas, balanco, liquidacoes, selectedMonth, selectedYear, mesesDisponiveis, loading } = getFinancas()
  const activeTab = window.__financesTab || 'despesas'

  if (loading) {
    container.innerHTML = `
      <div class="space-y-6">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'list', lines: 5 })}
      </div>
    `
    return
  }

  // Balance data - backend returns balanco, devem_me, devo at top level
  const saldo = balanco?.balanco || 0
  const devemMe = balanco?.devem_me || 0
  const devo = balanco?.devo || 0
  const mesAtual = balanco?.mes_atual || {}
  const balanceClass = saldo > 0 ? 'balance-positive' : saldo < 0 ? 'balance-negative' : 'balance-zero'
  const balanceLabel = saldo > 0 ? S.financas.toReceive : saldo < 0 ? S.financas.toPay : S.financas.balanced

  const family = getFamily()
  const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'

  // Current month stats for balance card
  const monthTotal = mesAtual.total || 0
  const monthCount = mesAtual.count || 0
  const myResp = mesAtual.minha_responsabilidade || 0
  const partnerResp = mesAtual.parceiro_responsabilidade || 0
  const totalResp = myResp + partnerResp
  const myPercent = totalResp > 0 ? Math.round((myResp / totalResp) * 100) : 50

  // Build balance flow visualization
  const partnerFirstName = partnerName.split(' ')[0]
  let balanceFlowHtml = ''
  if (saldo > 0) {
    // Partner owes me → flow: Partner → Me
    balanceFlowHtml = `
      <div class="flex items-center gap-3 p-3 bg-green-50/80 dark:bg-green-500/5 rounded-xl mt-3">
        <div class="w-9 h-9 rounded-full bg-orange-500/10 border-2 border-orange-200 dark:border-orange-500/30 flex items-center justify-center flex-shrink-0">
          <span class="text-sm font-bold text-orange-600 dark:text-orange-400">${partnerFirstName.charAt(0).toUpperCase()}</span>
        </div>
        <div class="flex-1">
          <div class="flex items-center">
            <div class="flex-1 h-px bg-gradient-to-r from-orange-200 via-green-200 to-green-300 dark:from-orange-500/30 dark:via-green-500/20 dark:to-green-500/30"></div>
            <span class="mx-2 text-xs font-bold text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-500/20 px-2.5 py-1 rounded-full inline-flex items-center gap-1">
              ${formatCurrency(saldo)}
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
              </svg>
            </span>
            <div class="flex-1 h-px bg-gradient-to-r from-green-300 to-blue-200 dark:from-green-500/30 dark:to-blue-500/30"></div>
          </div>
        </div>
        <div class="w-9 h-9 rounded-full bg-blue-500/10 border-2 border-blue-200 dark:border-blue-500/30 flex items-center justify-center flex-shrink-0">
          <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
        </div>
      </div>
      <p class="text-center text-xs text-slate-400 dark:text-slate-500 mt-1.5">${partnerFirstName} ${S.financas.owesYou}</p>
    `
  } else if (saldo < 0) {
    // I owe partner → flow: Me → Partner
    balanceFlowHtml = `
      <div class="flex items-center gap-3 p-3 bg-orange-50/80 dark:bg-orange-500/5 rounded-xl mt-3">
        <div class="w-9 h-9 rounded-full bg-blue-500/10 border-2 border-blue-200 dark:border-blue-500/30 flex items-center justify-center flex-shrink-0">
          <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
          </svg>
        </div>
        <div class="flex-1">
          <div class="flex items-center">
            <div class="flex-1 h-px bg-gradient-to-r from-blue-200 via-orange-200 to-orange-300 dark:from-blue-500/30 dark:via-orange-500/20 dark:to-orange-500/30"></div>
            <span class="mx-2 text-xs font-bold text-orange-700 dark:text-orange-400 bg-orange-100 dark:bg-orange-500/20 px-2.5 py-1 rounded-full inline-flex items-center gap-1">
              ${formatCurrency(Math.abs(saldo))}
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
              </svg>
            </span>
            <div class="flex-1 h-px bg-gradient-to-r from-orange-300 to-orange-200 dark:from-orange-500/30 dark:to-orange-500/20"></div>
          </div>
        </div>
        <div class="w-9 h-9 rounded-full bg-orange-500/10 border-2 border-orange-200 dark:border-orange-500/30 flex items-center justify-center flex-shrink-0">
          <span class="text-sm font-bold text-orange-600 dark:text-orange-400">${partnerFirstName.charAt(0).toUpperCase()}</span>
        </div>
      </div>
      <p class="text-center text-xs text-slate-400 dark:text-slate-500 mt-1.5">${S.financas.youOwe} ${partnerFirstName}</p>
    `
  } else {
    // Balanced
    balanceFlowHtml = `
      <div class="flex items-center justify-center gap-2 mt-3 py-2">
        <div class="w-8 h-8 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center">
          <svg class="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <span class="text-sm font-medium text-green-600 dark:text-green-400">${S.financas.settled}</span>
      </div>
    `
  }

  container.innerHTML = `
    <!-- Month Selector -->
    <div class="partilha-header-row mb-6">
      <div class="relative">
        <button onclick="window.__toggleFinancasMonthMenu()" class="partilha-month-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>${MONTHS[selectedMonth - 1]} ${selectedYear}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div id="financas-month-menu" class="partilha-month-menu hidden">
          ${buildFinancasMonthMenu(mesesDisponiveis || [], selectedMonth, selectedYear)}
        </div>
      </div>
      <button onclick="window.__showReportModal()" class="partilha-report-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        <span>${S.common.report}</span>
      </button>
    </div>

    <!-- Balance Card -->
    ${Card({ content: `
      <div class="text-center">
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-2">${balanceLabel}</p>
        <p class="text-3xl font-bold ${balanceClass}">${formatCurrency(Math.abs(saldo))}</p>
      </div>
      ${balanceFlowHtml}
      ${monthCount > 0 ? `
        <div class="border-t border-slate-100 dark:border-slate-700 pt-3 mt-3">
          <div class="flex items-center justify-between text-sm mb-2">
            <span class="text-slate-500">${S.financas.expensesThisMonth(monthCount)}</span>
            <span class="font-semibold text-slate-900 dark:text-white">${formatCurrency(monthTotal)}</span>
          </div>
          <div class="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex">
            <div class="bg-blue-500 h-full rounded-l-full" style="width: ${myPercent}%"></div>
            <div class="bg-orange-400 h-full rounded-r-full" style="width: ${100 - myPercent}%"></div>
          </div>
          <div class="flex justify-between text-xs text-slate-400 mt-1">
            <span>${S.common.me}: ${formatCurrency(myResp)}</span>
            <span>${partnerName}: ${formatCurrency(partnerResp)}</span>
          </div>
        </div>
      ` : ''}
      ${saldo < 0 ? `
        <button onclick="window.__showSettlementModal()" class="btn btn-primary w-full mt-4 text-sm">
          ${S.financas.settleBalance}
        </button>
      ` : ''}
    `})}

    <!-- Tabs -->
    <div class="mt-6 mb-4">
      ${TabNav({
        tabs: [
          { id: 'despesas', label: S.financas.expenses, count: despesas?.length || 0 },
          { id: 'liquidacoes', label: S.financas.settlements, count: liquidacoes?.length || 0 }
        ],
        activeTab,
        onChange: 'window.__setFinancesTab'
      })}
    </div>

    <!-- Tab Content -->
    <div class="space-y-3">
      ${activeTab === 'despesas' ? renderExpensesList(despesas, user, selectedMonth, selectedYear) : renderSettlementsList(liquidacoes, user)}
    </div>

    <!-- Encryption info -->
    <div class="mt-6">
      ${EncryptionInfoCard()}
    </div>
  `

  // Show/hide bottom action bar - hide when month has no expenses (historical empty month)
  const mobileAction = document.querySelector('.mobile-bottom-action')
  const desktopBar = document.querySelector('.desktop-action-bar')
  const now = new Date()
  const isCurrentMonth = selectedMonth === (now.getMonth() + 1) && selectedYear === now.getFullYear()
  const hasExpenses = despesas && despesas.length > 0
  const showAction = hasExpenses || isCurrentMonth
  if (mobileAction) mobileAction.style.display = showAction ? '' : 'none'
  if (desktopBar) desktopBar.style.display = showAction ? '' : 'none'
}

/**
 * Render expenses list
 */
function renderExpensesList(despesas, user, selectedMonth, selectedYear) {
  if (!despesas || despesas.length === 0) {
    const now = new Date()
    const isCurrent = selectedMonth === (now.getMonth() + 1) && selectedYear === now.getFullYear()
    return EmptyState({
      icon: IconWallet(),
      title: S.financas.noExpenses,
      message: isCurrent ? S.financas.noExpensesMonth : S.financas.noExpensesIn(`${MONTHS[selectedMonth - 1]} ${selectedYear}`),
      action: isCurrent ? { text: S.financas.newExpense, onclick: 'window.__showExpenseModal()' } : null
    })
  }

  const currentUserId = user?.id
  const family = getFamily()
  const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'

  return despesas.map(d => {
    const isMyExpense = String(d.pago_por_id) === String(currentUserId)
    const payerLabel = isMyExpense ? S.common.me : partnerName
    const payerColor = isMyExpense ? 'blue' : 'orange'
    const receiptFilename = getReceiptFilename(d.url_comprovativo)
    const splitLabel = d.percentagem_divisao != null && d.percentagem_divisao !== 50
      ? ` (${d.percentagem_divisao}/${100 - d.percentagem_divisao})`
      : ''

    return Card({ content: `
      <div class="flex items-start justify-between gap-3 cursor-pointer" onclick="window.__showExpenseDetail(${d.id})">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1 flex-wrap">
            <p class="font-medium text-slate-900 dark:text-white truncate">${d.descricao || '(sem descricao)'}</p>
            ${d.categoria ? Badge({ text: CATEGORY_LABELS[d.categoria] || d.categoria, color: getCategoryColor(d.categoria), size: 'sm' }) : ''}
          </div>
          <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span>${formatDateShort(d.data_despesa)}</span>
            <span class="text-slate-300 dark:text-slate-600">|</span>
            <span class="inline-flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-${payerColor}-500"></span>
              ${payerLabel}${splitLabel}
            </span>
          </div>
        </div>
        <p class="text-lg font-bold text-slate-900 dark:text-white flex-shrink-0">${formatCurrency(d.valor)}</p>
      </div>
    `})
  }).join('')
}

/**
 * Render settlements list
 */
function renderSettlementsList(liquidacoes, user) {
  if (!liquidacoes || liquidacoes.length === 0) {
    return EmptyState({
      icon: IconCheck(),
      title: S.financas.noSettlements,
      message: S.financas.noSettlementsMsg,
      action: { text: S.financas.addSettlement, onclick: 'window.__showSettlementModal()' }
    })
  }

  const currentUserId = user?.id
  const family = getFamily()
  const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'

  return liquidacoes.map(l => {
    const isPayer = String(l.pago_por_id) === String(currentUserId)
    const isReceiver = String(l.recebido_por_id) === String(currentUserId)
    const fromName = isPayer ? S.common.me : partnerName
    const toName = isReceiver ? S.common.me : partnerName

    return Card({ content: `
      <div class="flex items-center justify-between">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <p class="font-medium text-slate-900 dark:text-white">
              ${fromName}
              <svg class="w-4 h-4 inline-block mx-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
              </svg>
              ${toName}
            </p>
          </div>
          <p class="text-sm text-slate-500 dark:text-slate-400">${formatDateShort(l.data_liquidacao)}</p>
          ${l.notas ? `<p class="text-sm text-slate-400 dark:text-slate-500 mt-1 italic">${l.notas}</p>` : ''}
        </div>
        <p class="text-lg font-bold balance-positive flex-shrink-0">${formatCurrency(l.valor)}</p>
      </div>
    `})
  }).join('')
}

/**
 * Format currency
 */
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(value || 0)
}

/**
 * Format date short
 */
function formatDateShort(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })
}

/**
 * Format date long
 */
function formatDateLong(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * Get category color
 */
function getCategoryColor(categoria) {
  const colors = {
    escola: 'blue',
    saude: 'red',
    alimentacao: 'green',
    roupa: 'purple',
    atividades: 'orange',
    outro: 'gray'
  }
  return colors[categoria] || 'gray'
}

/**
 * Get category icon
 */
function getCategoryIcon(categoria) {
  const icons = {
    escola: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>`,
    saude: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>`,
    alimentacao: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>`,
    roupa: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>`,
    atividades: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    outro: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/></svg>`
  }
  return icons[categoria] || icons.outro
}

// Report state
let reportData = null
let reportMonth = new Date().getMonth() + 1
let reportYear = new Date().getFullYear()
let reportLoading = false

/**
 * Check if current month
 */
function isCurrentMonth(mes, ano) {
  const now = new Date()
  return mes === now.getMonth() + 1 && ano === now.getFullYear()
}

/**
 * Load report data
 */
async function loadReportData() {
  reportLoading = true
  renderReportContent()

  try {
    const result = await getRelatorioFinancas(reportMonth, reportYear)
    if (result.success) {
      reportData = result
    } else {
      reportData = { error: result.error || result.message }
    }
  } catch (e) {
    console.error('Error loading report:', e)
    reportData = { error: S.common.errorLoad }
  }

  reportLoading = false
  renderReportContent()
}

/**
 * Change report month
 */
function changeReportMonth(delta) {
  let newMonth = reportMonth + delta
  let newYear = reportYear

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

  reportMonth = newMonth
  reportYear = newYear
  loadReportData()
}

/**
 * Build email HTML from decrypted report data
 */
function buildReportEmailHtml() {
  if (!reportData || reportData.error) return ''

  const mesNome = MONTHS[reportMonth - 1]
  let html = `<h2 style="color:#0f172a;">${S.common.report} ${S.nav.finances} - ${mesNome} ${reportYear}</h2>`
  html += `<p style="font-size:18px;font-weight:bold;">Total: ${formatCurrency(reportData.total_valor)}</p>`

  // Expense table
  if (reportData.despesas && reportData.despesas.length > 0) {
    html += `<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;margin:16px 0;">`
    html += `<tr style="background:#f3f4f6;"><th>${S.financas.date}</th><th>${S.financas.descriptionLabel.replace(' *', '')}</th><th>${S.financas.category}</th><th>${S.financas.paidBy}</th><th>${S.financas.amountLabel.replace(' *', '')}</th></tr>`
    for (const d of reportData.despesas) {
      const cat = CATEGORY_LABELS[d.categoria] || d.categoria || '-'
      html += `<tr><td>${d.data_formatada || ''}</td><td>${d.descricao || '-'}</td><td>${cat}</td><td>${d.pago_por || '-'}</td><td style="text-align:right;">${formatCurrency(d.valor)}</td></tr>`
    }
    html += `</table>`
  }

  // Category breakdown
  if (reportData.por_categoria && reportData.por_categoria.length > 0) {
    html += `<h3 style="color:#0f172a;margin-top:24px;">${S.financas.byCategory}</h3>`
    html += `<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;">`
    for (const cat of reportData.por_categoria) {
      html += `<tr><td>${CATEGORY_LABELS[cat.categoria] || cat.categoria}</td><td>${cat.total} ${S.financas.expenses.toLowerCase()}</td><td style="text-align:right;">${formatCurrency(cat.valor)}</td></tr>`
    }
    html += `</table>`
  }

  // Member breakdown
  if (reportData.por_membro && reportData.por_membro.length > 0) {
    const seenEmail = new Set()
    const membrosEmail = reportData.por_membro.filter(m => {
      const key = m.membro_id ?? m.membro_nome
      if (seenEmail.has(key)) return false
      seenEmail.add(key)
      return true
    })
    html += `<h3 style="color:#0f172a;margin-top:24px;">${S.financas.byMember}</h3>`
    html += `<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;">`
    for (const m of membrosEmail) {
      html += `<tr><td><strong>${m.membro_nome || S.common.familiar}</strong></td><td>${m.total_despesas} ${S.financas.expenses.toLowerCase()}</td><td style="text-align:right;">${formatCurrency(m.total_pago)}</td></tr>`
    }
    html += `</table>`
  }

  return html
}

/**
 * Send report by email
 */
async function sendReportEmail() {
  const btn = document.getElementById('send-report-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    // Build HTML client-side with decrypted data
    const htmlContent = buildReportEmailHtml()
    const result = await enviarRelatorioFinancasEmail(reportMonth, reportYear, htmlContent)
    if (result.success) {
      if (btn) {
        btn.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>
          </svg>
          <span>${S.financas.emailSent}</span>
        `
      }
    } else {
      alert(result.error || S.financas.errorSendEmail)
      if (btn) {
        btn.disabled = false
        btn.innerHTML = `
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          <span>${S.financas.sendByEmail}</span>
        `
      }
    }
  } catch (e) {
    alert(S.financas.errorSendEmail)
    if (btn) {
      btn.disabled = false
      btn.innerHTML = `
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
        </svg>
        <span>${S.financas.sendByEmail}</span>
      `
    }
  }
}

/**
 * Show report modal
 */
function showReportModal() {
  // Reset to current month
  reportMonth = new Date().getMonth() + 1
  reportYear = new Date().getFullYear()
  reportData = null

  const modalContent = `<div id="report-content"></div>`

  const modalHtml = Modal({
    id: 'report-modal',
    title: `${S.common.report} ${S.nav.finances}`,
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('report-modal')" }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('report-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('report-modal')

  // Load data after modal is shown
  loadReportData()
}

/**
 * Render report content inside modal
 */
function renderReportContent() {
  const container = document.getElementById('report-content')
  if (!container) return

  const now = new Date()
  const isCurrent = isCurrentMonth(reportMonth, reportYear)
  const canGoForward = !(reportYear === now.getFullYear() && reportMonth === now.getMonth() + 1)

  // Month navigation
  let html = `
    <div class="flex items-center justify-between mb-6">
      <button onclick="window.__changeReportMonth(-1)" class="btn btn-icon btn-secondary">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
      <h3 class="text-lg font-bold text-slate-900 dark:text-white">
        ${MONTHS[reportMonth - 1]} ${reportYear}
      </h3>
      <button onclick="window.__changeReportMonth(1)" class="btn btn-icon btn-secondary" ${!canGoForward ? 'disabled' : ''}>
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  `

  if (reportLoading) {
    html += `
      <div class="text-center py-8">
        <div class="spinner mx-auto mb-4"></div>
        <p class="text-slate-500">${S.common.loading}</p>
      </div>
    `
    container.innerHTML = html
    return
  }

  if (reportData?.error) {
    // Check if premium required message
    if (reportData.error.includes('Premium')) {
      html += `
        <div class="text-center py-8">
          <div class="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
          </div>
          <h4 class="text-lg font-bold text-slate-900 dark:text-white mb-2">${S.premium.title}</h4>
          <p class="text-slate-500 dark:text-slate-400 mb-2">${S.financas.previousMonthReportsPremium(S.premium.title)}</p>
          <p class="text-xs text-slate-400 dark:text-slate-500 mb-4">${S.premium.subtitle}</p>
          <button onclick="window.hideModal('report-modal'); window.location.hash='/premium'" class="btn btn-primary">
            ${S.financas.viewPremiumTitle(S.premium.title)}
          </button>
        </div>
      `
    } else {
      html += `
        <div class="text-center py-8 text-red-500">
          <p>${reportData.error}</p>
        </div>
      `
    }
    container.innerHTML = html
    return
  }

  if (!reportData || reportData.total_despesas === 0) {
    html += `
      <div class="text-center py-8">
        <div class="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
          ${IconWallet()}
        </div>
        <p class="text-slate-500 dark:text-slate-400">${S.financas.noDataForMonth}</p>
      </div>
    `
    container.innerHTML = html
    return
  }

  // Summary cards
  html += `
    <div class="grid grid-cols-2 gap-3 mb-6">
      <div class="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">${reportData.total_despesas}</p>
        <p class="text-xs text-blue-600/70 dark:text-blue-400/70 uppercase">${S.financas.expenses}</p>
      </div>
      <div class="bg-green-50 dark:bg-green-500/10 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-green-600 dark:text-green-400">${formatCurrency(reportData.total_valor)}</p>
        <p class="text-xs text-green-600/70 dark:text-green-400/70 uppercase">${S.financas.total}</p>
      </div>
      <div class="bg-purple-50 dark:bg-purple-500/10 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-purple-600 dark:text-purple-400">${reportData.total_liquidacoes || 0}</p>
        <p class="text-xs text-purple-600/70 dark:text-purple-400/70 uppercase">${S.financas.settlements}</p>
      </div>
      <div class="bg-orange-50 dark:bg-orange-500/10 rounded-xl p-4 text-center">
        <p class="text-2xl font-bold text-orange-600 dark:text-orange-400">${formatCurrency(reportData.valor_liquidacoes || 0)}</p>
        <p class="text-xs text-orange-600/70 dark:text-orange-400/70 uppercase">${S.financas.settlementValueShort}</p>
      </div>
    </div>
  `

  // Categories breakdown
  if (reportData.por_categoria && reportData.por_categoria.length > 0) {
    html += `
      <div class="mb-6">
        <h4 class="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">${S.financas.byCategory}</h4>
        <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
          ${reportData.por_categoria.map(cat => `
            <div class="flex items-center justify-between p-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-${getCategoryColor(cat.categoria)}-100 dark:bg-${getCategoryColor(cat.categoria)}-500/20 rounded-lg flex items-center justify-center text-${getCategoryColor(cat.categoria)}-600 dark:text-${getCategoryColor(cat.categoria)}-400">
                  ${getCategoryIcon(cat.categoria)}
                </div>
                <div>
                  <p class="font-medium text-slate-900 dark:text-white capitalize">${CATEGORY_LABELS[cat.categoria] || cat.categoria}</p>
                  <p class="text-sm text-slate-500">${cat.total} ${S.financas.expenses.toLowerCase()}</p>
                </div>
              </div>
              <p class="font-semibold text-slate-900 dark:text-white">${formatCurrency(cat.valor)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `
  }

  // Children breakdown
  if (reportData.por_crianca && reportData.por_crianca.length > 0) {
    html += `
      <div class="mb-6">
        <h4 class="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">${S.financas.byChild}</h4>
        <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
          ${reportData.por_crianca.map(child => `
            <div class="flex items-center justify-between p-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
                  <svg class="w-5 h-5 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
                <div>
                  <p class="font-medium text-slate-900 dark:text-white">${child.crianca_nome || S.financas.notSpecified}</p>
                  <p class="text-sm text-slate-500">${child.total} ${S.financas.expenses.toLowerCase()}</p>
                </div>
              </div>
              <p class="font-semibold text-slate-900 dark:text-white">${formatCurrency(child.valor)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `
  }

  // Members breakdown - deduplicate by membro_id
  const membrosUnique = []
  const seenMembros = new Set()
  if (reportData.por_membro) {
    for (const m of reportData.por_membro) {
      const key = m.membro_id ?? m.membro_nome
      if (!seenMembros.has(key)) {
        seenMembros.add(key)
        membrosUnique.push(m)
      }
    }
  }
  if (membrosUnique.length > 0) {
    const user = getUser()
    const family = getFamily()
    const partnerName = family?.parceiro?.nome_completo || family?.parceiro?.nome || 'Parceiro'
    html += `
      <div class="mb-6">
        <h4 class="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3">${S.financas.byMember}</h4>
        <div class="space-y-3">
          ${membrosUnique.map(membro => {
            const isMe = String(membro.membro_id) === String(user?.id)
            const displayName = isMe ? S.common.me : partnerName
            const avatarColor = isMe ? 'blue' : 'orange'
            return `
            <div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 bg-${avatarColor}-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    ${displayName.charAt(0).toUpperCase()}
                  </div>
                  <p class="font-medium text-slate-900 dark:text-white">${displayName}</p>
                </div>
                <div class="text-right">
                  <p class="font-bold text-slate-900 dark:text-white">${formatCurrency(membro.total_pago)}</p>
                  <p class="text-xs text-slate-500">${membro.total_despesas} ${S.financas.expenses.toLowerCase()}</p>
                </div>
              </div>
              ${membro.por_categoria && membro.por_categoria.length > 0 ? `
                <div class="flex flex-wrap gap-2">
                  ${membro.por_categoria.map(cat => `
                    <span class="text-xs px-2 py-1 rounded-full bg-${getCategoryColor(cat.categoria)}-100 text-${getCategoryColor(cat.categoria)}-700 dark:bg-${getCategoryColor(cat.categoria)}-500/20 dark:text-${getCategoryColor(cat.categoria)}-400">
                      ${CATEGORY_LABELS[cat.categoria] || cat.categoria}: ${formatCurrency(cat.valor)}
                    </span>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `}).join('')}
        </div>
      </div>
    `
  }

  // Email button
  html += `
    <button id="send-report-btn" onclick="window.__sendReportEmail()" class="btn btn-primary w-full flex items-center justify-center gap-2">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
      </svg>
      <span>${S.financas.sendByEmail}</span>
    </button>
  `

  container.innerHTML = html
}

/**
 * Main render function
 */
export function renderFinancas() {
  // Attach global handlers
  window.__financesTab = 'despesas'
  window.__setFinancesTab = (tab) => {
    window.__financesTab = tab
    renderFinancesContent()
  }
  window.__toggleFinancasMonthMenu = toggleFinancasMonthMenu
  window.__selectFinancasMonth = selectFinancasMonth
  window.__showExpenseModal = showExpenseModal
  window.__showSettlementModal = showSettlementModal
  window.__addExpense = addExpense
  window.__addSettlement = addSettlement
  window.__viewReceipt = viewReceipt
  window.__showExpenseDetail = showExpenseDetail
  window.__showReportModal = showReportModal
  window.__changeReportMonth = changeReportMonth
  window.__sendReportEmail = sendReportEmail
  window.__confirmDeleteExpense = (id) => {
    showConfirm({
      title: S.financas.deleteExpense,
      message: S.financas.confirmDeleteExpense,
      confirmText: S.common.delete,
      confirmVariant: 'danger',
      onConfirm: () => removeExpense(id)
    })
  }

  // Initial load
  loadFinancesData()

  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'financas' })}
      </div>

      <!-- Mobile Header -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.nav.finances}</h1>
          <button onclick="window.__showReportModal()" class="mobile-header-action">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="finances-content" class="content-container">
          <div class="space-y-6">
            ${Skeleton({ type: 'card' })}
            ${Skeleton({ type: 'card' })}
            ${Skeleton({ type: 'list', lines: 5 })}
          </div>
        </div>
      </main>

      <!-- Desktop Action Bar -->
      <div class="desktop-action-bar">
        <div class="flex items-center gap-3">
          ${Button({ text: S.common.report, variant: 'secondary', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`, onclick: 'window.__showReportModal()' })}
          ${Button({ text: S.financas.newExpense, variant: 'primary', icon: IconPlus(), onclick: 'window.__showExpenseModal()' })}
        </div>
      </div>

      <!-- Mobile Bottom Action -->
      <div class="mobile-bottom-action safe-area-bottom">
        <button onclick="window.__showExpenseModal()" class="btn btn-primary w-full flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>${S.financas.newExpense}</span>
        </button>
      </div>
    </div>
  `
}
