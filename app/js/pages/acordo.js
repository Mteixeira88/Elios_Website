/**
 * Acordo Parental Page - Parenting Agreement
 * Status view, editor, progress, children management
 */
console.log('acordo.js loaded - change 6')

import { S } from '../lib/strings.js'
import {
  getAcordoStatus, createAcordo, getAcordo,
  addAcordoChild, updateAcordoChild, deleteAcordoChild, uploadChildCertidao,
  getAcordoExistente, uploadAcordoExistente, deleteAcordoExistente,
  cancelAcordo, getDadosHome,
  updateAcordoField, proposeJointField, approveJointField, counterProposeField,
  checkAcordoReady, confirmAcordo, generateAcordoPdf, saveAcordoPdf,
  uploadAcordoCertificado, getFieldHistory, getFileUrl, getDeviceId
} from '../lib/api.js'
import { getUser, getFamily, setFamily, getToken } from '../lib/store.js'
import { EmptyState, Skeleton, EncryptionInfoCard, Input, DateInput } from '../components/ui.js'
import { Modal, showModal, hideModal, showConfirm } from '../components/modal.js'
import { FileUpload, getSelectedFile } from '../components/file-upload.js'
import { DesktopNav } from '../components/navigation.js'

// ============================================
// Module-level state
// ============================================

let currentView = 'status' // status | editor | section | children | child_decisions | summary
let acordoStatus = null
let acordoData = null
let myParentIndex = null
let currentSection = null
let localValues = {}
let isLoading = true
let isSaving = false
let existingAcordo = null // For free stored agreement feature

// ============================================
// Helper Functions
// ============================================

function formatDate(dateStr) {
  if (!dateStr) return ''
  // Handle YYYY-MM-DD, YYYY-MM-DDTHH:MM:SS, and YYYY-MM-DD HH:MM:SS
  const dateOnly = dateStr.replace(' ', 'T').split('T')[0]
  const parts = dateOnly.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

function getFieldLabel(fieldKey) {
  const labels = {
    nome: S.acordo.nome,
    cc: S.acordo.cc,
    nif: S.acordo.nif,
    data_nascimento: S.acordo.dataNascimento,
    naturalidade: S.acordo.naturalidade,
    cc_validade: S.acordo.ccValidade,
  }
  return labels[fieldKey] || fieldKey
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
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
  const container = document.getElementById('acordo-content')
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
// Status Badge
// ============================================

function getStatusBadge(status) {
  const map = {
    draft: { text: S.acordo.statusDraft, cls: 'draft' },
    pending_partner: { text: S.acordo.statusPendingPartner, cls: 'draft' },
    negotiating: { text: S.acordo.statusNegotiating, cls: 'negotiating' },
    ready_to_sign: { text: S.acordo.statusReadyToSign, cls: 'ready' },
    confirmed: { text: S.acordo.statusConfirmed, cls: 'confirmed' },
    certified: { text: S.acordo.statusCertified, cls: 'certified' },
    cancelled: { text: S.acordo.statusCancelled, cls: 'cancelled' },
  }
  const s = map[status] || { text: status || S.acordo.statusDraft, cls: 'draft' }
  return `<span class="acordo-status-pill ${s.cls}">${s.text}</span>`
}

// ============================================
// Section Helpers
// ============================================

function getSectionCampos(section) {
  if (!section || !section.fields || !acordoData) return []
  const campos = acordoData.campos || {}
  return section.fields.filter(f => f.type !== 'info_text' && f.type !== 'repeater_input').map(field => {
    // Determine the campo key based on editable_by
    let campoKey = field.key
    if (field.editable_by === 'parent_1') {
      campoKey = `${field.key}:${field.parent || 1}`
    } else if (field.editable_by === 'parent_2') {
      campoKey = `${field.key}:${field.parent || 2}`
    }
    return {
      ...field,
      campo: campos[campoKey] || campos[field.key] || null,
      campoKey,
    }
  })
}

function isFieldComplete(fieldWithCampo) {
  const { campo, editable_by } = fieldWithCampo
  if (!campo) return false
  if (editable_by === 'joint') {
    return !!(campo.parent_1_approved && campo.parent_2_approved)
  }
  return !!(campo.field_value && campo.field_value.trim())
}

function allFieldsComplete(sectionCampos) {
  return sectionCampos.every(f => isFieldComplete(f))
}

function someFieldNeedsMyAction(sectionCampos) {
  const userId = String(getUser()?.id || '')
  return sectionCampos.some(f => {
    if (!f.campo) return false
    if (f.editable_by === 'joint') {
      // Needs my action if proposed by partner and not yet agreed
      const isAgreed = f.campo.parent_1_approved && f.campo.parent_2_approved
      if (isAgreed) return false
      if (f.campo.proposed_by_id && String(f.campo.proposed_by_id) !== userId) return true
      // Also if no value yet and I can propose
      if (!f.campo.field_value) return true
    } else {
      // Personal field: needs action if mine and empty
      const myIdx = myParentIndex
      if (f.editable_by === `parent_${myIdx}` && (!f.campo.field_value || !f.campo.field_value.trim())) {
        return true
      }
    }
    return false
  })
}

// ============================================
// Data Loading
// ============================================

async function loadAcordoStatus() {
  isLoading = true
  renderContent()

  const partnerOk = await checkPartnerConnected()
  if (!partnerOk) {
    isLoading = false
    renderNoPartnerMessage()
    return
  }

  try {
    const [statusResult, existingResult] = await Promise.all([
      getAcordoStatus(),
      getAcordoExistente()
    ])

    acordoStatus = statusResult.success !== false ? statusResult : null
    existingAcordo = existingResult.success !== false && existingResult.acordo ? existingResult.acordo : null
  } catch (e) {
    console.error('Error loading acordo status:', e)
    acordoStatus = null
  }

  isLoading = false
  currentView = 'status'
  renderContent()
}

async function loadFullAcordo() {
  isLoading = true
  currentView = 'editor'
  renderContent()

  const acordoId = acordoStatus?.acordo_id || acordoStatus?.active_acordo_id
  if (!acordoId) {
    isLoading = false
    currentView = 'status'
    renderContent()
    return
  }

  try {
    const result = await getAcordo(acordoId)
    if (!result.success) {
      console.error('Error loading acordo:', result.error)
      isLoading = false
      renderContent()
      return
    }
    acordoData = result
    myParentIndex = result.my_parent_index
  } catch (e) {
    console.error('Error loading acordo:', e)
  }

  isLoading = false
  renderContent()
}

// ============================================
// Actions
// ============================================

async function handleCreateAcordo() {
  isSaving = true
  renderContent()

  try {
    const result = await createAcordo()
    if (result.success) {
      acordoStatus = { ...acordoStatus, has_active: true, active_acordo_id: result.acordo_id, acordo_id: result.acordo_id, status: 'draft' }
      await loadFullAcordo()
    } else {
      alert(result.error || S.acordo.errorSaving)
      isSaving = false
      renderContent()
    }
  } catch (e) {
    console.error('Error creating acordo:', e)
    alert(S.acordo.errorSaving)
    isSaving = false
    renderContent()
  }
}

async function handleUploadExisting() {
  const file = getSelectedFile('acordo-existing-file')
  if (!file) {
    alert('Selecione um ficheiro')
    return
  }

  const dateInput = document.getElementById('acordo-existing-date')
  const notasInput = document.getElementById('acordo-existing-notas')
  const date = dateInput?.value || ''
  const notas = notasInput?.value || ''

  // Disable button inline instead of re-rendering (which destroys the file input)
  const btn = document.querySelector('.acordo-upload-existing-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    const result = await uploadAcordoExistente(file, date, notas)
    if (result.success) {
      await loadAcordoStatus()
    } else {
      alert(result.error || S.acordo.errorSaving)
      if (btn) {
        btn.disabled = false
        btn.innerHTML = S.acordo.loadExisting
      }
    }
  } catch (e) {
    console.error('Error uploading existing acordo:', e)
    alert(S.acordo.errorSaving)
    if (btn) {
      btn.disabled = false
      btn.innerHTML = S.acordo.loadExisting
    }
  }
}

async function handleDeleteExisting() {
  showConfirm({
    title: `${S.acordo.delete}?`,
    message: 'Tem a certeza que deseja eliminar o acordo carregado?',
    confirmText: S.common.delete,
    confirmVariant: 'danger',
    onConfirm: async () => {
      try {
        const result = await deleteAcordoExistente()
        if (result.success) {
          existingAcordo = null
          renderContent()
        } else {
          alert(result.error || S.common.errorDelete)
        }
      } catch (e) {
        console.error('Error deleting existing acordo:', e)
        alert(S.common.errorDelete)
      }
    }
  })
}

async function handleCancelAcordo() {
  const acordoId = acordoStatus?.acordo_id || acordoStatus?.active_acordo_id
  if (!acordoId) return

  showConfirm({
    title: `${S.acordo.cancel}?`,
    message: S.acordo.cancelConfirm,
    confirmText: S.acordo.cancel,
    confirmVariant: 'danger',
    onConfirm: async () => {
      try {
        const result = await cancelAcordo(acordoId)
        if (result.success) {
          acordoData = null
          acordoStatus = null
          currentView = 'status'
          await loadAcordoStatus()
        } else {
          alert(result.error || S.acordo.errorSaving)
        }
      } catch (e) {
        console.error('Error cancelling acordo:', e)
        alert(S.acordo.errorSaving)
      }
    }
  })
}

async function viewAcordoFile(tipo, filePath, acordoId) {
  const filename = filePath.split('/').pop()
  const params = new URLSearchParams({ action: 'get_ficheiro', tipo, nome: filename })
  if (acordoId) params.set('acordo_id', acordoId)
  const API_BASE = 'https://elios.pt/api/elios_api.php'
  try {
    const res = await fetch(`${API_BASE}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getToken()}`,
        'X-Device-Id': getDeviceId()
      }
    })
    if (res.ok) {
      const blob = await res.blob()
      window.open(URL.createObjectURL(blob), '_blank')
    } else {
      alert(S.acordo.errorLoading)
    }
  } catch (e) {
    console.error('Error viewing file:', e)
    alert(S.acordo.errorLoading)
  }
}

// ============================================
// Children Actions
// ============================================

