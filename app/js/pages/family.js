/**
 * Family Management Page
 * Profile, Partner linking, Children management, Emergency Contacts
 */
console.log('family.js loaded - change 21')

import { S } from '../lib/strings.js'
import { getUser, getFamily, setFamily, setFamilyLoading } from '../lib/store.js'
import { getDadosPessoais, getDadosHome, updateUser, ligarParceiro, addCrianca, updateCrianca, deleteCrianca, getMedicoFamilia, saveMedicoFamilia, getContactosEmergencia, addContactoEmergencia, updateContactoEmergencia, deleteContactoEmergencia } from '../lib/api.js'
import { Button, Input, Select, Card, EmptyState, ListItem, Skeleton, IconFamily, IconChild, IconEdit, IconTrash, IconPlus, IconLink, IconCheck, EncryptionInfoCard } from '../components/ui.js'
import { Modal, showModal, hideModal, showConfirm } from '../components/modal.js'
import { DesktopNav } from '../components/navigation.js'

// Note: Encryption is handled server-side by the backend

// Store children globally for easy lookup (fixes JSON stringification issue in onclick)
let childrenCache = []
// Store emergency contacts
let contactosEmergencia = []

/**
 * Load family data
 */
async function loadFamilyData() {
  setFamilyLoading(true)

  try {
    const currentUser = getUser()

    // Load personal data, home data, and emergency contacts in parallel
    const [dadosPessoaisResponse, homeResponse, contactosResponse] = await Promise.all([
      getDadosPessoais(),
      getDadosHome(),
      getContactosEmergencia()
    ])

    // Load emergency contacts
    if (contactosResponse.success || contactosResponse.status === 'success') {
      contactosEmergencia = contactosResponse.contactos || []
    }

    // Extract dados pessoais (user's personal info)
    const dadosPessoais = dadosPessoaisResponse.success ? (dadosPessoaisResponse.dados || {}) : {}

    // Extract family data from home response
    let criancas = []
    let parceiro = null
    let codigoPartilha = null
    let isPremium = false

    if (homeResponse.success) {
      // Backend returns criancas and membros at root level
      // familia object contains is_premium, codigo_partilha, encryption_enabled
      const familia = homeResponse.familia || {}
      criancas = homeResponse.criancas || []
      codigoPartilha = familia.codigo_partilha
      isPremium = familia.is_premium === 1 || familia.is_premium === true

      // Find partner from membros (family member who is not current user)
      const membros = homeResponse.membros || []
      parceiro = membros.find(m => m.id !== currentUser?.id) || null

      // Get current user's papel from membros
      const meuMembro = membros.find(m => m.id === currentUser?.id)
      if (meuMembro) {
        dadosPessoais.papel = meuMembro.papel || ''
      }
    }

    setFamily({
      dadosPessoais,
      criancas,
      parceiro,
      codigoPartilha,
      isPremium
    })

    // Cache children for click handlers
    childrenCache = criancas

    // Auto-enable edit mode if user hasn't filled in their personal data
    const hasPersonalData = dadosPessoais?.nome_completo && dadosPessoais?.cartao_cidadao
    if (!hasPersonalData) {
      window.__editingProfile = true
      window.__isNewProfile = true // Flag to show welcome message
    }

    if (!dadosPessoaisResponse.success) {
      console.error('getDadosPessoais failed:', dadosPessoaisResponse)
    }
    if (!homeResponse.success) {
      console.error('getDadosHome failed:', homeResponse)
    }
  } catch (e) {
    console.error('Error loading family data:', e)
  }

  setFamilyLoading(false)

  // Check if we should auto-open a child detail (from dashboard click)
  const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || '')
  const childIdParam = urlParams.get('child')
  if (childIdParam) {
    const childId = parseInt(childIdParam, 10)
    const child = childrenCache.find(c => c.id === childId)
    if (child) {
      // Small delay to ensure DOM is ready
      setTimeout(() => showChildDetail(child), 200)
    }
    // Clean up the URL
    window.history.replaceState(null, '', '#/familia')
  }

  // Re-render content with loaded data
  renderFamilyContent()
}