function showAddChildModal() {
  const modalContent = `
    <form id="add-child-form" onsubmit="event.preventDefault(); window.__submitAddChild()">
      <div class="space-y-4 p-4">
        ${Input({ name: 'child-nome', label: S.acordo.nome, placeholder: 'Nome completo da criança', required: true })}
        ${DateInput({ name: 'child-nascimento', label: S.acordo.dataNascimento, required: true })}
        ${Input({ name: 'child-cc', label: S.acordo.cc, placeholder: 'Número do CC', required: true })}
        ${Input({ name: 'child-nif', label: S.acordo.nif, placeholder: 'Número de identificação fiscal', required: true })}
        ${Input({ name: 'child-naturalidade', label: S.acordo.naturalidade, placeholder: 'Naturalidade', required: true })}
        ${DateInput({ name: 'child-cc-validade', label: S.acordo.ccValidade, required: true })}

        <div class="pt-2">
          ${FileUpload({ id: 'child-certidao', label: S.acordo.birthCertificate + ' (opcional)', accept: '.pdf,.jpg,.jpeg,.png', maxSize: 10 * 1024 * 1024 })}
        </div>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'add-child-modal',
    title: S.acordo.addChild,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('add-child-modal')" },
      { text: S.common.save, variant: 'primary', onclick: 'window.__submitAddChild()' },
    ]
  })

  const existing = document.getElementById('add-child-modal')
  if (existing) existing.remove()

  const wrapper = document.createElement('div')
  wrapper.innerHTML = modalHtml
  document.body.appendChild(wrapper.firstElementChild)

  showModal('add-child-modal')
}

async function submitAddChild() {
  const nome = document.getElementById('child-nome')?.value?.trim()
  const dataNascimento = document.getElementById('child-nascimento')?.value
  const cc = document.getElementById('child-cc')?.value?.trim()
  const nif = document.getElementById('child-nif')?.value?.trim()
  const naturalidade = document.getElementById('child-naturalidade')?.value?.trim()
  const ccValidade = document.getElementById('child-cc-validade')?.value

  if (!nome || !dataNascimento || !cc || !nif || !naturalidade || !ccValidade) {
    alert(S.acordo.allFieldsRequired)
    return
  }

  const acordoId = acordoStatus?.acordo_id || acordoStatus?.active_acordo_id
  if (!acordoId) return

  const certFile = getSelectedFile('child-certidao')

  isSaving = true

  try {
    const data = {
      nome,
      data_nascimento: dataNascimento,
      cc,
      nif,
      naturalidade,
      cc_validade: ccValidade,
    }

    const result = await addAcordoChild(acordoId, data, certFile)
    if (result.success) {
      hideModal('add-child-modal')
      // Reload full acordo to refresh children list
      await loadFullAcordo()
      currentView = 'children'
      renderContent()
    } else {
      alert(result.error || S.acordo.errorSaving)
    }
  } catch (e) {
    console.error('Error adding child:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
}

function showEditChildModal(childId) {
  const criancas = acordoData?.criancas || []
  const child = criancas.find(c => c.id === childId || c.id === String(childId))
  if (!child) return

  const modalContent = `
    <form id="edit-child-form" onsubmit="event.preventDefault(); window.__submitEditChild(${childId})">
      <div class="space-y-4 p-4">
        ${Input({ name: 'edit-child-nome', label: S.acordo.nome, value: escapeHtml(child.nome || ''), required: true })}
        ${DateInput({ name: 'edit-child-nascimento', label: S.acordo.dataNascimento, value: child.data_nascimento || '', required: true })}
        ${Input({ name: 'edit-child-cc', label: S.acordo.cc, value: escapeHtml(child.cc || ''), required: true })}
        ${Input({ name: 'edit-child-nif', label: S.acordo.nif, value: escapeHtml(child.nif || ''), required: true })}
        ${Input({ name: 'edit-child-naturalidade', label: S.acordo.naturalidade, value: escapeHtml(child.naturalidade || ''), required: true })}
        ${DateInput({ name: 'edit-child-cc-validade', label: S.acordo.ccValidade, value: child.cc_validade || '', required: true })}

        ${child.certidao_path ? `
          <div class="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4"/>
            </svg>
            Certidão carregada
          </div>
        ` : `
          <div class="pt-2">
            ${FileUpload({ id: 'edit-child-certidao', label: S.acordo.uploadCertificate + ' (opcional)', accept: '.pdf,.jpg,.jpeg,.png', maxSize: 10 * 1024 * 1024 })}
          </div>
        `}

        <div class="pt-4 border-t border-slate-200 dark:border-slate-700">
          <button type="button" onclick="window.__deleteChild(${childId})" class="text-red-500 dark:text-red-400 text-sm font-medium hover:text-red-700 dark:hover:text-red-300">
            ${S.common.delete} criança
          </button>
        </div>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'edit-child-modal',
    title: S.acordo.editChild,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('edit-child-modal')" },
      { text: S.common.save, variant: 'primary', onclick: `window.__submitEditChild(${childId})` },
    ]
  })

  const existing = document.getElementById('edit-child-modal')
  if (existing) existing.remove()

  const wrapper = document.createElement('div')
  wrapper.innerHTML = modalHtml
  document.body.appendChild(wrapper.firstElementChild)

  showModal('edit-child-modal')
}