/**
 * Save profile data
 */
async function saveProfile() {
  const form = document.getElementById('profile-form')
  if (!form) return

  const formData = new FormData(form)
  const nomeCompleto = formData.get('nome_completo')?.trim()
  const papel = formData.get('papel')?.trim()
  const data = {
    nome_completo: nomeCompleto,
    nome_display: nomeCompleto.split(' ')[0], // First name only, plain text for email notifications
    papel: papel,
    cartao_cidadao: formData.get('cartao_cidadao')?.trim(),
    morada: formData.get('morada')?.trim(),
    nif: formData.get('nif')?.trim(),
    iban: formData.get('iban')?.trim()
  }

  // Validate required fields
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

  const saveBtn = document.getElementById('save-profile-btn')
  if (saveBtn) {
    saveBtn.disabled = true
    saveBtn.innerHTML = `<span class="spinner"></span> ${S.common.saving}`
  }

  // Backend handles encryption
  const response = await updateUser(data)

  if (response.success) {
    window.__editingProfile = false
    window.__isNewProfile = false
    await loadFamilyData()
    renderFamilyContent()
  } else {
    alert(response.error || S.common.errorSave)
    if (saveBtn) {
      saveBtn.disabled = false
      saveBtn.innerHTML = S.common.save
    }
  }
}

/**
 * Link partner
 */
async function linkPartner() {
  const input = document.getElementById('partner-code')
  const codigo = input?.value?.trim()

  if (!codigo) {
    alert(S.dashboard.emptyPartnerCode)
    return
  }

  const btn = document.getElementById('link-partner-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = '<span class="spinner"></span>'
  }

  const response = await ligarParceiro(codigo)

  if (response.success) {
    await loadFamilyData()
    renderFamilyContent()
  } else {
    alert(response.error || S.dashboard.invalidPartnerCode)
    if (btn) {
      btn.disabled = false
      btn.innerHTML = S.family.link
    }
  }
}

/**
 * Save child (add or update)
 */