async function submitEditChild(childId) {
  const nome = document.getElementById('edit-child-nome')?.value?.trim()
  const dataNascimento = document.getElementById('edit-child-nascimento')?.value
  const cc = document.getElementById('edit-child-cc')?.value?.trim()
  const nif = document.getElementById('edit-child-nif')?.value?.trim()
  const naturalidade = document.getElementById('edit-child-naturalidade')?.value?.trim()
  const ccValidade = document.getElementById('edit-child-cc-validade')?.value

  if (!nome || !dataNascimento || !cc || !nif || !naturalidade || !ccValidade) {
    alert(S.acordo.allFieldsRequired)
    return
  }

  const acordoId = acordoStatus?.acordo_id || acordoStatus?.active_acordo_id
  if (!acordoId) return

  isSaving = true

  try {
    const data = {
      nome,
      data_nascimento: dataNascimento,
      cc,
      nif,
      naturalidade,
      cc_validade: ccValidade,
    }

    const result = await updateAcordoChild(acordoId, childId, data)
    if (result.success) {
      // Upload certidao if a new one was selected
      const certFile = getSelectedFile('edit-child-certidao')
      if (certFile) {
        await uploadChildCertidao(acordoId, childId, certFile)
      }
      hideModal('edit-child-modal')
      await loadFullAcordo()
      currentView = 'children'
      renderContent()
    } else {
      alert(result.error || S.acordo.errorSaving)
    }
  } catch (e) {
    console.error('Error updating child:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
}

async function deleteChild(childId) {
  showConfirm({
    title: `${S.common.delete}?`,
    message: 'Tem a certeza que deseja remover esta criança do acordo?',
    confirmText: S.common.delete,
    confirmVariant: 'danger',
    onConfirm: async () => {
      const acordoId = acordoStatus?.acordo_id || acordoStatus?.active_acordo_id
      if (!acordoId) return
      try {
        const result = await deleteAcordoChild(acordoId, childId)
        if (result.success) {
          hideModal('edit-child-modal')
          await loadFullAcordo()
          currentView = 'children'
          renderContent()
        } else {
          alert(result.error || S.common.errorDelete)
        }
      } catch (e) {
        console.error('Error deleting child:', e)
        alert(S.common.errorDelete)
      }
    }
  })
}

async function importChildren() {
  const acordoId = acordoStatus?.acordo_id || acordoStatus?.active_acordo_id
  if (!acordoId) return

  isSaving = true
  renderContent()

  try {
    // Load family data to get children
    const homeData = await getDadosHome()
    const familyCriancas = homeData.success ? (homeData.criancas || []) : []
    const existingNames = (acordoData?.criancas || []).map(c => (c.nome || '').toLowerCase())

    let imported = 0
    for (const child of familyCriancas) {
      // Skip if already in acordo (by name match)
      if (existingNames.includes((child.nome || '').toLowerCase())) continue

      const data = {
        nome: child.nome || '',
        data_nascimento: child.data_nascimento || '',
        cc: child.cc || '',
        nif: child.nif || '',
        naturalidade: child.naturalidade || '',
        cc_validade: child.cc_validade || '',
      }

      const result = await addAcordoChild(acordoId, data, null)
      if (result.success) imported++
    }

    if (imported > 0) {
      await loadFullAcordo()
      currentView = 'children'
    }
  } catch (e) {
    console.error('Error importing children:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
  renderContent()
}

// ============================================
// View Rendering
// ============================================

function renderContent() {
  const container = document.getElementById('acordo-content')
  if (!container) return

  if (isLoading) {
    container.innerHTML = `
      <div class="space-y-4">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'card' })}
      </div>
    `
    return
  }

  switch (currentView) {
    case 'status':
      container.innerHTML = renderStatusView()
      break
    case 'editor':
      container.innerHTML = renderEditorView()
      break
    case 'section':
      container.innerHTML = renderSectionView()
      break
    case 'children':
      container.innerHTML = renderChildrenView()
      break
    case 'child_decisions':
      container.innerHTML = renderChildDecisionsView()
      break
    case 'summary':
      container.innerHTML = renderSummaryView()
      break
    default:
      container.innerHTML = renderStatusView()
  }
}

// ============================================
// Status View
// ============================================

function renderStatusView() {
  let html = ''

  // a) Existing stored agreement (free feature)
  if (existingAcordo) {
    html += renderExistingAcordoCard()
  }

  // b) Has certified agreement
  if (acordoStatus?.has_certified) {
    html += renderCertifiedCard()
  }
  // c) Has active digital agreement
  else if (acordoStatus?.has_active) {
    html += renderActiveCard()
  }
  // d) Can create (premium)
  else if (acordoStatus?.is_premium) {
    html += renderCreateCard()
  }

  // e) Upload existing (free feature, always available if no stored one)
  if (!existingAcordo) {
    html += renderUploadExistingCard()
  }

  // f) Premium upsell if not premium
  if (!acordoStatus?.is_premium) {
    html += renderPremiumUpsell()
  }

  html += `<div class="mt-4">${EncryptionInfoCard()}</div>`

  return html
}

function renderExistingAcordoCard() {
  const acordo = existingAcordo
  const filename = acordo.file_name || 'acordo.pdf'
  const date = acordo.criado_em || ''

  return `
    <div class="card bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-800 p-6 mb-4">
      <div class="flex items-start gap-4">
        <div class="w-12 h-12 bg-green-100 dark:bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div class="flex-1 min-w-0">
          <h3 class="font-bold text-green-800 dark:text-green-300 text-lg">${S.acordo.existingTitle}</h3>
          <p class="text-sm text-green-700 dark:text-green-400 mt-1">${escapeHtml(filename)}</p>
          ${date ? `<p class="text-xs text-green-600 dark:text-green-500 mt-1">Carregado em: ${formatDate(date)}</p>` : ''}
        </div>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <button onclick="window.__viewExistingAcordo()" class="btn btn-primary text-sm">
          <svg class="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
          </svg>
          Ver Documento
        </button>
        <button onclick="window.__deleteExistingAcordo()" class="btn btn-secondary text-sm text-red-500 dark:text-red-400 hover:text-red-700">
          ${S.acordo.delete}
        </button>
      </div>
    </div>
  `
}

function renderCertifiedCard() {
  const certDate = acordoStatus.certified_date || ''

  return `
    <div class="card bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-800 p-6 mb-4">
      <div class="flex items-start gap-4">
        <div class="w-12 h-12 bg-green-100 dark:bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
          </svg>
        </div>
        <div class="flex-1">
          <h3 class="font-bold text-green-800 dark:text-green-300 text-lg">${S.acordo.certifiedSeal}</h3>
          ${certDate ? `<p class="text-sm text-green-600 dark:text-green-500 mt-1">Homologado em: ${formatDate(certDate)}</p>` : ''}
        </div>
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <button onclick="window.__viewCertifiedAcordo()" class="btn btn-primary text-sm">
          Ver Acordo
        </button>
        <button onclick="window.__handleCreateAcordo()" class="btn btn-secondary text-sm">
          ${S.acordo.createNew}
        </button>
      </div>
    </div>
  `
}

function renderActiveCard() {
  const status = acordoStatus?.status || 'draft'
  const progressHint = acordoStatus?.progress_hint || ''

  return `
    <div class="card p-6 mb-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-slate-900 dark:text-white text-lg">${S.acordo.title}</h3>
        ${getStatusBadge(status)}
      </div>
      ${progressHint ? `
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">${escapeHtml(progressHint)}</p>
      ` : ''}
      <button onclick="window.__loadFullAcordo()" class="btn btn-primary w-full">
        ${S.acordo.continueAcordo}
      </button>
    </div>
  `
}

function renderCreateCard() {
  return `
    <div class="card p-6 mb-4 text-center">
      <div class="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <svg class="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
      </div>
      <h3 class="font-bold text-slate-900 dark:text-white text-lg mb-2">${S.acordo.subtitle}</h3>
      <p class="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
        Crie o seu acordo parental digital. Ambos os pais preenchem os seus dados e negoceiam as decisões conjuntas.
      </p>
      <div class="flex flex-col gap-3">
        <button onclick="window.__handleCreateAcordo()" class="btn btn-primary w-full" ${isSaving ? 'disabled' : ''}>
          ${isSaving ? `<span class="spinner"></span> ${S.common.processing}` : S.acordo.createNew}
        </button>
      </div>
    </div>
  `
}

function renderUploadExistingCard() {
  return `
    <div class="card p-6 mb-4">
      <div class="flex items-start gap-3 mb-4">
        <div class="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
          </svg>
        </div>
        <div>
          <h3 class="font-bold text-slate-900 dark:text-white">${S.acordo.freeFeatureTitle}</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${S.acordo.freeFeatureDesc}</p>
        </div>
      </div>

      ${FileUpload({ id: 'acordo-existing-file', accept: '.pdf,.doc,.docx', maxSize: 10 * 1024 * 1024 })}

      <div class="mt-3">
        ${DateInput({ name: 'acordo-existing-date', label: 'Data do acordo (opcional)' })}
      </div>

      <div class="mt-3">
        <label class="label" for="acordo-existing-notas">Notas (opcional)</label>
        <textarea id="acordo-existing-notas" name="acordo-existing-notas" class="input" rows="2" placeholder="Notas sobre este acordo..."></textarea>
      </div>

      <button onclick="window.__handleUploadExisting()" class="btn btn-primary w-full mt-4 acordo-upload-existing-btn">
        ${S.acordo.loadExisting}
      </button>
    </div>
  `
}

function renderPremiumUpsell() {
  return `
    <div class="card bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-800 p-6 mb-4">
      <div class="flex items-start gap-4">
        <div class="w-12 h-12 bg-orange-100 dark:bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg class="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
          </svg>
        </div>
        <div class="flex-1">
          <h3 class="font-bold text-orange-800 dark:text-orange-300">Criar Acordo Digital</h3>
          <p class="text-sm text-orange-700 dark:text-orange-400 mt-1">
            Com o Elios Premium, pode criar um acordo parental digital colaborativo com o seu parceiro.
          </p>
        </div>
      </div>
      <button onclick="window.location.hash='/premium'" class="btn btn-primary w-full mt-4" style="background: #F97316;">
        ${S.acordo.premiumUpgrade}
      </button>
    </div>
  `
}

// ============================================
// Editor View
// ============================================

function renderEditorView() {
  if (isLoading || !acordoData) {
    return `
      <div class="space-y-4">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'list', lines: 5 })}
      </div>
    `
  }

  const acordo = acordoData.acordo || {}
  const template = acordoData.template || {}
  const sections = template.sections || []
  const criancas = acordoData.criancas || []
  const progress = acordoData.progress || {}

  // Assign index-based IDs and normalize property names
  const indexedSections = sections.map((s, i) => ({
    ...s,
    _idx: i,
    title: s.section_title || s.title || `Secção ${i + 1}`,
    optional: s.optional_section || s.optional || false,
  }))

  // Separate regular sections from per-child sections
  const regularSections = indexedSections.filter(s => !s.per_child)
  const perChildSections = indexedSections.filter(s => s.per_child)

  let html = ''

  // Back to status
  html += `
    <button onclick="window.__backToStatus()" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-4 text-sm font-medium">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      ${S.common.back}
    </button>
  `

  // Status badge + title
  html += `
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-slate-900 dark:text-white">${S.acordo.title}</h2>
      ${getStatusBadge(acordo.estado || acordo.status || 'draft')}
    </div>
  `

  // Progress card
  html += renderProgressCard(progress, criancas)

  // Section list
  html += `<div class="space-y-2 mt-6">`

  // Regular sections
  for (const section of regularSections) {
    const sectionCampos = getSectionCampos(section)
    const isComplete = sectionCampos.length > 0 && allFieldsComplete(sectionCampos)
    const needsAction = someFieldNeedsMyAction(sectionCampos)

    let dotColor = 'bg-blue-500'
    if (isComplete) dotColor = 'bg-green-500'
    else if (needsAction) dotColor = 'bg-orange-500'

    html += `
      <button onclick="window.__openSection(${section._idx})"
              class="w-full acordo-section-card p-4 flex items-center gap-3 transition-colors text-left">
        <div class="w-3 h-3 rounded-full flex-shrink-0 ${dotColor}"></div>
        <div class="flex-1">
          <div class="font-medium text-slate-900 dark:text-white">${escapeHtml(section.title)}</div>
          ${section.optional ? `<span class="text-xs text-slate-400 dark:text-slate-500">${S.acordo.optional}</span>` : ''}
        </div>
        <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    `
  }

  // Children row
  const missingChildData = criancas.some(child => {
    const required = ['nome', 'cc', 'nif', 'data_nascimento', 'naturalidade', 'cc_validade']
    return required.some(f => !child[f])
  })

  html += `
    <button onclick="window.__openChildren()"
            class="w-full acordo-section-card p-4 flex items-center gap-3 transition-colors text-left">
      <div class="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
        </svg>
      </div>
      <div class="flex-1">
        <div class="font-medium text-slate-900 dark:text-white">${S.acordo.children}</div>
        <div class="text-sm text-slate-500 dark:text-slate-400">${criancas.length} ${criancas.length === 1 ? 'criança' : 'crianças'}</div>
      </div>
      ${missingChildData ? `<span class="text-xs text-red-500 dark:text-red-400">Dados em falta</span>` : ''}
      <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
      </svg>
    </button>
  `

  // Per-child section rows
  for (const section of perChildSections) {
    html += `
      <button onclick="window.__openChildDecisions(${section._idx})"
              class="w-full acordo-section-card p-4 flex items-center gap-3 transition-colors text-left">
        <div class="w-3 h-3 rounded-full flex-shrink-0 bg-blue-500"></div>
        <div class="flex-1">
          <div class="font-medium text-slate-900 dark:text-white">${escapeHtml(section.title)}</div>
          <div class="text-sm text-slate-500 dark:text-slate-400">Por criança</div>
        </div>
        ${criancas.length === 0 ? `<span class="text-xs text-red-500 dark:text-red-400">Adicione crianças primeiro</span>` : ''}
        <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    `
  }

  html += `</div>` // close space-y-2

  // Summary banner for ready/confirmed/certified states
  const estado = acordo.estado || acordo.status || 'draft'
  if (estado === 'ready_to_sign' || estado === 'confirmed' || estado === 'certified') {
    html += renderSummaryBanner(estado)
  }

  // Cancel button for active draft/negotiating
  if (estado === 'draft' || estado === 'negotiating' || estado === 'pending_partner') {
    html += `
      <div class="mt-8 text-center">
        <button onclick="window.__handleCancelAcordo()" class="text-red-500 dark:text-red-400 text-sm font-medium hover:text-red-700 dark:hover:text-red-300">
          ${S.acordo.cancel}
        </button>
      </div>
    `
  }

  html += `<div class="mt-4">${EncryptionInfoCard()}</div>`

  return html
}

// ============================================
// Progress Card
// ============================================

function renderProgressCard(progress, criancas) {
  const userId = String(getUser()?.id || '')
  const campos = acordoData?.campos || {}

  // Personal data progress
  const myKey = myParentIndex === 1 ? 'parent_1' : 'parent_2'
  const partnerKey = myParentIndex === 1 ? 'parent_2' : 'parent_1'
  const myFilled = progress[`${myKey}_filled`] || 0
  const myTotal = progress[`${myKey}_total`] || 1
  const partnerFilled = progress[`${partnerKey}_filled`] || 0
  const partnerTotal = progress[`${partnerKey}_total`] || 1

  // Joint progress
  const jointAgreed = progress.joint_agreed || 0
  const jointTotal = progress.joint_total || 1

  // Calculate awaits me / awaits partner / undefined
  let awaitsMe = 0
  let awaitsPartner = 0
  let undefinedCount = 0

  for (const key of Object.keys(campos)) {
    const campo = campos[key]
    if (!campo) continue

    // Only count joint fields
    const isJoint = !key.includes(':1') && !key.includes(':2')
    if (!isJoint) continue

    const isAgreed = campo.parent_1_approved && campo.parent_2_approved
    if (isAgreed) continue

    if (!campo.field_value || !campo.field_value.trim()) {
      undefinedCount++
    } else if (campo.proposed_by_id && String(campo.proposed_by_id) !== userId) {
      awaitsMe++
    } else if (campo.proposed_by_id && String(campo.proposed_by_id) === userId) {
      awaitsPartner++
    } else {
      undefinedCount++
    }
  }

  const myPct = myTotal > 0 ? Math.round((myFilled / myTotal) * 100) : 0
  const partnerPct = partnerTotal > 0 ? Math.round((partnerFilled / partnerTotal) * 100) : 0
  const jointPct = jointTotal > 0 ? Math.round((jointAgreed / jointTotal) * 100) : 0

  return `
    <div class="card p-6">
      <h3 class="font-semibold text-slate-900 dark:text-white mb-4">${S.acordo.progress}</h3>

      <!-- My data -->
      <div class="mb-3">
        <div class="flex justify-between text-sm mb-1">
          <span class="text-slate-600 dark:text-slate-400">${S.acordo.yourData}</span>
          <span class="text-slate-500 dark:text-slate-400 font-medium">${myFilled}/${myTotal}</span>
        </div>
        <div class="acordo-progress-bar">
          <div class="acordo-progress-fill ${myFilled === myTotal && myTotal > 0 ? 'complete' : ''}" style="width: ${myPct}%"></div>
        </div>
      </div>

      <!-- Partner data -->
      <div class="mb-3">
        <div class="flex justify-between text-sm mb-1">
          <span class="text-slate-600 dark:text-slate-400">${S.acordo.partnerData}</span>
          <span class="text-slate-500 dark:text-slate-400 font-medium">${partnerFilled}/${partnerTotal}</span>
        </div>
        <div class="acordo-progress-bar">
          <div class="acordo-progress-fill ${partnerFilled === partnerTotal && partnerTotal > 0 ? 'complete' : ''}" style="width: ${partnerPct}%"></div>
        </div>
      </div>

      <!-- Joint decisions -->
      <div>
        <div class="flex justify-between text-sm mb-1">
          <span class="text-slate-600 dark:text-slate-400">${S.acordo.jointDecisions}</span>
          <span class="text-slate-500 dark:text-slate-400 font-medium">${jointAgreed}/${jointTotal}</span>
        </div>
        <div class="acordo-progress-bar">
          <div class="acordo-progress-fill ${jointAgreed === jointTotal && jointTotal > 0 ? 'complete' : ''}" style="width: ${jointPct}%"></div>
        </div>
        <!-- Breakdown pills -->
        <div class="flex flex-wrap gap-2 mt-2">
          ${awaitsMe > 0 ? `
            <span class="text-xs px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300">
              <span class="inline-block w-1.5 h-1.5 rounded-full bg-orange-500 mr-1 align-middle"></span>
              ${awaitsMe} ${S.acordo.awaitsYou}
            </span>
          ` : ''}
          ${awaitsPartner > 0 ? `
            <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
              <span class="inline-block w-1.5 h-1.5 rounded-full bg-slate-400 mr-1 align-middle"></span>
              ${awaitsPartner} ${S.acordo.awaitsPartner}
            </span>
          ` : ''}
          ${undefinedCount > 0 ? `
            <span class="text-xs px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-500">
              ${undefinedCount} ${S.acordo.toDefine}
            </span>
          ` : ''}
        </div>
      </div>
    </div>
  `
}

// ============================================
// Summary Banner
// ============================================

function renderSummaryBanner(estado) {
  if (estado === 'certified') {
    return `
      <div class="acordo-certification-banner rounded-xl p-6 mt-6">
        <div class="flex items-center gap-3 mb-3">
          <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
          </svg>
          <h3 class="font-bold text-green-800 dark:text-green-300 text-lg">${S.acordo.certifiedSeal}</h3>
        </div>
        <p class="text-sm text-green-700 dark:text-green-400">${S.acordo.certificationDesc}</p>
        <button onclick="window.__openSummary()" class="btn btn-primary mt-4 w-full">
          ${S.acordo.viewPdf}
        </button>
      </div>
    `
  }

  if (estado === 'confirmed') {
    return `
      <div class="card bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-800 p-6 mt-6">
        <div class="flex items-center gap-3 mb-3">
          <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h3 class="font-bold text-green-800 dark:text-green-300">${S.acordo.statusConfirmed}</h3>
        </div>
        <p class="text-sm text-green-700 dark:text-green-400 mb-3">${S.acordo.nextStep}</p>
        <p class="text-xs text-green-600 dark:text-green-500 mb-4">${S.acordo.certificationDesc}</p>
        <div class="flex flex-col gap-2">
          <button onclick="window.__openSummary()" class="btn btn-primary w-full">
            ${S.acordo.viewPdf}
          </button>
          <button onclick="window.__openSummary()" class="btn btn-secondary w-full">
            ${S.acordo.uploadCertified}
          </button>
        </div>
      </div>
    `
  }

  // ready_to_sign
  return `
    <div class="card bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-800 p-6 mt-6">
      <div class="flex items-center gap-3 mb-3">
        <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <h3 class="font-bold text-blue-800 dark:text-blue-300">${S.acordo.acordoReady}</h3>
      </div>
      <p class="text-sm text-blue-700 dark:text-blue-400 mb-4">${S.acordo.acordoReadyDesc}</p>
      <button onclick="window.__openSummary()" class="btn btn-primary w-full">
        ${S.acordo.viewPdf}
      </button>
    </div>
  `
}

// ============================================
// Children View
// ============================================

function renderChildrenView() {
  const criancas = acordoData?.criancas || []
  const canImport = criancas.length === 0 // Show import if no children in acordo yet

  let html = ''

  // Back button
  html += `
    <button onclick="window.__backToEditor()" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-4 text-sm font-medium">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      ${S.common.back}
    </button>
  `

  html += `<h2 class="text-xl font-bold text-slate-900 dark:text-white mb-4">${S.acordo.children}</h2>`

  // Import prompt
  if (canImport) {
    html += `
      <div class="card bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-800 p-4 mb-4">
        <h3 class="font-semibold text-blue-800 dark:text-blue-300 mb-2">${S.acordo.importChildren}</h3>
        <p class="text-sm text-blue-700 dark:text-blue-400 mb-3">${S.acordo.importChildrenDesc}</p>
        <button onclick="window.__importChildren()" class="btn btn-primary text-sm" ${isSaving ? 'disabled' : ''}>
          ${isSaving ? `<span class="spinner"></span> ${S.common.processing}` : S.acordo.importButton}
        </button>
      </div>
    `
  }

  // Child cards
  if (criancas.length === 0) {
    html += EmptyState({
      icon: '<svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
      title: 'Sem crianças',
      message: 'Adicione as crianças ao acordo.',
    })
  } else {
    for (const child of criancas) {
      html += renderChildCard(child)
    }
  }

  // Add button
  html += `
    <button onclick="window.__addChild()" class="btn btn-primary w-full mt-4 flex items-center justify-center gap-2">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
      </svg>
      ${S.acordo.addChild}
    </button>
  `

  return html
}

function renderChildCard(child) {
  const required = ['nome', 'cc', 'nif', 'data_nascimento', 'naturalidade', 'cc_validade']
  const missing = required.filter(f => !child[f])
  const isComplete = missing.length === 0
  const initial = (child.nome || '?')[0].toUpperCase()
  const childId = child.id

  return `
    <div class="card p-4 mb-3">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center flex-shrink-0">
          <span class="text-blue-600 dark:text-blue-400 font-semibold">${initial}</span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-medium text-slate-900 dark:text-white truncate">${escapeHtml(child.nome || 'Sem nome')}</div>
          ${child.data_nascimento ? `<div class="text-sm text-slate-500 dark:text-slate-400">${formatDate(child.data_nascimento)}</div>` : ''}
        </div>
        ${isComplete
          ? `<span class="text-green-600 dark:text-green-400 flex-shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
            </span>`
          : `<span class="text-xs text-red-500 dark:text-red-400 flex-shrink-0">${missing.length} campos em falta</span>`
        }
        <button onclick="window.__editChild(${childId})" class="text-blue-600 dark:text-blue-400 p-1 flex-shrink-0">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
          </svg>
        </button>
      </div>
      ${!isComplete ? `
        <div class="mt-2 text-xs text-red-500 dark:text-red-400">
          Em falta: ${missing.map(f => getFieldLabel(f)).join(', ')}
        </div>
      ` : ''}
      ${child.certidao_path ? `
        <div class="mt-2 flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4"/>
          </svg>
          Certidão carregada
        </div>
      ` : ''}
    </div>
  `
}

// ============================================
// Section Helpers
// ============================================

function getSection(sectionIdx) {
  const template = acordoData?.template || {}
  const sections = template.sections || []
  const s = sections[sectionIdx]
  if (!s) return null
  return {
    ...s,
    _idx: sectionIdx,
    title: s.section_title || s.title || `Secção ${sectionIdx + 1}`,
    optional: s.optional_section || s.optional || false,
  }
}

function shouldShowField(field) {
  if (!field.condition) return true
  const match = field.condition.match(/^(\w+)\s*==\s*['"]([^'"]+)['"]$/)
  if (!match) return true
  const [, key, expected] = match
  const campos = acordoData?.campos || {}
  // Check server values first, then local values (just-proposed)
  const campo = campos[key] || campos[`${key}:1`] || campos[`${key}:2`]
  if (campo?.field_value) return campo.field_value === expected
  if (localValues[key]) return localValues[key] === expected
  return false
}

function getOptionLabel(field, value) {
  if (!field.options || !value) return escapeHtml(value || '')
  const opt = field.options.find(o => o.value === value)
  if (!opt) return escapeHtml(value)
  let label = opt.label || value
  // Replace parent name placeholders
  const acordo = acordoData?.acordo || {}
  label = label.replace(/Pai\/Mãe 1|Progenitor 1|Primeiro progenitor|primeiro progenitor/g, acordo.criador_nome || 'Progenitor 1')
  label = label.replace(/Pai\/Mãe 2|Progenitor 2|Segundo progenitor|segundo progenitor/g, acordo.parceiro_nome || 'Progenitor 2')
  return escapeHtml(label)
}

function renderFieldInput(field, fieldId, currentValue) {
  const value = escapeHtml(currentValue || field.default || '')
  const placeholder = escapeHtml(field.placeholder || '')
  const acordo = acordoData?.acordo || {}

  switch (field.type) {
    case 'select': {
      const options = (field.options || []).map(opt => {
        let label = opt.label
        label = label.replace(/Pai\/Mãe 1|Progenitor 1|Primeiro progenitor|primeiro progenitor/g, acordo.criador_nome || 'Progenitor 1')
        label = label.replace(/Pai\/Mãe 2|Progenitor 2|Segundo progenitor|segundo progenitor/g, acordo.parceiro_nome || 'Progenitor 2')
        const selected = opt.value === currentValue ? 'selected' : ''
        return `<option value="${escapeHtml(opt.value)}" ${selected}>${escapeHtml(label)}</option>`
      }).join('')
      return `
        <select id="${fieldId}" class="input">
          <option value="">Selecione uma opção</option>
          ${options}
        </select>
      `
    }
    case 'date':
      return `<input type="date" id="${fieldId}" class="input" value="${value}" />`
    case 'number':
      return `<input type="number" id="${fieldId}" class="input" value="${value}" placeholder="${placeholder}" />`
    case 'textarea':
      return `<textarea id="${fieldId}" class="input" rows="3" placeholder="${placeholder}">${value}</textarea>`
    case 'phone':
      return `<input type="tel" id="${fieldId}" class="input" value="${value}" placeholder="${placeholder || '+351 912 345 678'}" />`
    case 'email':
      return `<input type="email" id="${fieldId}" class="input" value="${value}" placeholder="${placeholder || 'email@exemplo.pt'}" />`
    case 'iban':
      return `<input type="text" id="${fieldId}" class="input" value="${value}" placeholder="${placeholder || 'PT50 ...'}" maxlength="25" />`
    case 'parent_input':
    case 'text':
    default:
      return `<input type="text" id="${fieldId}" class="input" value="${value}" placeholder="${placeholder}" />`
  }
}

// ============================================
// Joint Field Card
// ============================================

function renderJointFieldCard(fieldWithCampo, campoKeyOverride) {
  const { campo, key: fieldKey } = fieldWithCampo
  const field = fieldWithCampo
  const campoKey = campoKeyOverride || fieldWithCampo.campoKey || fieldKey
  const userId = String(getUser()?.id || '')
  const acordoId = acordoData?.acordo?.id

  // Skip info_text and repeater_input fields
  if (field.type === 'info_text' || field.type === 'repeater_input') return ''

  // Skip hidden conditional fields
  if (!shouldShowField(field)) return ''

  const hasValue = campo && campo.field_value && campo.field_value.trim()
  const isAgreed = campo && campo.parent_1_approved && campo.parent_2_approved
  const proposedByMe = campo && campo.proposed_by_id && String(campo.proposed_by_id) === userId
  const proposedByPartner = campo && campo.proposed_by_id && String(campo.proposed_by_id) !== userId
  const isPending = hasValue && !isAgreed

  // Determine state
  let state = 'por-definir'
  if (isAgreed) state = 'acordado'
  else if (isPending) state = 'pendente'

  // Field info text
  const infoHtml = field.info ? `
    <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">${escapeHtml(field.info)}</p>
  ` : ''

  // Badge
  let badgeHtml = ''
  if (state === 'acordado') {
    badgeHtml = `<span class="joint-field-badge acordado">${S.acordo.acordado}</span>`
  } else if (state === 'pendente') {
    badgeHtml = proposedByMe
      ? `<span class="joint-field-badge pendente">${S.acordo.aguardaParceiro}</span>`
      : `<span class="joint-field-badge pendente">${S.acordo.aguardaVoce}</span>`
  } else {
    badgeHtml = `<span class="joint-field-badge por-definir">${S.acordo.porDefinir}</span>`
  }

  let bodyHtml = ''

  if (state === 'acordado') {
    // ACORDADO state - green tinted value box with checkmarks
    const displayValue = field.type === 'select' ? getOptionLabel(field, campo.field_value) : escapeHtml(campo.field_value)
    bodyHtml = `
      <div class="p-3 rounded-lg bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-800 mt-3">
        <p class="text-green-800 dark:text-green-300 font-medium">${displayValue}</p>
      </div>
      <div class="flex items-center gap-4 mt-3">
        <div class="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
          Você
        </div>
        <div class="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
          Parceiro
        </div>
      </div>
    `
  } else if (state === 'pendente') {
    // PENDENTE state
    const displayValue = field.type === 'select' ? getOptionLabel(field, campo.field_value) : escapeHtml(campo.field_value)
    const notaHtml = campo.nota_proposta ? `
      <p class="text-sm text-slate-500 dark:text-slate-400 italic mt-2">"${escapeHtml(campo.nota_proposta)}"</p>
    ` : ''

    if (proposedByMe) {
      // I proposed, waiting for partner
      bodyHtml = `
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 mt-3">
          <p class="text-slate-800 dark:text-slate-200 font-medium">${displayValue}</p>
        </div>
        ${notaHtml}
        <div class="flex items-center gap-2 mt-3 text-sm text-orange-600 dark:text-orange-400">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          ${S.acordo.awaitsPartnerApproval}
        </div>
      `
    } else {
      // Partner proposed, I need to respond (or proposed_by_id is null -> fallback)
      bodyHtml = `
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 mt-3">
          <p class="text-slate-800 dark:text-slate-200 font-medium">${displayValue}</p>
        </div>
        ${notaHtml}
        <div class="flex flex-wrap gap-2 mt-3">
          <button onclick="window.__approveField('${escapeHtml(campoKey)}')" class="btn btn-primary text-sm flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            ${S.acordo.approve}
          </button>
          <button onclick="window.__showCounterProposal('${escapeHtml(campoKey)}', ${field._idx != null ? field._idx : 'null'})" class="btn btn-secondary text-sm">
            ${S.acordo.counterPropose}
          </button>
        </div>
      `
    }
  } else {
    // POR DEFINIR state - show input for proposing
    const fieldId = `joint-field-${campoKey.replace(/[^a-zA-Z0-9]/g, '-')}`
    bodyHtml = `
      <div class="mt-3 space-y-3">
        <div>
          ${renderFieldInput(field, fieldId, campo?.field_value || field.default || '')}
        </div>
        <div>
          <label class="label text-xs">${S.acordo.proposalNote}</label>
          <textarea id="${fieldId}-nota" class="input" rows="2" placeholder="Explique a sua proposta (opcional)"></textarea>
        </div>
        <button onclick="window.__proposeField('${escapeHtml(campoKey)}', '${fieldId}')" class="btn btn-primary w-full text-sm">
          ${S.acordo.proposeValue}
        </button>
      </div>
    `
  }

  return `
    <div class="joint-field-card ${state}">
      <div class="flex items-start justify-between gap-2">
        <div class="flex-1">
          <h4 class="font-medium text-slate-900 dark:text-white text-sm">${escapeHtml(field.label || fieldKey)}</h4>
          ${infoHtml}
        </div>
        ${badgeHtml}
      </div>
      ${bodyHtml}
    </div>
  `
}

// ============================================
// Section View
// ============================================

function renderSectionView() {
  const section = getSection(currentSection)
  if (!section || !acordoData) {
    return `
      <button onclick="window.__backToEditor()" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-4 text-sm font-medium">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        ${S.common.back}
      </button>
      <div class="card p-8 text-center">
        <p class="text-slate-500 dark:text-slate-400">${S.acordo.errorLoading}</p>
      </div>
    `
  }

  const campos = acordoData.campos || {}
  const acordo = acordoData.acordo || {}
  const userId = String(getUser()?.id || '')
  const myIdx = myParentIndex
  const partnerIdx = myIdx === 1 ? 2 : 1

  // Categorize fields
  const myFields = []
  const partnerFields = []
  const jointFields = []

  for (const field of (section.fields || [])) {
    // Skip info_text and repeater_input
    if (field.type === 'info_text' || field.type === 'repeater_input') continue

    const editableBy = field.editable_by
    if (editableBy === `parent_${myIdx}`) {
      // My personal field
      const parentNum = field.parent || myIdx
      const campoKey = `${field.key}:${parentNum}`
      myFields.push({ ...field, campo: campos[campoKey] || null, campoKey })
    } else if (editableBy === `parent_${partnerIdx}`) {
      // Partner's personal field
      const parentNum = field.parent || partnerIdx
      const campoKey = `${field.key}:${parentNum}`
      partnerFields.push({ ...field, campo: campos[campoKey] || null, campoKey })
    } else if (editableBy === 'joint') {
      const campoKey = field.key
      jointFields.push({ ...field, campo: campos[campoKey] || null, campoKey })
    }
  }

  let html = ''

  // Back button
  html += `
    <button onclick="window.__backToEditor()" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-4 text-sm font-medium">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      ${S.common.back}
    </button>
  `

  // Section title
  html += `<h2 class="text-xl font-bold text-slate-900 dark:text-white mb-2">${escapeHtml(section.title)}</h2>`
  if (section.info) {
    html += `<p class="text-sm text-slate-500 dark:text-slate-400 mb-6">${escapeHtml(section.info)}</p>`
  }

  // ---- MY PERSONAL FIELDS ----
  if (myFields.length > 0) {
    html += `
      <div class="mb-6">
        <div class="form-section">
          <div class="form-section-title mb-4">${S.acordo.yourData}</div>
          <div class="space-y-4" id="personal-fields-${currentSection}">
    `

    for (const f of myFields) {
      const fieldId = `personal-${f.campoKey.replace(/[^a-zA-Z0-9]/g, '-')}`
      const currentValue = f.campo?.field_value || ''
      html += `
        <div>
          <label class="label">${escapeHtml(f.label || f.key)}</label>
          ${renderFieldInput(f, fieldId, currentValue)}
        </div>
      `
    }

    html += `
          </div>
          <button onclick="window.__savePersonalFields(${currentSection})" class="btn btn-primary w-full mt-4" ${isSaving ? 'disabled' : ''}>
            ${isSaving ? `<span class="spinner"></span> ${S.acordo.saving}` : S.acordo.save}
          </button>
        </div>
      </div>
    `
  }

  // ---- PARTNER'S LOCKED FIELDS ----
  if (partnerFields.length > 0) {
    html += `
      <div class="mb-6">
        <div class="form-section" style="background: #F1F5F9;">
          <div class="form-section-title mb-4 flex items-center gap-2">
            <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
            </svg>
            ${S.acordo.partnerData}
          </div>
          <div class="space-y-3">
    `

    for (const f of partnerFields) {
      const hasValue = f.campo?.field_value && f.campo.field_value.trim()
      const displayValue = hasValue
        ? (f.type === 'select' ? getOptionLabel(f, f.campo.field_value) : escapeHtml(f.campo.field_value))
        : `<span class="text-slate-400 italic">${S.acordo.awaitingPartner}</span>`

      html += `
        <div class="p-3 rounded-lg bg-white/60 dark:bg-slate-800/60">
          <div class="text-xs text-slate-400 dark:text-slate-500 mb-1">${escapeHtml(f.label || f.key)}</div>
          <div class="text-slate-700 dark:text-slate-300 text-sm">${displayValue}</div>
        </div>
      `
    }

    html += `
          </div>
        </div>
      </div>
    `
  }

  // ---- JOINT DECISION FIELDS ----
  if (jointFields.length > 0) {
    html += `
      <div class="mb-6">
        <div class="form-section-title mb-4">${S.acordo.jointDecisions}</div>
        <div class="space-y-3">
    `

    for (const f of jointFields) {
      html += renderJointFieldCard(f)
    }

    html += `
        </div>
      </div>
    `
  }

  return html
}

// ============================================
// Child Decisions View
// ============================================

function renderChildDecisionsView() {
  const section = getSection(currentSection)
  const criancas = acordoData?.criancas || []
  const campos = acordoData?.campos || {}

  let html = ''

  // Back button
  html += `
    <button onclick="window.__backToEditor()" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-4 text-sm font-medium">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      ${S.common.back}
    </button>
  `

  if (!section) {
    html += `<div class="card p-8 text-center"><p class="text-slate-500">${S.acordo.errorLoading}</p></div>`
    return html
  }

  html += `<h2 class="text-xl font-bold text-slate-900 dark:text-white mb-2">${escapeHtml(section.title)}</h2>`
  if (section.info) {
    html += `<p class="text-sm text-slate-500 dark:text-slate-400 mb-6">${escapeHtml(section.info)}</p>`
  }

  if (criancas.length === 0) {
    html += EmptyState({
      icon: '<svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
      title: 'Sem crianças',
      message: 'Adicione crianças ao acordo para definir as decisões por criança.',
    })
    return html
  }

  // For each child, render a card with joint fields
  for (const child of criancas) {
    const childName = child.nome || 'Criança'
    const initial = childName[0].toUpperCase()

    html += `
      <div class="card p-5 mb-4">
        <div class="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100 dark:border-slate-700">
          <div class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <span class="text-blue-600 dark:text-blue-400 font-semibold text-sm">${initial}</span>
          </div>
          <h3 class="font-bold text-slate-900 dark:text-white">${escapeHtml(childName)}</h3>
        </div>
        <div class="space-y-3">
    `

    for (const field of (section.fields || [])) {
      if (field.type === 'info_text' || field.type === 'repeater_input') continue
      if (field.editable_by !== 'joint') continue

      // Compound key: field.key:child:childId
      const compoundKey = `${field.key}:child:${child.id}`
      const campo = campos[compoundKey] || null
      const fieldWithCampo = { ...field, campo, campoKey: compoundKey }
      html += renderJointFieldCard(fieldWithCampo, compoundKey)
    }

    html += `
        </div>
      </div>
    `
  }

  return html
}

// ============================================
// Summary View
// ============================================

function renderSummaryView() {
  const acordo = acordoData?.acordo || {}
  const estado = acordo.status || acordo.estado || 'draft'
  const userId = String(getUser()?.id || '')
  const acordoId = acordo.id

  let html = ''

  // Back button
  html += `
    <button onclick="window.__backToEditor()" class="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-4 text-sm font-medium">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      ${S.common.back}
    </button>
  `

  if (estado === 'certified') {
    // ---- CERTIFIED STATE ----
    html += `
      <div class="acordo-certification-banner rounded-xl p-6 mb-6">
        <div class="flex items-center gap-3 mb-4">
          <svg class="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
          </svg>
          <div>
            <h2 class="text-xl font-bold text-green-800 dark:text-green-300">${S.acordo.certifiedSeal}</h2>
            ${acordo.data_homologacao ? `<p class="text-sm text-green-600 dark:text-green-500">Homologado em: ${formatDate(acordo.data_homologacao)}</p>` : ''}
          </div>
        </div>
      </div>
    `

    // View generated PDF
    html += `
      <div class="card p-5 mb-4">
        <h3 class="font-semibold text-slate-900 dark:text-white mb-3">Acordo Gerado</h3>
        <div class="flex flex-col gap-2">
          <button onclick="window.__viewGeneratedPdf()" class="btn btn-primary w-full">
            ${S.acordo.viewPdf}
          </button>
          <button onclick="window.__printPdf()" class="btn btn-secondary w-full">
            ${S.acordo.print}
          </button>
        </div>
      </div>
    `

    // View certified document
    if (acordo.acordo_certificado_path) {
      html += `
        <div class="card p-5 mb-4">
          <h3 class="font-semibold text-slate-900 dark:text-white mb-3">Documento Certificado</h3>
          <button onclick="window.__viewCertifiedDoc()" class="btn btn-secondary w-full">
            Ver Documento Certificado
          </button>
        </div>
      `
    }

  } else if (estado === 'confirmed') {
    // ---- CONFIRMED STATE ----
    html += `
      <div class="card bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-800 p-6 mb-6">
        <div class="flex items-center gap-3 mb-3">
          <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h2 class="text-xl font-bold text-green-800 dark:text-green-300">${S.acordo.statusConfirmed}</h2>
        </div>
        ${renderConfirmationStatus(acordo)}
      </div>
    `

    // View/print PDF
    html += `
      <div class="card p-5 mb-4">
        <h3 class="font-semibold text-slate-900 dark:text-white mb-3">${S.acordo.viewPdf}</h3>
        <div class="flex flex-col gap-2">
          <button onclick="window.__viewGeneratedPdf()" class="btn btn-primary w-full">
            ${S.acordo.viewPdf}
          </button>
          <button onclick="window.__printPdf()" class="btn btn-secondary w-full">
            ${S.acordo.print}
          </button>
          <button onclick="window.__savePdf()" class="btn btn-secondary w-full">
            ${S.acordo.savePdf}
          </button>
        </div>
      </div>
    `

    // Next step: certification
    html += `
      <div class="card bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-800 p-5 mb-4">
        <h3 class="font-semibold text-blue-800 dark:text-blue-300 mb-2">${S.acordo.nextStep}</h3>
        <p class="text-sm text-blue-700 dark:text-blue-400 mb-4">${S.acordo.certificationDesc}</p>
      </div>
    `

    // Upload certified document
    html += `
      <div class="card p-5 mb-4">
        <h3 class="font-semibold text-slate-900 dark:text-white mb-3">${S.acordo.uploadCertified}</h3>
        ${FileUpload({ id: 'certified-doc-file', accept: '.pdf,.jpg,.jpeg,.png', maxSize: 10 * 1024 * 1024, label: 'Documento certificado' })}
        <div class="mt-3">
          ${DateInput({ name: 'certified-doc-date', label: S.acordo.homologationDate, required: true })}
        </div>
        <button onclick="window.__uploadCertified()" class="btn btn-primary w-full mt-4" ${isSaving ? 'disabled' : ''}>
          ${isSaving ? `<span class="spinner"></span> ${S.common.processing}` : S.acordo.uploadCertified}
        </button>
      </div>
    `

  } else {
    // ---- READY TO SIGN STATE ----
    html += `
      <div class="card bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-800 p-6 mb-6">
        <div class="flex items-center gap-3 mb-3">
          <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h2 class="text-xl font-bold text-blue-800 dark:text-blue-300">${S.acordo.acordoReady}</h2>
        </div>
        <p class="text-sm text-blue-700 dark:text-blue-400 mb-4">${S.acordo.acordoReadyDesc}</p>
        ${renderConfirmationStatus(acordo)}
      </div>
    `

    // View/print PDF
    html += `
      <div class="card p-5 mb-4">
        <div class="flex flex-col gap-2">
          <button onclick="window.__viewGeneratedPdf()" class="btn btn-primary w-full">
            ${S.acordo.viewPdf}
          </button>
          <button onclick="window.__printPdf()" class="btn btn-secondary w-full">
            ${S.acordo.print}
          </button>
          <button onclick="window.__savePdf()" class="btn btn-secondary w-full">
            ${S.acordo.savePdf}
          </button>
        </div>
      </div>
    `

    // Confirm button (only if I haven't confirmed yet)
    const myConfirmed = myParentIndex === 1 ? acordo.parent_1_confirmed_at : acordo.parent_2_confirmed_at
    if (!myConfirmed) {
      html += `
        <div class="card p-5 mb-4">
          <p class="text-sm text-slate-600 dark:text-slate-400 mb-4">${S.acordo.confirmAcordoDesc}</p>
          <button onclick="window.__confirmAcordo()" class="btn btn-primary w-full" ${isSaving ? 'disabled' : ''}>
            ${isSaving ? `<span class="spinner"></span> ${S.common.processing}` : S.acordo.confirmAcordo}
          </button>
        </div>
      `
    }
  }

  return html
}

function renderConfirmationStatus(acordo) {
  const criadorNome = acordo.criador_nome || 'Progenitor 1'
  const parceiroNome = acordo.parceiro_nome || 'Progenitor 2'
  const p1Confirmed = acordo.parent_1_confirmed_at
  const p2Confirmed = acordo.parent_2_confirmed_at

  return `
    <div class="space-y-2 mt-3">
      <div class="flex items-center gap-2 text-sm">
        ${p1Confirmed
          ? `<svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            <span class="text-green-700 dark:text-green-400">${escapeHtml(criadorNome)} - confirmado ${formatDate(p1Confirmed)}</span>`
          : `<svg class="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span class="text-slate-500 dark:text-slate-400">${escapeHtml(criadorNome)} - aguarda confirmação</span>`
        }
      </div>
      <div class="flex items-center gap-2 text-sm">
        ${p2Confirmed
          ? `<svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
            </svg>
            <span class="text-green-700 dark:text-green-400">${escapeHtml(parceiroNome)} - confirmado ${formatDate(p2Confirmed)}</span>`
          : `<svg class="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span class="text-slate-500 dark:text-slate-400">${escapeHtml(parceiroNome)} - aguarda confirmação</span>`
        }
      </div>
    </div>
  `
}

// ============================================
// PDF Generation (Client-Side)
// ============================================

function generateAcordoHtml() {
  if (!acordoData) return '<p>Sem dados</p>'

  const template = acordoData.template || {}
  const campos = acordoData.campos || {}
  const criancas = acordoData.criancas || []
  const acordo = acordoData.acordo || {}

  let body = template.body_template || template.document_template || ''
  if (!body) return '<p>Template não encontrado</p>'

  // Build values map from campos
  const values = {}
  for (const [key, campo] of Object.entries(campos)) {
    if (campo && campo.field_value) {
      values[key] = campo.field_value
    }
  }

  // Helper: find field definition in template
  function findFieldDef(fieldKey) {
    for (const section of (template.sections || [])) {
      for (const field of (section.fields || [])) {
        if (field.key === fieldKey) return field
      }
    }
    return null
  }

  // Helper: get option label for a field
  function getOptLabel(fieldKey, value) {
    // Check with parent index first
    const keyParts = fieldKey.split(':')
    const baseKey = keyParts[0]
    const fieldDef = findFieldDef(baseKey)
    if (fieldDef && fieldDef.options) {
      const opt = fieldDef.options.find(o => o.value === value)
      if (opt) {
        let label = opt.label
        label = label.replace(/Progenitor 1|primeiro progenitor/g, acordo.criador_nome || 'Progenitor 1')
        label = label.replace(/Progenitor 2|segundo progenitor/g, acordo.parceiro_nome || 'Progenitor 2')
        return label
      }
    }
    return value
  }

  // 1. Process [LIST_START:children_list]...[LIST_END] repeaters
  body = body.replace(/\[LIST_START:children_list\]([\s\S]*?)\[LIST_END\]/g, (match, block) => {
    if (criancas.length === 0) return ''
    return criancas.map(child => {
      let childBlock = block
      // Replace child field placeholders
      childBlock = childBlock.replace(/\[name\]/g, child.nome || '')
      childBlock = childBlock.replace(/\[naturalidade\]/g, child.naturalidade || '')
      childBlock = childBlock.replace(/\[cc\]/g, child.cc || '')
      childBlock = childBlock.replace(/\[cc_validade\]/g, child.cc_validade ? formatDate(child.cc_validade) : '')
      childBlock = childBlock.replace(/\[nif\]/g, child.nif || '')
      childBlock = childBlock.replace(/\[data_nascimento\]/g, child.data_nascimento ? formatDate(child.data_nascimento) : '')
      childBlock = childBlock.replace(/\[id\]/g, String(child.id || ''))

      // Replace per-child campo references [field_key:child:[id].label]
      childBlock = childBlock.replace(/\[(\w+):child:\[id\]\.label\]/g, (m, fk) => {
        const compoundKey = `${fk}:child:${child.id}`
        const val = values[compoundKey] || ''
        return getOptLabel(fk, val)
      })
      childBlock = childBlock.replace(/\[(\w+):child:\[id\]\]/g, (m, fk) => {
        const compoundKey = `${fk}:child:${child.id}`
        return values[compoundKey] || ''
      })

      return childBlock
    }).join('\n')
  })

  // 2. Replace [key:parent.label] placeholders (select option labels)
  body = body.replace(/\[(\w+):(\d+)\.label\]/g, (match, key, parent) => {
    const campoKey = `${key}:${parent}`
    const val = values[campoKey] || ''
    return getOptLabel(key, val)
  })

  // 3. Replace [key.label] placeholders (joint select option labels)
  body = body.replace(/\[(\w+)\.label\]/g, (match, key) => {
    const val = values[key] || ''
    return getOptLabel(key, val)
  })

  // 4. Process [100 - field_name] arithmetic
  body = body.replace(/\[100\s*-\s*(\w+)\]/g, (match, key) => {
    const val = values[key] || '50'
    const num = parseFloat(val)
    return isNaN(num) ? match : String(100 - num)
  })

  // 5. Process [IF field == 'value']...[ELSE]...[ENDIF] conditionals (iterative)
  // Use innermost-first matching: content must NOT contain nested [IF], [ENDIF], or [ELSE]
  // This ensures nested conditionals are resolved from inside out across passes
  const noNest = '(?:(?!\\[IF\\s)(?!\\[ENDIF\\])(?!\\[ELSE\\])[\\s\\S])*?'
  const reEqElse = new RegExp(`\\[IF\\s+(\\w+)\\s*==\\s*'([^']*)'\\](${noNest})\\[ELSE\\](${noNest})\\[ENDIF\\]`, 'g')
  const reEqOnly = new RegExp(`\\[IF\\s+(\\w+)\\s*==\\s*'([^']*)'\\](${noNest})\\[ENDIF\\]`, 'g')
  const reNeElse = new RegExp(`\\[IF\\s+(\\w+)\\s*!=\\s*''\\](${noNest})\\[ELSE\\](${noNest})\\[ENDIF\\]`, 'g')
  const reNeOnly = new RegExp(`\\[IF\\s+(\\w+)\\s*!=\\s*''\\](${noNest})\\[ENDIF\\]`, 'g')

  for (let pass = 0; pass < 20; pass++) {
    const before = body
    // Handle IF...ELSE...ENDIF
    body = body.replace(reEqElse, (match, key, expected, ifBlock, elseBlock) => {
      const val = values[key] || ''
      return val === expected ? ifBlock : elseBlock
    })
    // Handle IF...ENDIF (no ELSE)
    body = body.replace(reEqOnly, (match, key, expected, ifBlock) => {
      const val = values[key] || ''
      return val === expected ? ifBlock : ''
    })
    // Handle IF field != '' (non-empty check)
    body = body.replace(reNeElse, (match, key, ifBlock, elseBlock) => {
      const val = values[key] || ''
      return val.trim() ? ifBlock : elseBlock
    })
    body = body.replace(reNeOnly, (match, key, ifBlock) => {
      const val = values[key] || ''
      return val.trim() ? ifBlock : ''
    })
    if (body === before) break
  }

  // 6. Replace [key:parent] placeholders (personal fields)
  body = body.replace(/\[(\w+):(\d+)\]/g, (match, key, parent) => {
    const campoKey = `${key}:${parent}`
    return values[campoKey] || match
  })

  // 7. Replace [key] placeholders (joint fields)
  body = body.replace(/\[(\w+)\]/g, (match, key) => {
    return values[key] || match
  })

  // 8. Convert markdown to simple HTML
  let htmlBody = body
    // Headers
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // Lists
    .replace(/^([a-z]\)) (.*$)/gm, '<li class="alpha">$2</li>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    // Horizontal rules
    .replace(/^---$/gm, '<hr>')
    // Paragraphs (double newlines)
    .replace(/\n\n/g, '</p><p>')
    // Line breaks
    .replace(/\n/g, '<br>')

  // Wrap in paragraphs
  htmlBody = '<p>' + htmlBody + '</p>'
  // Clean up empty paragraphs
  htmlBody = htmlBody.replace(/<p>\s*<\/p>/g, '')
  // Fix list wrapping
  htmlBody = htmlBody.replace(/(<li[^>]*>.*?<\/li>(\s*<br>)?)+/g, (m) => `<ul>${m.replace(/<br>/g, '')}</ul>`)

  // 9. Wrap in full HTML document
  const fullHtml = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Acordo Parental - Elios</title>
  <style>
    @page { margin: 2cm; }
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      font-size: 12pt;
      line-height: 1.6;
      color: #1a1a1a;
      max-width: 800px;
      margin: 0 auto;
      padding: 2cm;
    }
    h1 { font-size: 16pt; text-align: center; margin: 1.5em 0 1em; color: #0F172A; }
    h2 { font-size: 14pt; margin: 1.5em 0 0.5em; color: #1E293B; border-bottom: 1px solid #CBD5E1; padding-bottom: 0.3em; }
    h3 { font-size: 12pt; margin: 1em 0 0.5em; color: #334155; font-style: italic; }
    p { margin: 0.5em 0; text-align: justify; }
    strong { color: #0F172A; }
    ul { padding-left: 1.5em; margin: 0.5em 0; }
    li { margin: 0.25em 0; }
    li.alpha { list-style-type: lower-alpha; }
    hr { border: none; border-top: 2px solid #1E293B; margin: 2em 0; }
    .footer { margin-top: 3em; text-align: center; font-size: 9pt; color: #94A3B8; }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  ${htmlBody}
  <div class="footer">
    <p>Documento gerado pela plataforma Elios - app.elios.pt</p>
    <p>Gerado em: ${new Date().toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  </div>
</body>
</html>`

  return fullHtml
}

// ============================================
// Counter-Proposal Modal
// ============================================

function showCounterProposalModal(campoKey, fieldIdx) {
  const campos = acordoData?.campos || {}
  const campo = campos[campoKey]
  const currentValue = campo?.field_value || ''

  // Find field definition
  const template = acordoData?.template || {}
  let fieldDef = null
  const baseKey = campoKey.split(':child:')[0].split(':')[0]
  for (const section of (template.sections || [])) {
    for (const field of (section.fields || [])) {
      if (field.key === baseKey) {
        fieldDef = field
        break
      }
    }
    if (fieldDef) break
  }

  if (!fieldDef) return

  const displayValue = fieldDef.type === 'select' ? getOptionLabel(fieldDef, currentValue) : escapeHtml(currentValue)
  const fieldId = `counter-${campoKey.replace(/[^a-zA-Z0-9]/g, '-')}`

  const modalContent = `
    <div class="space-y-4 p-4">
      <div>
        <label class="label text-xs">${S.acordo.currentValue}</label>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600">
          <p class="text-slate-700 dark:text-slate-300">${displayValue}</p>
        </div>
      </div>
      <div>
        <label class="label">${S.acordo.newValue}</label>
        ${renderFieldInput(fieldDef, fieldId, '')}
      </div>
      <div>
        <label class="label text-xs">${S.acordo.counterNote}</label>
        <textarea id="${fieldId}-nota" class="input" rows="3" placeholder="Explique a razão da contraproposta (opcional)"></textarea>
      </div>
    </div>
  `

  const modalHtml = Modal({
    id: 'counter-proposal-modal',
    title: S.acordo.counterTitle,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('counter-proposal-modal')" },
      { text: S.acordo.submitCounter, variant: 'primary', onclick: `window.__submitCounterProposal('${escapeHtml(campoKey)}', '${fieldId}')` },
    ]
  })

  const existing = document.getElementById('counter-proposal-modal')
  if (existing) existing.remove()

  const wrapper = document.createElement('div')
  wrapper.innerHTML = modalHtml
  document.body.appendChild(wrapper.firstElementChild)

  showModal('counter-proposal-modal')
}

// ============================================
// Action Handlers for Section Views
// ============================================

async function savePersonalFields(sectionIdx) {
  const section = getSection(sectionIdx)
  if (!section || !acordoData) return

  const acordoId = acordoData.acordo?.id
  if (!acordoId) return

  const myIdx = myParentIndex
  const myFields = (section.fields || []).filter(f => {
    if (f.type === 'info_text' || f.type === 'repeater_input') return false
    return f.editable_by === `parent_${myIdx}`
  })

  if (myFields.length === 0) return

  isSaving = true
  renderContent()

  try {
    for (const field of myFields) {
      const parentNum = field.parent || myIdx
      const campoKey = `${field.key}:${parentNum}`
      const fieldId = `personal-${campoKey.replace(/[^a-zA-Z0-9]/g, '-')}`
      const el = document.getElementById(fieldId)
      const value = el?.value?.trim() || ''

      await updateAcordoField(acordoId, campoKey, value)
    }

    // Reload data
    const result = await getAcordo(acordoId)
    if (result.success) {
      acordoData = result
      myParentIndex = result.my_parent_index
    }
  } catch (e) {
    console.error('Error saving personal fields:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
  renderContent()
}

async function handleProposeField(campoKey, fieldId) {
  const acordoId = acordoData?.acordo?.id
  if (!acordoId) return

  const el = document.getElementById(fieldId)
  const value = el?.value?.trim()
  if (!value) {
    alert(S.acordo.allFieldsRequired)
    return
  }

  const notaEl = document.getElementById(`${fieldId}-nota`)
  const nota = notaEl?.value?.trim() || ''

  isSaving = true
  renderContent()

  try {
    const result = await proposeJointField(acordoId, campoKey, value, nota)
    if (result.success) {
      // Store locally for conditional field visibility
      const baseKey = campoKey.split(':child:')[0]
      localValues[baseKey] = value

      // Reload data
      const reloadResult = await getAcordo(acordoId)
      if (reloadResult.success) {
        acordoData = reloadResult
        myParentIndex = reloadResult.my_parent_index
      }
    } else {
      alert(result.error || S.acordo.errorProposing)
    }
  } catch (e) {
    console.error('Error proposing field:', e)
    alert(S.acordo.errorProposing)
  }

  isSaving = false
  renderContent()
}

async function handleApproveField(campoKey) {
  const acordoId = acordoData?.acordo?.id
  if (!acordoId) return

  isSaving = true
  renderContent()

  try {
    const result = await approveJointField(acordoId, campoKey)
    if (result.success) {
      // Reload data
      const reloadResult = await getAcordo(acordoId)
      if (reloadResult.success) {
        acordoData = reloadResult
        myParentIndex = reloadResult.my_parent_index
      }
    } else {
      alert(result.error || S.acordo.errorSaving)
    }
  } catch (e) {
    console.error('Error approving field:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
  renderContent()
}

async function handleSubmitCounterProposal(campoKey, fieldId) {
  const acordoId = acordoData?.acordo?.id
  if (!acordoId) return

  const el = document.getElementById(fieldId)
  const value = el?.value?.trim()
  if (!value) {
    alert(S.acordo.allFieldsRequired)
    return
  }

  const notaEl = document.getElementById(`${fieldId}-nota`)
  const nota = notaEl?.value?.trim() || ''

  hideModal('counter-proposal-modal')
  isSaving = true
  renderContent()

  try {
    const result = await counterProposeField(acordoId, campoKey, value, nota)
    if (result.success) {
      const baseKey = campoKey.split(':child:')[0]
      localValues[baseKey] = value

      const reloadResult = await getAcordo(acordoId)
      if (reloadResult.success) {
        acordoData = reloadResult
        myParentIndex = reloadResult.my_parent_index
      }
    } else {
      alert(result.error || S.acordo.errorProposing)
    }
  } catch (e) {
    console.error('Error counter-proposing:', e)
    alert(S.acordo.errorProposing)
  }

  isSaving = false
  renderContent()
}

async function handleConfirmAcordo() {
  const acordoId = acordoData?.acordo?.id
  if (!acordoId) return

  showConfirm({
    title: S.acordo.confirmAcordo,
    message: S.acordo.confirmAcordoDesc,
    confirmText: S.acordo.confirmAcordo,
    confirmVariant: 'primary',
    onConfirm: async () => {
      isSaving = true
      renderContent()

      try {
        const result = await confirmAcordo(acordoId)
        if (result.success) {
          const reloadResult = await getAcordo(acordoId)
          if (reloadResult.success) {
            acordoData = reloadResult
            myParentIndex = reloadResult.my_parent_index
          }
        } else {
          alert(result.error || S.acordo.errorSaving)
        }
      } catch (e) {
        console.error('Error confirming acordo:', e)
        alert(S.acordo.errorSaving)
      }

      isSaving = false
      renderContent()
    }
  })
}

function handleViewGeneratedPdf() {
  try {
    const html = generateAcordoHtml()
    const blob = new Blob([html], { type: 'text/html' })
    window.open(URL.createObjectURL(blob), '_blank')
  } catch (e) {
    console.error('Error generating PDF:', e)
    alert(S.acordo.errorLoading)
  }
}

function handlePrintPdf() {
  try {
    const html = generateAcordoHtml()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank')
    if (win) {
      win.addEventListener('load', () => {
        win.print()
      })
    }
  } catch (e) {
    console.error('Error printing:', e)
    alert(S.acordo.errorLoading)
  }
}

async function handleSavePdf() {
  const acordoId = acordoData?.acordo?.id
  if (!acordoId) return

  isSaving = true
  renderContent()

  try {
    const html = generateAcordoHtml()
    const result = await saveAcordoPdf(acordoId, html)
    if (result.success) {
      alert('PDF guardado com sucesso.')
    } else {
      alert(result.error || S.acordo.errorSaving)
    }
  } catch (e) {
    console.error('Error saving PDF:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
  renderContent()
}

async function handleUploadCertified() {
  const acordoId = acordoData?.acordo?.id
  if (!acordoId) return

  const file = getSelectedFile('certified-doc-file')
  if (!file) {
    alert('Selecione um ficheiro')
    return
  }

  const dateInput = document.getElementById('certified-doc-date')
  const date = dateInput?.value || ''
  if (!date) {
    alert('Indique a data de homologação')
    return
  }

  isSaving = true
  renderContent()

  try {
    const result = await uploadAcordoCertificado(acordoId, file, date)
    if (result.success) {
      const reloadResult = await getAcordo(acordoId)
      if (reloadResult.success) {
        acordoData = reloadResult
        myParentIndex = reloadResult.my_parent_index
      }
      // Also reload status
      await loadAcordoStatus()
      currentView = 'summary'
    } else {
      alert(result.error || S.acordo.errorSaving)
    }
  } catch (e) {
    console.error('Error uploading certified doc:', e)
    alert(S.acordo.errorSaving)
  }

  isSaving = false
  renderContent()
}

function handleViewCertifiedDoc() {
  const acordo = acordoData?.acordo
  if (!acordo) return
  const acordoId = acordo.id
  if (acordo.acordo_certificado_path) {
    viewAcordoFile('acordo_certificado', acordo.acordo_certificado_nome || 'acordo_certificado.pdf', acordoId)
  }
}

// ============================================
// Main Render & Global Handlers
// ============================================

export function renderAcordo() {
  // Attach global handlers
  window.__loadFullAcordo = loadFullAcordo
  window.__handleCreateAcordo = handleCreateAcordo
  window.__handleUploadExisting = handleUploadExisting
  window.__handleCancelAcordo = handleCancelAcordo
  window.__deleteExistingAcordo = handleDeleteExisting

  window.__viewExistingAcordo = () => {
    if (existingAcordo?.file_path || existingAcordo?.file_name) {
      viewAcordoFile('acordo_existente', existingAcordo.file_path || existingAcordo.file_name)
    }
  }
  window.__viewCertifiedAcordo = () => {
    const acordoId = acordoStatus?.certified_acordo_id
    if (acordoId) {
      viewAcordoFile('acordo_certificado', 'acordo_certificado.pdf', acordoId)
    }
  }

  window.__openSection = (sectionIdx) => {
    currentSection = sectionIdx
    currentView = 'section'
    renderContent()
  }
  window.__openChildren = () => {
    currentView = 'children'
    renderContent()
  }
  window.__openChildDecisions = (sectionIdx) => {
    currentSection = sectionIdx
    currentView = 'child_decisions'
    renderContent()
  }
  window.__openSummary = () => {
    currentView = 'summary'
    renderContent()
  }
  window.__backToEditor = () => {
    currentView = 'editor'
    renderContent()
  }
  window.__backToStatus = () => {
    currentView = 'status'
    renderContent()
  }

  // Children handlers
  window.__addChild = () => showAddChildModal()
  window.__editChild = (childId) => showEditChildModal(childId)
  window.__submitAddChild = submitAddChild
  window.__submitEditChild = submitEditChild
  window.__deleteChild = deleteChild
  window.__importChildren = importChildren

  // Section view handlers
  window.__savePersonalFields = (sectionIdx) => savePersonalFields(sectionIdx)
  window.__proposeField = (campoKey, fieldId) => handleProposeField(campoKey, fieldId)
  window.__approveField = (campoKey) => handleApproveField(campoKey)
  window.__showCounterProposal = (campoKey, fieldIdx) => showCounterProposalModal(campoKey, fieldIdx)
  window.__submitCounterProposal = (campoKey, fieldId) => handleSubmitCounterProposal(campoKey, fieldId)

  // Summary view handlers
  window.__confirmAcordo = handleConfirmAcordo
  window.__viewGeneratedPdf = handleViewGeneratedPdf
  window.__printPdf = handlePrintPdf
  window.__savePdf = handleSavePdf
  window.__uploadCertified = handleUploadCertified
  window.__viewCertifiedDoc = handleViewCertifiedDoc

  // Load data
  setTimeout(() => loadAcordoStatus(), 100)

  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'acordo' })}
      </div>

      <!-- Mobile Header -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.acordo.title}</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="acordo-content" class="content-container">
          ${Skeleton({ type: 'card' })}
          ${Skeleton({ type: 'card' })}
        </div>
      </main>
    </div>
  `
}