async function saveChild(childId = null) {
  const form = document.getElementById('child-form')
  if (!form) return

  const formData = new FormData(form)
  const family = getFamily()
  const isPremium = family?.isPremium || false

  // Basic child data
  const data = {
    nome: formData.get('nome'),
    cc: formData.get('cc'),
    nif: formData.get('nif') || '',
    sns: formData.get('sns') || '',
    niss: formData.get('niss') || '',
    data_nascimento: formData.get('data_nascimento') || '',
    notas_saude: formData.get('notas_saude') || ''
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

  // Premium health fields
  if (isPremium) {
    data.tipo_sangue = formData.get('tipo_sangue') || ''
    data.peso = formData.get('peso') || ''
    data.altura = formData.get('altura') || ''
  }

  // Medico de familia data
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

  const saveBtn = document.getElementById('save-child-btn')
  if (saveBtn) {
    saveBtn.disabled = true
    saveBtn.innerHTML = `<span class="spinner"></span> ${S.common.saving}`
  }

  try {
    // Backend handles encryption
    let response
    if (childId) {
      response = await updateCrianca(childId, data)
    } else {
      response = await addCrianca(data)
    }

    if (response.success) {
      // Get the child ID for new children
      const savedChildId = childId || response.crianca_id || response.id

      // Save medico data if we have any
      if (hasMedicoData && savedChildId) {
        await saveMedicoFamilia({
          crianca_id: savedChildId,
          ...medicoData
        })
      }

      hideModal('child-modal')
      await loadFamilyData()
      renderFamilyContent()
    } else {
      alert(response.error || S.common.errorSave)
      if (saveBtn) {
        saveBtn.disabled = false
        saveBtn.innerHTML = S.common.save
      }
    }
  } catch (e) {
    console.error('Error saving child:', e)
    alert(S.dashboard.errorSaveChild)
    if (saveBtn) {
      saveBtn.disabled = false
      saveBtn.innerHTML = S.common.save
    }
  }
}

/**
 * Delete child
 */
async function deleteChild(childId) {
  const response = await deleteCrianca(childId)

  if (response.success) {
    await loadFamilyData()
    renderFamilyContent()
  } else {
    alert(response.error || S.common.errorDelete)
  }
}

// ============================================
// Emergency Contacts
// ============================================

/**
 * Show emergency contact modal (add/edit)
 */
function showContactoModal(contacto = null) {
  const isEdit = !!contacto

  const modalContent = `
    <form id="contacto-form" class="space-y-4">
      ${Input({
        name: 'nome',
        label: S.family.contactNameLabel,
        value: contacto?.nome || '',
        required: true,
        placeholder: S.family.contactNamePlaceholder
      })}
      ${Input({
        name: 'telefone',
        label: S.family.contactPhoneLabel,
        value: contacto?.telefone || '',
        required: true,
        placeholder: S.family.contactPhonePlaceholder,
        type: 'tel',
        maxlength: 9
      })}
      ${Input({
        name: 'relacao',
        label: S.family.contactRelationLabel,
        value: contacto?.relacao || '',
        placeholder: S.family.contactRelationPlaceholder
      })}
      <div class="space-y-1">
        <label class="label">${S.family.contactNotesLabel}</label>
        <textarea
          name="notas"
          rows="2"
          class="input w-full"
          placeholder="${S.family.contactNotesPlaceholder}"
        >${contacto?.notas || ''}</textarea>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'contacto-modal',
    title: isEdit ? S.family.editContact : S.family.addContact,
    content: modalContent,
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('contacto-modal')" },
      {
        text: S.common.save,
        variant: 'primary',
        onclick: `window.__saveContacto(${contacto?.id || 'null'})`,
        type: 'button'
      }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('contacto-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('contacto-modal')
}

/**
 * Save emergency contact (add or update)
 */
async function saveContacto(contactoId = null) {
  const form = document.getElementById('contacto-form')
  if (!form) return

  const formData = new FormData(form)
  const data = {
    nome: formData.get('nome')?.trim(),
    telefone: formData.get('telefone')?.trim(),
    relacao: formData.get('relacao')?.trim() || '',
    notas: formData.get('notas')?.trim() || ''
  }

  if (!data.nome || !data.telefone) {
    alert(S.family.nameAndPhoneRequired)
    return
  }

  // Validate phone length
  if (data.telefone.length !== 9) {
    alert(S.family.phoneLengthContact)
    return
  }

  try {
    let response
    if (contactoId) {
      response = await updateContactoEmergencia(contactoId, data)
    } else {
      response = await addContactoEmergencia(data)
    }

    if (response.success || response.status === 'success') {
      hideModal('contacto-modal')
      await loadFamilyData()
      renderFamilyContent()
    } else {
      alert(response.error || S.common.errorSave)
    }
  } catch (e) {
    console.error('Error saving contacto:', e)
    alert(S.common.errorSave)
  }
}

/**
 * Delete emergency contact
 */
async function deleteContacto(contactoId) {
  const response = await deleteContactoEmergencia(contactoId)

  if (response.success || response.status === 'success') {
    await loadFamilyData()
    renderFamilyContent()
  } else {
    alert(response.error || S.family.errorDeleteContact)
  }
}

/**
 * Call phone number
 */
function callNumber(phone) {
  window.location.href = `tel:${phone.replace(/\s/g, '')}`
}

// Blood type options
const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

/**
 * Calculate age from date of birth
 */
function calculateAge(dateStr) {
  if (!dateStr) return null
  const today = new Date()
  const birthDate = new Date(dateStr)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

/**
 * Show child detail view (iOS-style ChildDetailView)
 */
async function showChildDetail(child) {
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
            <svg class="w-4 h-4 text-green-500 ml-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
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
    id: 'child-detail-modal',
    title: child.nome,
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('child-detail-modal')" },
      {
        text: S.common.edit,
        variant: 'primary',
        onclick: `window.hideModal('child-detail-modal'); window.__editChildById(${child.id})`,
        type: 'button'
      }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('child-detail-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  showModal('child-detail-modal')
}

/**
 * Show child modal
 */
async function showChildModal(child = null) {
  const isEdit = !!child
  const family = getFamily()
  const isPremium = family?.isPremium || false

  // Load medico data if editing
  let medico = null
  if (isEdit && child?.id) {
    try {
      const response = await getMedicoFamilia(child.id)
      if (response.success && response.medico) {
        medico = response.medico
      }
    } catch (e) {
      console.error('Error loading medico:', e)
    }
  }

  const modalContent = `
    <form id="child-form" class="space-y-6">
      <!-- Section: Dados Obrigatorios -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.requiredData}</h4>
        <div class="space-y-4">
          ${Input({
            name: 'nome',
            label: S.dashboard.fullName,
            value: child?.nome || '',
            required: true,
            placeholder: S.dashboard.fullNameExample
          })}
          ${Input({
            name: 'data_nascimento',
            label: S.dashboard.birthDateLabel,
            type: 'date',
            value: child?.data_nascimento || ''
          })}
          ${Input({
            name: 'cc',
            label: S.dashboard.ccLabel,
            value: child?.cc || '',
            required: true,
            placeholder: S.dashboard.ccExample,
            maxlength: 8
          })}
        </div>
      </div>

      <!-- Section: Identificacao Adicional -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.additionalId}</h4>
        <div class="space-y-4">
          ${Input({
            name: 'nif',
            label: S.dashboard.nifLabel,
            value: child?.nif || '',
            placeholder: S.dashboard.nifExample,
            maxlength: 9
          })}
          ${Input({
            name: 'sns',
            label: S.dashboard.snsLabel,
            value: child?.sns || '',
            placeholder: S.dashboard.snsExample,
            maxlength: 9,
            minlength: 9,
            pattern: '\\d{9}'
          })}
          ${Input({
            name: 'niss',
            label: S.dashboard.nissLabel,
            value: child?.niss || '',
            placeholder: S.dashboard.nissExample,
            maxlength: 11,
            minlength: 11,
            pattern: '\\d{11}'
          })}
        </div>
      </div>

      <!-- Section: Medico de Familia -->
      <div class="form-section">
        <h4 class="form-section-title">
          <span class="flex items-center gap-2">
            <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
            ${S.dashboard.familyDoctor}
            <svg class="w-4 h-4 text-green-500 ml-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
            </svg>
          </span>
        </h4>
        <div class="space-y-4">
          ${Input({
            name: 'medico_nome',
            label: S.dashboard.doctorNameLabel,
            value: medico?.nome_medico || '',
            placeholder: S.dashboard.doctorNameExample
          })}
          ${Input({
            name: 'medico_centro',
            label: S.dashboard.healthCenterLabel,
            value: medico?.centro_saude || '',
            placeholder: S.dashboard.healthCenterExample
          })}
          ${Input({
            name: 'medico_telefone',
            label: S.dashboard.phoneLabel,
            value: medico?.telefone || '',
            placeholder: S.dashboard.phoneExample,
            type: 'tel',
            maxlength: 9
          })}
          <div class="space-y-1">
            <label class="label">${S.dashboard.doctorNotesLabel}</label>
            <textarea
              name="medico_notas"
              rows="2"
              class="input w-full"
              placeholder="${S.dashboard.doctorNotesPlaceholder}"
            >${medico?.notas || ''}</textarea>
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
              <option value="">${S.common.select}</option>
              ${BLOOD_TYPES.map(t => `<option value="${t}" ${child?.tipo_sangue === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            ${Input({
              name: 'peso',
              label: `${S.dashboard.weight} (kg)`,
              value: child?.peso || '',
              placeholder: 'Ex: 25.5',
              type: 'number',
              disabled: !isPremium
            })}
            ${Input({
              name: 'altura',
              label: `${S.dashboard.height} (cm)`,
              value: child?.altura || '',
              placeholder: 'Ex: 120',
              type: 'number',
              disabled: !isPremium
            })}
          </div>
          ${!isPremium ? `
            <button type="button" onclick="window.location.hash='/premium'" class="w-full flex items-center justify-center gap-2 py-3 text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-xl transition-colors">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
              </svg>
              <span class="font-semibold">${S.family.unlockPremium}</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Section: Notas de Saude -->
      <div class="form-section">
        <h4 class="form-section-title">${S.dashboard.healthNotes}</h4>
        <div class="space-y-1">
          <textarea
            name="notas_saude"
            rows="3"
            class="input w-full"
            placeholder="${S.dashboard.healthNotesPlaceholder}"
          >${child?.notas_saude || ''}</textarea>
        </div>
      </div>
    </form>
  `

  const modalHtml = Modal({
    id: 'child-modal',
    title: isEdit ? S.dashboard.editChild : S.dashboard.addChild,
    content: modalContent,
    size: 'lg',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('child-modal')" },
      {
        text: S.common.save,
        variant: 'primary',
        onclick: `window.__saveChild(${child?.id || 'null'})`,
        type: 'button'
      }
    ]
  })

  // Remove existing modal if any
  const existing = document.getElementById('child-modal')
  if (existing) existing.remove()

  // Add modal to page
  const container = document.createElement('div')
  container.innerHTML = modalHtml
  document.body.appendChild(container.firstElementChild)

  // Update button ID for loading state
  const saveBtn = document.querySelector('#child-modal .btn-primary')
  if (saveBtn) saveBtn.id = 'save-child-btn'

  showModal('child-modal')
}

/**
 * Render family content (called on updates)
 */
function renderFamilyContent() {
  const container = document.getElementById('family-content')
  if (!container) return

  const family = getFamily()
  const { dadosPessoais, criancas, parceiro, codigoPartilha, loading } = family
  const isEditing = window.__editingProfile || false

  if (loading) {
    container.innerHTML = `
      <div class="space-y-6">
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'card' })}
        ${Skeleton({ type: 'list', lines: 3 })}
      </div>
    `
    return
  }

  container.innerHTML = `
    <!-- Profile Section -->
    <section class="mb-8">
      <div class="section-header">
        <h2 class="section-title">${S.family.personalData}</h2>
        ${!isEditing ? `
          <button onclick="window.__toggleEditProfile()" class="btn btn-sm btn-secondary">
            ${IconEdit()} ${S.common.edit}
          </button>
        ` : ''}
      </div>

      ${Card({ content: isEditing ? `
        ${window.__isNewProfile ? `
          <div class="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <p class="text-blue-800 dark:text-blue-200 font-medium mb-1">${S.family.welcomeElios}</p>
            <p class="text-blue-600 dark:text-blue-300 text-sm">${S.family.welcomeEliosDesc}</p>
          </div>
        ` : ''}
        <form id="profile-form" class="space-y-4">
          ${Input({ name: 'nome_completo', label: S.dashboard.fullNameProfile, value: dadosPessoais?.nome_completo || '', required: true })}
          ${Select({ name: 'papel', label: S.dashboard.grauParentesco, options: ['Pai', 'Mãe', 'Outro'], value: dadosPessoais?.papel || '', placeholder: S.common.selectOption })}
          ${Input({ name: 'cartao_cidadao', label: S.dashboard.ccLabel, value: dadosPessoais?.cartao_cidadao || '', required: true, maxlength: 8 })}
          ${Input({ name: 'morada', label: S.dashboard.addressLabel, value: dadosPessoais?.morada || '' })}
          ${Input({ name: 'nif', label: S.dashboard.nifLabel, value: dadosPessoais?.nif || '', maxlength: 9 })}
          ${Input({ name: 'iban', label: S.dashboard.ibanLabel, value: dadosPessoais?.iban || '', placeholder: 'PT50...' })}
          <div class="flex gap-3 pt-2">
            ${!window.__isNewProfile ? Button({ text: S.common.cancel, variant: 'secondary', onclick: 'window.__cancelEditProfile()' }) : ''}
            ${Button({ text: S.common.save, variant: 'primary', onclick: 'window.__saveProfile()' })}
          </div>
        </form>
      ` : `
        <div class="space-y-4">
          <div class="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">${S.dashboard.fullNameProfile}</span>
            <span class="font-medium text-slate-900 dark:text-white">${dadosPessoais?.nome_completo || '-'}</span>
          </div>
          <div class="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">${S.dashboard.grauParentesco}</span>
            <span class="font-medium text-slate-900 dark:text-white">${dadosPessoais?.papel || '-'}</span>
          </div>
          <div class="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">${S.dashboard.citizenCard}</span>
            <span class="font-medium text-slate-900 dark:text-white">${dadosPessoais?.cartao_cidadao || '-'}</span>
          </div>
          <div class="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">${S.dashboard.addressLabel}</span>
            <span class="font-medium text-slate-900 dark:text-white text-right max-w-[60%]">${dadosPessoais?.morada || '-'}</span>
          </div>
          <div class="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">${S.dashboard.nifLabel}</span>
            <span class="font-medium text-slate-900 dark:text-white">${dadosPessoais?.nif || '-'}</span>
          </div>
          <div class="flex justify-between items-center py-2">
            <span class="text-slate-500 dark:text-slate-400">${S.dashboard.ibanLabel}</span>
            ${dadosPessoais?.iban ? `
              <button onclick="window.__copyIban('${dadosPessoais.iban}', this)" class="flex items-center gap-1.5 font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <span>${dadosPessoais.iban}</span>
                <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke-width="2"/><path stroke-width="2" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
              </button>
            ` : '<span class="font-medium text-slate-900 dark:text-white">-</span>'}
          </div>
        </div>
      `})}
    </section>

    <!-- Partner Section -->
    <section class="mb-8">
      <div class="section-header">
        <h2 class="section-title">${S.family.partner}</h2>
      </div>

      ${parceiro ? Card({ content: `
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center">
            ${IconFamily()}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-medium text-slate-900 dark:text-white">${parceiro.nome_completo || parceiro.nome || S.common.familiar}</p>
            <p class="text-sm text-slate-500 dark:text-slate-400">${parceiro.email || ''}</p>
            ${parceiro.iban ? `
              <button onclick="window.__copyIban('${parceiro.iban}', this)" class="flex items-center gap-1.5 mt-1.5 hover:opacity-70 transition-opacity">
                <svg class="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                </svg>
                <span class="text-xs text-slate-400 dark:text-slate-500 font-mono">${parceiro.iban}</span>
                <svg class="w-3 h-3 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke-width="2"/><path stroke-width="2" d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
              </button>
            ` : ''}
          </div>
        </div>
      `}) : Card({ content: `
        <div class="text-center py-4">
          <p class="text-slate-600 dark:text-slate-400 mb-4">${S.family.noPartnerYet}</p>

          ${codigoPartilha ? `
            <div class="mb-6">
              <p class="text-sm text-slate-500 dark:text-slate-400 mb-2">${S.family.yourShareCode}</p>
              <div class="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-700 px-4 py-2 rounded-lg">
                <code class="text-lg font-mono font-bold text-blue-600 dark:text-blue-400">${codigoPartilha}</code>
                <button onclick="window.__copyFamilyCode('${codigoPartilha}', this)" class="flex items-center gap-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors" id="copy-code-btn-family">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                  </svg>
                </button>
              </div>
              <p id="copy-feedback-family" class="text-sm text-green-600 dark:text-green-400 mt-2 opacity-0 transition-opacity">${S.common.copied}</p>

              <!-- PIN sharing tip -->
              <div class="mt-3 flex items-center justify-center gap-2 opacity-70">
                <svg class="w-4 h-4 text-slate-400 dark:text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <p class="text-xs text-slate-500 dark:text-slate-400">${S.dashboard.sharePinTip}</p>
              </div>
            </div>
          ` : ''}

          <div class="max-w-xs mx-auto">
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-3">${S.family.havePartnerCode}</p>
            <div class="flex gap-2">
              <input
                type="text"
                id="partner-code"
                placeholder="${S.family.codePlaceholder}"
                class="input flex-1 text-center uppercase"
                maxlength="8"
              />
              <button id="link-partner-btn" onclick="window.__linkPartner()" class="btn btn-primary">
                ${IconLink()} ${S.family.link}
              </button>
            </div>
          </div>
        </div>
      `})}
    </section>

    <!-- Children Section -->
    <section class="mb-8">
      <div class="section-header">
        <h2 class="section-title">${S.dashboard.children}</h2>
        <button onclick="window.__showChildModal()" class="btn btn-sm btn-primary">
          ${IconPlus()} ${S.common.add}
        </button>
      </div>

      ${criancas && criancas.length > 0 ? `
        <div class="children-grid">
          ${criancas.map(child => {
            const age = calculateAge(child.data_nascimento)
            return `
              <div class="child-card-wrapper" onclick="window.__showChildDetailById(${child.id})">
                <div class="child-card">
                  <div class="child-card-avatar">
                    <span>${(child.nome || 'C').charAt(0).toUpperCase()}</span>
                  </div>
                  <div class="child-card-info">
                    <h4 class="child-card-name">${child.nome}</h4>
                    ${age !== null ? `<p class="child-card-age">${age} anos</p>` : ''}
                    ${child.data_nascimento ? `<p class="child-card-date">${formatDate(child.data_nascimento)}</p>` : ''}
                  </div>
                  <div class="child-card-actions" onclick="event.stopPropagation()">
                    <button onclick="window.__editChildById(${child.id})" class="btn btn-icon btn-secondary" title="${S.common.edit}">
                      ${IconEdit()}
                    </button>
                    <button onclick="window.__confirmDeleteChild(${child.id}, '${(child.nome || '').replace(/'/g, "\\'")}')" class="btn btn-icon btn-danger" title="${S.common.delete}">
                      ${IconTrash()}
                    </button>
                  </div>
                </div>
              </div>
            `
          }).join('')}
        </div>
      ` : EmptyState({
        icon: IconChild(),
        title: S.family.noChildren,
        message: S.family.noChildrenDesc,
        action: { text: S.dashboard.addChild, onclick: 'window.__showChildModal()' }
      })}
    </section>

    <!-- Emergency Contacts Section -->
    <section class="mb-8">
      <div class="section-header">
        <h2 class="section-title">${S.dashboard.emergencyContacts}</h2>
        <button onclick="window.__showContactoModal()" class="btn btn-sm btn-primary">
          ${IconPlus()} ${S.common.add}
        </button>
      </div>

      ${contactosEmergencia && contactosEmergencia.length > 0 ? `
        <div class="space-y-3">
          ${contactosEmergencia.map(contacto => Card({ content: `
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center">
                  <svg class="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <div>
                  <p class="font-medium text-slate-900 dark:text-white">${contacto.nome}</p>
                  ${contacto.relacao ? `<p class="text-sm text-slate-500 dark:text-slate-400">${contacto.relacao}</p>` : ''}
                  <a href="tel:${contacto.telefone.replace(/\\s/g, '')}" class="text-sm text-blue-600 dark:text-blue-400 hover:underline">${contacto.telefone}</a>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="window.__callNumber('${contacto.telefone}')" class="btn btn-icon btn-success" title="Ligar">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </button>
                <button onclick="window.__editContactoById(${contacto.id})" class="btn btn-icon btn-secondary" title="${S.common.edit}">
                  ${IconEdit()}
                </button>
                <button onclick="window.__confirmDeleteContacto(${contacto.id}, '${(contacto.nome || '').replace(/'/g, "\\'")}')" class="btn btn-icon btn-danger" title="${S.common.delete}">
                  ${IconTrash()}
                </button>
              </div>
            </div>
            ${contacto.notas ? `<p class="mt-2 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-700 pt-2">${contacto.notas}</p>` : ''}
          `})).join('')}
        </div>

        <!-- Encryption info -->
        <div class="mt-4">
          ${EncryptionInfoCard()}
        </div>
      ` : EmptyState({
        icon: '<svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>',
        title: S.family.noEmergencyContacts,
        message: S.dashboard.addEmergencyContacts,
        action: { text: S.family.addContact, onclick: 'window.__showContactoModal()' }
      })}
    </section>
  `

  // Update save button ID if in edit mode
  if (isEditing) {
    const saveBtn = document.querySelector('#profile-form .btn-primary')
    if (saveBtn) saveBtn.id = 'save-profile-btn'
  }
}

/**
 * Format date for display
 */
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

/**
 * Main render function
 */
export function renderFamily() {
  const user = getUser()

  // Attach global handlers
  window.__editingProfile = false
  window.__isNewProfile = false
  window.__copyIban = (iban, btn) => {
    navigator.clipboard.writeText(iban)
    const originalHtml = btn.innerHTML
    const checkSvg = '<svg class="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/></svg>'
    // Replace the copy icon with a checkmark briefly
    const copyIcon = btn.querySelector('svg:last-child')
    if (copyIcon) {
      copyIcon.outerHTML = checkSvg
      setTimeout(() => { btn.innerHTML = originalHtml }, 1500)
    }
  }

  window.__copyFamilyCode = (code, btn) => {
    navigator.clipboard.writeText(code)
    const feedback = document.getElementById('copy-feedback-family')
    if (feedback) {
      feedback.classList.remove('opacity-0')
      feedback.classList.add('opacity-100')
      setTimeout(() => {
        feedback.classList.remove('opacity-100')
        feedback.classList.add('opacity-0')
      }, 2000)
    }
  }
  window.__toggleEditProfile = () => {
    window.__editingProfile = true
    renderFamilyContent()
  }
  window.__cancelEditProfile = () => {
    window.__editingProfile = false
    renderFamilyContent()
  }
  window.__saveProfile = saveProfile
  window.__linkPartner = linkPartner
  window.__showChildModal = (child) => showChildModal(child)
  window.__showChildDetail = (child) => showChildDetail(child)
  // ID-based handlers to avoid JSON stringification issues
  window.__showChildDetailById = (id) => {
    const child = childrenCache.find(c => c.id === id)
    if (child) showChildDetail(child)
  }
  window.__editChildById = (id) => {
    const child = childrenCache.find(c => c.id === id)
    if (child) showChildModal(child)
  }
  window.__saveChild = saveChild
  window.__confirmDeleteChild = (id, nome) => {
    showConfirm({
      title: `${S.common.delete} ${S.common.child}`,
      message: S.family.confirmDeleteMsg(nome),
      confirmText: S.common.delete,
      confirmVariant: 'danger',
      onConfirm: () => deleteChild(id)
    })
  }

  // Emergency contacts handlers
  window.__showContactoModal = (contacto) => showContactoModal(contacto)
  window.__editContactoById = (id) => {
    const contacto = contactosEmergencia.find(c => c.id == id)
    if (contacto) showContactoModal(contacto)
  }
  window.__saveContacto = saveContacto
  window.__callNumber = callNumber
  window.__confirmDeleteContacto = (id, nome) => {
    showConfirm({
      title: `${S.common.delete} ${S.family.contact}`,
      message: S.family.confirmDeleteMsg(nome),
      confirmText: S.common.delete,
      confirmVariant: 'danger',
      onConfirm: () => deleteContacto(id)
    })
  }

  // Initial load
  loadFamilyData()

  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'familia' })}
      </div>

      <!-- Mobile Header -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.nav.family}</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="family-content" class="content-container">
          <div class="space-y-6">
            ${Skeleton({ type: 'card' })}
            ${Skeleton({ type: 'card' })}
            ${Skeleton({ type: 'list', lines: 3 })}
          </div>
        </div>
      </main>
    </div>
  `
}
