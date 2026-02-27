/**
 * Minutas Page - Legal document templates
 */
console.log('minutas.js loaded - change 33')

import { S } from '../lib/strings.js'
import { api, getDadosHome, getDadosPessoais, uploadMinutaAssinada, downloadMinutaPDF, getMinutasPaginadas, generateMinutasReport } from '../lib/api.js'
import { getUser } from '../lib/store.js'
import { Button, Card, Badge, EmptyState, Input } from '../components/ui.js'
import { Modal, showModal, hideModal } from '../components/modal.js'
import { FileUpload, getSelectedFile } from '../components/file-upload.js'
import { DesktopNav } from '../components/navigation.js'

let minutasQuota = { limite: 3, usado: 0, is_premium: false } // defaults, overwritten by backend

let minutas = []
let minutasGeradas = []
let categories = [] // Store categories separately
let isLoading = true
let activeTab = 'templates' // templates | geradas
let selectedCategory = null // Selected category
let selectedMinuta = null
let showForm = false
let formData = {}
let familyData = null // Cache family data for form
let personalData = null // Cache personal data (current user's details)

// Geradas filtering state
let geradasFilter = 'todos' // todos | pendente_assinatura | verificado
let geradasMonth = new Date().getMonth() + 1 // 1-12
let geradasYear = new Date().getFullYear()
let geradasTotal = 0
let isLoadingGeradas = false
let minutasMesesDisponiveis = [] // months that have generated minutas

const MESES = S.calendar.months

/**
 * Get icon SVG for category (matching iOS SF Symbols)
 */
function getCategoryIcon(iconName) {
  const icons = {
    airplane: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
    </svg>`,
    euro: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M15 18.5c-2.51 0-4.68-1.42-5.76-3.5H15v-2H8.58c-.05-.33-.08-.66-.08-1s.03-.67.08-1H15V9H9.24C10.32 6.92 12.5 5.5 15 5.5c1.61 0 3.09.59 4.23 1.57L21 5.3C19.41 3.87 17.3 3 15 3c-3.92 0-7.24 2.51-8.48 6H3v2h3.06c-.04.33-.06.66-.06 1s.02.67.06 1H3v2h3.52c1.24 3.49 4.56 6 8.48 6 2.31 0 4.41-.87 6-2.3l-1.78-1.77c-1.13.98-2.6 1.57-4.22 1.57z"/>
    </svg>`,
    school: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
    </svg>`,
    medical_services: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 6h-4V4c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zM10 4h4v2h-4V4zm6 11h-3v3h-2v-3H8v-2h3v-3h2v3h3v2z"/>
    </svg>`,
    calendar_month: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11zM9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/>
    </svg>`,
    warning: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
    </svg>`,
    more_horiz: `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
    </svg>`
  }
  // Default document icon
  return icons[iconName] || `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
  </svg>`
}

/**
 * Get color classes for category (matching iOS)
 */
function getCategoryColor(iconName) {
  const colors = {
    airplane: { bg: 'bg-blue-100 dark:bg-blue-500/20', text: 'text-blue-600 dark:text-blue-400' },
    euro: { bg: 'bg-orange-100 dark:bg-orange-500/20', text: 'text-orange-600 dark:text-orange-400' },
    school: { bg: 'bg-purple-100 dark:bg-purple-500/20', text: 'text-purple-600 dark:text-purple-400' },
    medical_services: { bg: 'bg-red-100 dark:bg-red-500/20', text: 'text-red-600 dark:text-red-400' },
    calendar_month: { bg: 'bg-green-100 dark:bg-green-500/20', text: 'text-green-600 dark:text-green-400' },
    warning: { bg: 'bg-yellow-100 dark:bg-yellow-500/20', text: 'text-yellow-600 dark:text-yellow-400' },
    more_horiz: { bg: 'bg-slate-100 dark:bg-slate-500/20', text: 'text-slate-600 dark:text-slate-400' }
  }
  return colors[iconName] || { bg: 'bg-slate-100 dark:bg-slate-500/20', text: 'text-slate-600 dark:text-slate-400' }
}

/**
 * Load minutas data
 */
async function loadMinutas() {
  isLoading = true
  renderContent()

  // Load templates and quota in parallel
  const [templatesRes, quotaRes] = await Promise.all([
    api('get_minutas', {}, true),
    api('get_minutas_geradas', {}, true) // still used for quota
  ])

  // API returns categories with templates inside each category
  if (templatesRes && templatesRes.success && Array.isArray(templatesRes.categories)) {
    categories = templatesRes.categories
    minutas = []
    templatesRes.categories.forEach(cat => {
      if (Array.isArray(cat.templates)) {
        cat.templates.forEach(template => {
          minutas.push({
            ...template,
            categoria: cat.name,
            categoria_id: cat.id,
            categoria_icon: cat.icon
          })
        })
      }
    })
  } else if (templatesRes && Array.isArray(templatesRes.minutas)) {
    minutas = templatesRes.minutas
    categories = []
  } else if (Array.isArray(templatesRes)) {
    minutas = templatesRes
    categories = []
  }

  // Extract quota and available months from get_minutas_geradas
  if (quotaRes && (quotaRes.status === 'success' || quotaRes.success)) {
    if (quotaRes.quota) minutasQuota = quotaRes.quota
    if (quotaRes.meses_disponiveis) minutasMesesDisponiveis = quotaRes.meses_disponiveis
  }

  isLoading = false

  // Auto-switch to geradas tab if navigated from dashboard
  const pendingMinutaId = sessionStorage.getItem('elios_open_minuta_detail')
  const gotoGeradas = sessionStorage.getItem('elios_minutas_tab_geradas')
  if (pendingMinutaId) {
    sessionStorage.removeItem('elios_open_minuta_detail')
    activeTab = 'geradas'
  } else if (gotoGeradas) {
    sessionStorage.removeItem('elios_minutas_tab_geradas')
    activeTab = 'geradas'
  }

  renderContent()

  // Load geradas with filtering (separate call)
  await loadGeradas()

  // Auto-open detail modal if navigated from dashboard with specific minuta
  if (pendingMinutaId) {
    const id = parseInt(pendingMinutaId, 10)
    if (id) showMinutaDetailModal(id)
  }
}

/**
 * Load generated minutas with current filter/month/year
 */
async function loadGeradas() {
  isLoadingGeradas = true
  if (!isLoading) renderContent() // only re-render if main load is done

  const params = { mes: geradasMonth, ano: geradasYear }
  if (geradasFilter !== 'todos') params.status = geradasFilter

  const res = await getMinutasPaginadas(params)
  if (res.status === 'success' || res.success) {
    minutasGeradas = res.minutas || []
    geradasTotal = res.total || minutasGeradas.length
  } else if (Array.isArray(res)) {
    minutasGeradas = res
    geradasTotal = res.length
  }

  isLoadingGeradas = false
  renderContent()
}

/**
 * Select category - show its templates
 */
function selectCategory(categoryId) {
  selectedCategory = categories.find(c => c.id === categoryId)
  renderContent()
}

/**
 * Back to categories list
 */
function backToCategories() {
  selectedCategory = null
  renderContent()
}

/**
 * Select template - show info first
 */
function selectTemplate(id) {
  selectedMinuta = minutas.find(m => m.id === id)
  showForm = false
  formData = {}
  renderContent()
}

/**
 * Show the form to fill in template fields
 */
async function showTemplateForm() {
  showForm = true
  renderContent() // Show loading state

  // Load family data and personal data from API if not cached
  if (!familyData || !personalData) {
    try {
      const [homeResponse, personalResponse] = await Promise.all([
        getDadosHome(),
        getDadosPessoais()
      ])

      if (homeResponse.success || homeResponse.membros) {
        familyData = {
          membros: homeResponse.membros || [],
          criancas: homeResponse.criancas || []
        }
      }

      if (personalResponse.success && personalResponse.dados) {
        personalData = personalResponse.dados
      }
    } catch (e) {
      console.error('Error loading family data:', e)
    }
  }

  // Pre-fill with family data if available
  if (familyData) {
    // Pre-fill first child if available
    if (familyData.criancas && familyData.criancas.length > 0) {
      formData['child_name'] = familyData.criancas[0].nome
      formData['child_cc'] = familyData.criancas[0].cc
    }
  }

  renderContent()
}

/**
 * Get member display name (handles both nome and nome_completo)
 */
function getMemberName(member) {
  return member.nome_completo || member.nome || ''
}

/**
 * Update form field silently (no re-render) - for text inputs
 */
function updateFormFieldSilent(key, value) {
  formData[key] = value
}

/**
 * Update form field and auto-fill related fields (with re-render) - for picker selects
 */
function updateFormField(key, value) {
  formData[key] = value

  // Auto-fill related fields when selecting parent
  if (key.includes('parent') && key.includes('name') && familyData) {
    const parentPrefix = key.replace('_name', '') // e.g., 'parent_1' or 'parent_2'
    const selectedMember = familyData.membros.find(m => getMemberName(m) === value)

    if (selectedMember) {
      // Check if this is the current user by comparing IDs
      const currentUser = getUser()
      const isCurrentUser = currentUser && selectedMember.id === currentUser.id

      if (isCurrentUser && personalData) {
        // Use detailed personal data for current user
        if (personalData.cartao_cidadao) formData[`${parentPrefix}_cc`] = personalData.cartao_cidadao
        if (personalData.morada) formData[`${parentPrefix}_address`] = personalData.morada
        if (personalData.nif) formData[`${parentPrefix}_nif`] = personalData.nif
        if (selectedMember.email) formData[`${parentPrefix}_email`] = selectedMember.email
      } else {
        // Use basic member info for partner (email only)
        if (selectedMember.email) formData[`${parentPrefix}_email`] = selectedMember.email
      }
    }
  }

  // Auto-fill related fields when selecting child
  if (key.includes('child') && key.includes('name') && familyData) {
    const selectedChild = familyData.criancas.find(c => c.nome === value)

    if (selectedChild) {
      // Auto-fill related child fields
      if (selectedChild.cc) formData['child_cc'] = selectedChild.cc
      if (selectedChild.nif) formData['child_nif'] = selectedChild.nif
    }
  }

  // Re-render to show updated auto-filled values
  renderContent()
}

/**
 * Generate the document from template
 */
async function generateMinuta() {
  // Check free limit (from backend quota)
  if (!minutasQuota.is_premium && minutasQuota.limite !== null && minutasQuota.usado >= minutasQuota.limite) {
    alert(S.minutas.freeLimit(minutasQuota.usado, minutasQuota.limite))
    window.location.hash = '/premium'
    return
  }

  if (!selectedMinuta || !selectedMinuta.body) {
    alert(S.minutas.noTemplateContent)
    return
  }

  // Check required fields
  const requiredFields = selectedMinuta.required_fields || []
  const missing = requiredFields.filter(f => !formData[f.key] || formData[f.key].trim() === '')

  if (missing.length > 0) {
    alert(S.minutas.fillAllFields(missing.map(f => f.label).join('\n- ')))
    return
  }

  // Replace placeholders in body
  let content = selectedMinuta.body
  for (const [key, value] of Object.entries(formData)) {
    content = content.replace(new RegExp(`\\[${key}\\]`, 'g'), value || '')
  }

  // Convert markdown to HTML
  const htmlContent = markdownToHtml(content)

  // Build full HTML document
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <title>${selectedMinuta.title || S.common.document}</title>
  <style>
    body {
      font-family: 'Times New Roman', serif;
      max-width: 800px;
      margin: 40px auto;
      padding: 40px;
      line-height: 1.6;
      color: #333;
    }
    h1 { font-size: 18px; text-align: center; margin-bottom: 30px; text-transform: uppercase; }
    h2 { font-size: 16px; margin-top: 24px; }
    h3 { font-size: 14px; margin-top: 20px; }
    p { margin: 12px 0; text-align: justify; }
    strong { font-weight: bold; }
    hr { border: none; border-top: 1px solid #ccc; margin: 30px 0; }
    .signature-line { margin-top: 60px; border-top: 1px solid #333; width: 300px; padding-top: 8px; }
    @media print {
      body { margin: 0; padding: 20px; }
    }
  </style>
</head>
<body>
  ${htmlContent}
  <p style="margin-top: 40px; font-size: 12px; color: #666;">
    Data: ${new Date().toLocaleDateString('pt-PT')}
  </p>
</body>
</html>`

  // Build signatarios array from template signatory fields
  const signatarioIds = []
  const signatories = selectedMinuta.signatories || []
  if (signatories.length > 0 && familyData && familyData.membros) {
    for (const fieldKey of signatories) {
      const selectedName = formData[fieldKey]
      if (selectedName) {
        const member = familyData.membros.find(m => getMemberName(m) === selectedName)
        if (member && member.id) {
          signatarioIds.push(member.id)
        }
      }
    }
  }

  // Convert content to PDF using jsPDF directly (no html2canvas)
  let file
  if (window.jspdf) {
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 20
    const contentWidth = pageWidth - margin * 2
    let y = margin

    // Helper: add page if needed
    function checkPage(needed) {
      if (y + needed > pageHeight - margin) {
        pdf.addPage()
        y = margin
      }
    }

    // Helper: write wrapped text
    function writeText(text, fontSize, opts = {}) {
      pdf.setFontSize(fontSize)
      const style = opts.bold ? 'bold' : 'normal'
      pdf.setFont('times', style)
      pdf.setTextColor(opts.color || 0, opts.color || 0, opts.color || 0)
      const lines = pdf.splitTextToSize(text.trim(), contentWidth)
      const lineHeight = fontSize * 0.5
      checkPage(lines.length * lineHeight)
      const align = opts.align || 'left'
      const xPos = align === 'center' ? pageWidth / 2 : margin
      pdf.text(lines, xPos, y, { align, maxWidth: contentWidth })
      y += lines.length * lineHeight
    }

    // Parse markdown content line by line
    const rawLines = content.split('\n')
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i]

      // Skip empty lines (add small spacing)
      if (line.trim() === '') {
        y += 3
        continue
      }

      // Horizontal rule
      if (/^_{3,}$/.test(line.trim()) || /^-{3,}$/.test(line.trim())) {
        checkPage(8)
        y += 4
        pdf.setDrawColor(200)
        pdf.line(margin, y, pageWidth - margin, y)
        y += 4
        continue
      }

      // H1
      if (line.startsWith('# ')) {
        checkPage(14)
        y += 6
        writeText(line.slice(2).toUpperCase(), 16, { bold: true, align: 'center' })
        y += 6
        continue
      }

      // H2
      if (line.startsWith('## ')) {
        checkPage(12)
        y += 5
        writeText(line.slice(3), 14, { bold: true })
        y += 3
        continue
      }

      // H3
      if (line.startsWith('### ')) {
        checkPage(10)
        y += 4
        writeText(line.slice(4), 12, { bold: true })
        y += 2
        continue
      }

      // Regular text (handle **bold** inline)
      const cleanLine = line.replace(/\*\*(.*?)\*\*/g, '$1')
      writeText(cleanLine, 11)
      y += 2
    }

    // Date footer
    checkPage(15)
    y += 10
    writeText(`Data: ${new Date().toLocaleDateString('pt-PT')}`, 10, { color: 100 })

    const pdfBlob = pdf.output('blob')
    file = new File([pdfBlob], `${(selectedMinuta.title || 'documento').replace(/\s+/g, '_')}.pdf`, { type: 'application/pdf' })
  } else {
    // Fallback: upload as HTML
    const htmlBlob = new Blob([fullHtml], { type: 'text/html' })
    file = new File([htmlBlob], `${(selectedMinuta.title || 'documento').replace(/\s+/g, '_')}.html`, { type: 'text/html' })
  }

  const response = await api('save_minuta', {
    template_id: selectedMinuta.id,
    titulo: selectedMinuta.title || 'Documento',
    signatarios: JSON.stringify(signatarioIds),
    ficheiro: file
  }, true)

  if (response.success || response.status === 'success') {
    const hasSignatories = signatarioIds.length > 0
    const newMinutaId = response.id

    // Close form and navigate to geradas tab
    selectedMinuta = null
    showForm = false
    formData = {}
    activeTab = 'geradas'
    await loadMinutas()

    if (hasSignatories && newMinutaId) {
      // Has signatories: show signing instructions modal
      setTimeout(() => showSigningInstructionsModal(newMinutaId), 300)
    } else {
      // No signatories: auto-print via hidden iframe (Safari compatible)
      const iframe = document.createElement('iframe')
      iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;'
      document.body.appendChild(iframe)
      iframe.contentDocument.open()
      iframe.contentDocument.write(fullHtml)
      iframe.contentDocument.close()
      iframe.contentWindow.focus()
      setTimeout(() => {
        try { iframe.contentWindow.print() } catch (e) { console.error('Print failed:', e) }
        setTimeout(() => document.body.removeChild(iframe), 3000)
      }, 300)
    }
  } else {
    alert(response.error || S.minutas.errorSave)
  }
}

/**
 * Simple markdown to HTML converter
 */
function markdownToHtml(md) {
  return md
    // Headers
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    // Bold
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Line breaks (double newline = paragraph)
    .replace(/\n\n/g, '</p><p>')
    // Single newlines
    .replace(/\n/g, '<br>')
    // Wrap in paragraph
    .replace(/^(.*)$/, '<p>$1</p>')
    // Horizontal rules
    .replace(/_{3,}/g, '<hr>')
}

/**
 * Download minuta PDF
 */
async function downloadMinuta(id) {
  const response = await api('download_minuta', { id }, true)

  if (response.success && response.pdf_url) {
    window.open(response.pdf_url, '_blank')
  } else {
    alert(response.error || S.minutas.errorDownload)
  }
}

/**
 * Delete generated minuta
 */
async function deleteMinuta(id) {
  if (!confirm(S.minutas.confirmDeleteMinuta)) return

  const response = await api('delete_minuta', { id }, true)

  if (response.success) {
    await loadGeradas()
  } else {
    alert(response.error || S.minutas.errorDelete)
  }
}

// ============================================
// Signing Flow Functions
// ============================================

/**
 * Get status configuration for a generated minuta
 */
function getStatusConfig(minuta) {
  if (minuta.pode_upload) {
    return {
      label: S.minutas.signatureNeeded,
      badgeColor: 'red',
      bgClass: 'bg-red-100 dark:bg-red-500/20',
      textClass: 'text-red-600 dark:text-red-400',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>`
    }
  }
  if (minuta.aguarda_segunda_assinatura) {
    return {
      label: S.minutas.awaiting2nd,
      badgeColor: 'yellow',
      bgClass: 'bg-yellow-100 dark:bg-yellow-500/20',
      textClass: 'text-yellow-600 dark:text-yellow-400',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
    }
  }
  if (minuta.status === 'pendente_assinatura') {
    return {
      label: S.minutas.pendingSignature,
      badgeColor: 'orange',
      bgClass: 'bg-orange-100 dark:bg-orange-500/20',
      textClass: 'text-orange-600 dark:text-orange-400',
      icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>`
    }
  }
  // verificado or default
  return {
    label: S.minutas.verified,
    badgeColor: 'green',
    bgClass: 'bg-green-100 dark:bg-green-500/20',
    textClass: 'text-green-600 dark:text-green-400',
    icon: `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
  }
}

/**
 * Format date for display
 */
function formatDateTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/**
 * Show signing instructions modal after generating a document
 */
function showSigningInstructionsModal(minutaId) {
  const stepCircle = (num) => `<span class="flex-shrink-0 w-7 h-7 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-bold">${num}</span>`
  const manualCircle = (num) => `<span class="flex-shrink-0 w-7 h-7 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center text-sm font-bold">${num}</span>`

  const modalContent = `
    <div class="space-y-4">
      <!-- Success header -->
      <div class="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-500/10 rounded-xl border border-green-200 dark:border-green-500/20">
        <svg class="w-8 h-8 text-green-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
        <div>
          <p class="font-bold text-green-800 dark:text-green-200">${S.minutas.pdfGenerated}</p>
          <p class="text-sm text-green-600 dark:text-green-400">${S.minutas.pdfGeneratedDesc}</p>
        </div>
      </div>

      <!-- Digital signature instructions -->
      <div class="p-4 bg-blue-50 dark:bg-blue-500/5 rounded-xl border border-blue-100 dark:border-blue-500/20">
        <div class="flex items-center gap-2 mb-4">
          <svg class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
          </svg>
          <p class="font-bold text-slate-900 dark:text-white">${S.minutas.signDigitally}</p>
        </div>
        <div class="space-y-3">
          <div class="flex gap-3 items-start">
            ${stepCircle(1)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.download}</strong> - ${S.minutas.downloadDesc}</div>
          </div>
          <div class="flex gap-3 items-start">
            ${stepCircle(2)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.sign}</strong> - ${S.minutas.signDesc} <a href="https://www.autenticacao.gov.pt/a-chave-movel-digital" target="_blank" class="text-blue-500 underline">Autenticacao.gov</a> ${S.minutas.signDescSuffix}</div>
          </div>
          <div class="flex gap-3 items-start">
            ${stepCircle(3)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.uploadPortal}</strong> - ${S.minutas.uploadPortalDesc}</div>
          </div>
          <div class="flex gap-3 items-start">
            ${stepCircle(4)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.downloadSigned}</strong> - ${S.minutas.downloadSignedDesc}</div>
          </div>
          <div class="flex gap-3 items-start">
            ${stepCircle(5)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.uploadElios}</strong> - ${S.minutas.uploadEliosDesc}</div>
          </div>
        </div>
      </div>

      <!-- Manual signature instructions -->
      <div class="p-4 bg-orange-50 dark:bg-orange-500/5 rounded-xl border border-orange-100 dark:border-orange-500/20">
        <div class="flex items-center gap-2 mb-4">
          <svg class="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
          </svg>
          <p class="font-bold text-slate-900 dark:text-white">${S.minutas.signManually}</p>
        </div>
        <div class="space-y-3">
          <div class="flex gap-3 items-start">
            ${manualCircle(1)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.print}</strong> - ${S.minutas.printDesc}</div>
          </div>
          <div class="flex gap-3 items-start">
            ${manualCircle(2)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.sign}</strong> - Assine o documento manualmente.</div>
          </div>
          <div class="flex gap-3 items-start">
            ${manualCircle(3)}
            <div class="text-sm text-slate-600 dark:text-slate-300"><strong>${S.minutas.scanUpload}</strong> - ${S.minutas.scanUploadDesc}</div>
          </div>
        </div>
      </div>

      <!-- Download button -->
      <button onclick="window.__downloadMinutaOriginal(${minutaId})" class="w-full btn btn-primary flex items-center justify-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
        </svg>
        ${S.minutas.downloadPdf}
      </button>
    </div>
  `

  const existing = document.getElementById('signing-instructions-modal')
  if (existing) existing.remove()

  const modalHtml = Modal({
    id: 'signing-instructions-modal',
    title: S.minutas.signingInstructions,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('signing-instructions-modal')" }
    ]
  })

  document.body.insertAdjacentHTML('beforeend', modalHtml)
  showModal('signing-instructions-modal')
}

/**
 * Show detail modal for a generated minuta
 */
function showMinutaDetailModal(minutaId) {
  const minuta = minutasGeradas.find(m => m.id === minutaId)
  if (!minuta) return

  const sc = getStatusConfig(minuta)
  const totalSig = minuta.total_signatarios || 0

  // Build status-specific content
  let statusContent = ''

  if (minuta.status === 'pendente_assinatura') {
    if (minuta.pode_upload && minuta.aguarda_segunda_assinatura) {
      // Second signer's turn
      const firstSignerName = minuta.assinado_por_nome || 'O outro signatario'
      statusContent = `
        <div class="p-4 bg-yellow-50 dark:bg-yellow-500/5 rounded-xl border border-yellow-200 dark:border-yellow-500/20">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
            </svg>
            <p class="font-bold text-slate-900 dark:text-white">${S.minutas.yourTurnToSign}</p>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300 mb-3">${S.minutas.firstSignerSigned(firstSignerName)}</p>
          <ol class="text-sm text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside mb-4">
            <li>Faca download do PDF ja assinado</li>
            <li>${S.minutas.addYourSignature}</li>
            <li>${S.minutas.uploadBothSignatures}</li>
          </ol>
          <div class="flex flex-col gap-2">
            <button onclick="window.__downloadMinutaOriginal(${minuta.id})" class="btn btn-primary w-full flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              ${S.minutas.downloadSignedPdf}
            </button>
            <button onclick="window.__showUploadSigned(${minuta.id})" class="btn btn-success w-full flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m4-8l-4-4m0 0L16 8m4-4v12"/></svg>
              ${S.minutas.uploadSignedFile}
            </button>
          </div>
        </div>
      `
    } else if (!minuta.pode_upload && minuta.aguarda_segunda_assinatura) {
      // First signer already signed, waiting
      statusContent = `
        <div class="p-4 bg-yellow-50 dark:bg-yellow-500/5 rounded-xl border border-yellow-200 dark:border-yellow-500/20">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <p class="font-bold text-slate-900 dark:text-white">${S.minutas.awaiting2nd}</p>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300">${S.minutas.awaitingPartner}</p>
        </div>
      `
    } else if (minuta.pode_upload) {
      // First signer (or single sig) - can sign
      statusContent = `
        <div class="p-4 bg-blue-50 dark:bg-blue-500/5 rounded-xl border border-blue-100 dark:border-blue-500/20">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
            <p class="font-bold text-slate-900 dark:text-white">${S.minutas.nextSteps}</p>
          </div>
          <ol class="text-sm text-slate-600 dark:text-slate-300 space-y-1 list-decimal list-inside mb-3">
            <li>Faca download do PDF original</li>
            <li>${S.minutas.signViaGov}</li>
            <li>${S.minutas.uploadSignedDoc}</li>
          </ol>
          ${totalSig > 1 ? `<p class="text-xs text-slate-500 dark:text-slate-400 mb-3">${S.minutas.afterSignNote}</p>` : ''}
          <div class="flex flex-col gap-2">
            <button onclick="window.__downloadMinutaOriginal(${minuta.id})" class="btn btn-primary w-full flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              ${S.minutas.downloadOriginalPdf}
            </button>
            <button onclick="window.__showUploadSigned(${minuta.id})" class="btn btn-success w-full flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m4-8l-4-4m0 0L16 8m4-4v12"/></svg>
              ${S.minutas.uploadSignedFile}
            </button>
          </div>
        </div>
      `
    } else {
      // Non-signatory or not their turn
      statusContent = `
        <div class="p-4 bg-orange-50 dark:bg-orange-500/5 rounded-xl border border-orange-100 dark:border-orange-500/20">
          <div class="flex items-center gap-2 mb-3">
            <svg class="w-5 h-5 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            <p class="font-bold text-slate-900 dark:text-white">${S.minutas.pendingSignature}</p>
          </div>
          <p class="text-sm text-slate-600 dark:text-slate-300">${S.minutas.awaitingSignatories}</p>
        </div>
      `
    }
  } else if (minuta.status === 'verificado') {
    statusContent = `
      <div class="p-4 bg-green-50 dark:bg-green-500/5 rounded-xl border border-green-200 dark:border-green-500/20">
        <div class="flex items-center gap-2 mb-2">
          <svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
          </svg>
          <p class="font-bold text-green-800 dark:text-green-200">${S.minutas.verified}</p>
        </div>
        <p class="text-sm text-green-600 dark:text-green-400">${minuta.assinado_em ? S.minutas.documentVerified : S.minutas.documentVerifiedNoSign}</p>
      </div>
    `
  }

  // Build audit trail
  let auditTrail = ''
  const hasAnySignature = minuta.assinado_em || minuta.verificado_em
  if (hasAnySignature || minuta.status === 'verificado') {
    const entries = []

    // Always show created
    entries.push(`
      <div class="flex items-start gap-3">
        <div class="flex flex-col items-center">
          <div class="w-3 h-3 bg-blue-500 rounded-full mt-1"></div>
          ${(minuta.assinado_em || minuta.verificado_em) ? '<div class="w-0.5 h-8 bg-slate-200 dark:bg-slate-700"></div>' : ''}
        </div>
        <div>
          <p class="text-sm font-medium text-slate-900 dark:text-white">${S.minutas.created}</p>
          <p class="text-xs text-slate-500">${formatDateTime(minuta.criado_em)}</p>
        </div>
      </div>
    `)

    if (minuta.assinado_em) {
      const sigLabel = totalSig > 1 ? S.minutas.firstSignature : S.minutas.signed
      const sigName = minuta.assinado_por_nome ? ` por ${minuta.assinado_por_nome}` : ''
      entries.push(`
        <div class="flex items-start gap-3">
          <div class="flex flex-col items-center">
            <div class="w-3 h-3 bg-orange-500 rounded-full mt-1"></div>
            ${(minuta.segundo_assinado_em || minuta.verificado_em) ? '<div class="w-0.5 h-8 bg-slate-200 dark:bg-slate-700"></div>' : ''}
          </div>
          <div>
            <p class="text-sm font-medium text-slate-900 dark:text-white">${sigLabel}${sigName}</p>
            <p class="text-xs text-slate-500">${formatDateTime(minuta.assinado_em)}</p>
          </div>
        </div>
      `)
    }

    if (minuta.segundo_assinado_em) {
      const sigName2 = minuta.segundo_assinante_nome ? ` por ${minuta.segundo_assinante_nome}` : ''
      entries.push(`
        <div class="flex items-start gap-3">
          <div class="flex flex-col items-center">
            <div class="w-3 h-3 bg-orange-500 rounded-full mt-1"></div>
            ${minuta.verificado_em ? '<div class="w-0.5 h-8 bg-slate-200 dark:bg-slate-700"></div>' : ''}
          </div>
          <div>
            <p class="text-sm font-medium text-slate-900 dark:text-white">${S.minutas.secondSignature}${sigName2}</p>
            <p class="text-xs text-slate-500">${formatDateTime(minuta.segundo_assinado_em)}</p>
          </div>
        </div>
      `)
    }

    if (minuta.verificado_em) {
      entries.push(`
        <div class="flex items-start gap-3">
          <div class="flex flex-col items-center">
            <div class="w-3 h-3 bg-green-500 rounded-full mt-1"></div>
          </div>
          <div>
            <p class="text-sm font-medium text-slate-900 dark:text-white">${S.minutas.verified}</p>
            <p class="text-xs text-slate-500">${formatDateTime(minuta.verificado_em)}</p>
          </div>
        </div>
      `)
    }

    auditTrail = `
      <div class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
        <div class="flex items-center gap-2 mb-4">
          <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <p class="font-semibold text-sm text-slate-900 dark:text-white">${S.minutas.documentHistory}</p>
        </div>
        <div class="space-y-0">
          ${entries.join('')}
        </div>
      </div>
    `
  }

  // Verification section (only for verified)
  let verificationSection = ''
  if (minuta.status === 'verificado' && (minuta.codigo_verificacao || minuta.hash_assinado)) {
    verificationSection = `
      <div class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
        <div class="flex items-center gap-2 mb-3">
          <svg class="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
          </svg>
          <p class="font-semibold text-sm text-slate-900 dark:text-white">${S.minutas.digitalCertification}</p>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">${S.minutas.certificationDesc}</p>
        ${minuta.codigo_verificacao ? `
          <div class="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg mb-2">
            <div>
              <p class="text-xs text-slate-400">${S.minutas.verificationCode}</p>
              <p class="font-mono font-bold text-blue-600 dark:text-blue-400">${minuta.codigo_verificacao}</p>
            </div>
            <button onclick="navigator.clipboard.writeText('${minuta.codigo_verificacao}');this.textContent='${S.common.copied}';setTimeout(()=>this.textContent='${S.common.copy}',1500)" class="text-xs text-blue-500 hover:text-blue-600 px-2 py-1">${S.common.copy}</button>
          </div>
        ` : ''}
        ${minuta.hash_assinado ? `
          <div class="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg mb-2">
            <div class="min-w-0 flex-1 mr-2">
              <p class="text-xs text-slate-400">${S.minutas.documentHash}</p>
              <p class="font-mono text-xs text-slate-500 truncate">${minuta.hash_assinado}</p>
            </div>
            <button onclick="navigator.clipboard.writeText('${minuta.hash_assinado}');this.textContent='${S.common.copied}';setTimeout(()=>this.textContent='${S.common.copy}',1500)" class="text-xs text-blue-500 hover:text-blue-600 px-2 py-1 flex-shrink-0">${S.common.copy}</button>
          </div>
        ` : ''}
        <p class="text-xs text-slate-400 dark:text-slate-500 text-center">${S.minutas.verifyAt}</p>
      </div>
    `
  }

  // Action buttons for verified docs
  let verifiedActions = ''
  if (minuta.status === 'verificado') {
    verifiedActions = `
      <div class="flex flex-col gap-2">
        <button onclick="window.__viewMinutaPDF(${minuta.id})" class="btn btn-primary w-full flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          ${S.minutas.viewDocument}
        </button>
        ${minuta.pode_imprimir ? `
          <button onclick="window.__printMinuta(${minuta.id})" class="btn btn-success w-full flex items-center justify-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
            ${S.minutas.printDocument}
          </button>
        ` : ''}
      </div>
    `
  }

  // Delete button (only creator, pending with no signatures)
  const currentUser = getUser()
  const isCreator = currentUser && String(minuta.criado_por_id) === String(currentUser.id)
  let deleteBtn = ''
  if (isCreator && minuta.status === 'pendente_assinatura' && !minuta.assinado_por_id) {
    deleteBtn = `
      <button onclick="window.__deleteMinutaFromDetail(${minuta.id})" class="w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl p-3 text-sm font-medium flex items-center justify-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        ${S.minutas.deleteDocument}
      </button>
    `
  }

  const modalContent = `
    <div class="space-y-4">
      <!-- Header -->
      <div class="text-center py-2">
        <div class="w-16 h-16 ${sc.bgClass} rounded-full flex items-center justify-center mx-auto mb-3 ${sc.textClass}">
          ${sc.icon}
        </div>
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">${minuta.titulo || minuta.nome || S.common.document}</h3>
        <div class="mt-2">
          <span class="inline-block px-3 py-1 text-xs font-semibold rounded-full ${getBadgeClasses(sc.badgeColor)}">${sc.label}</span>
        </div>
        <p class="text-xs text-slate-400 mt-2">Criado em ${formatDate(minuta.criado_em)}</p>
      </div>

      ${statusContent}
      ${verifiedActions}
      ${auditTrail}
      ${verificationSection}
      ${deleteBtn}
    </div>
  `

  const existing = document.getElementById('minuta-detail-modal')
  if (existing) existing.remove()

  const modalHtml = Modal({
    id: 'minuta-detail-modal',
    title: S.common.document,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.close, variant: 'secondary', onclick: "window.hideModal('minuta-detail-modal')" }
    ]
  })

  document.body.insertAdjacentHTML('beforeend', modalHtml)
  showModal('minuta-detail-modal')
}

/**
 * Get badge Tailwind classes by color name
 */
function getBadgeClasses(color) {
  const map = {
    green: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
    orange: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300'
  }
  return map[color] || map.blue
}

/**
 * Show upload signed PDF modal
 */
function showUploadSignedModal(minutaId) {
  const existing = document.getElementById('upload-signed-modal')
  if (existing) existing.remove()

  const modalContent = `
    <div class="space-y-4">
      <p class="text-sm text-slate-600 dark:text-slate-300">
        Selecione o ficheiro PDF assinado para fazer upload.
      </p>
      ${FileUpload({
        id: 'signed-pdf-upload',
        accept: '.pdf,application/pdf',
        maxSize: 10 * 1024 * 1024,
        label: 'Ficheiro PDF Assinado',
        hint: 'Apenas ficheiros PDF ate 10MB'
      })}
    </div>
  `

  const modalHtml = Modal({
    id: 'upload-signed-modal',
    title: S.minutas.uploadSignedFile,
    content: modalContent,
    size: 'md',
    actions: [
      { text: S.common.cancel, variant: 'secondary', onclick: "window.hideModal('upload-signed-modal')" },
      { text: S.common.send, variant: 'primary', onclick: `window.__submitSignedUpload(${minutaId})` }
    ]
  })

  document.body.insertAdjacentHTML('beforeend', modalHtml)
  showModal('upload-signed-modal')
}

/**
 * Submit signed PDF upload
 */
async function submitSignedUpload(minutaId) {
  const file = getSelectedFile('signed-pdf-upload')
  if (!file) {
    alert('Selecione um ficheiro PDF')
    return
  }

  if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
    alert('Apenas ficheiros PDF sao permitidos')
    return
  }

  const btn = document.querySelector('#upload-signed-modal .btn-primary')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner"></span> ${S.common.processing}`
  }

  try {
    const response = await uploadMinutaAssinada(minutaId, file)
    if (response.success || response.status === 'success') {
      hideModal('upload-signed-modal')
      hideModal('minuta-detail-modal')
      await loadGeradas()

      if (response.novo_status === 'verificado') {
        alert('Documento assinado e verificado com sucesso!')
      } else if (response.aguarda_segunda_assinatura) {
        alert('Assinatura registada. Aguarde que o outro signatario assine.')
      }
    } else {
      alert(response.error || response.message || 'Erro ao enviar ficheiro')
      if (btn) { btn.disabled = false; btn.textContent = S.common.send }
    }
  } catch (e) {
    console.error('Error uploading signed PDF:', e)
    alert('Erro ao enviar ficheiro')
    if (btn) { btn.disabled = false; btn.textContent = S.common.send }
  }
}

/**
 * Download minuta original PDF for signing
 */
async function downloadMinutaOriginal(minutaId) {
  try {
    const blob = await downloadMinutaPDF(minutaId, 'original')
    const isPdf = blob.type === 'application/pdf'
    const ext = isPdf ? '.pdf' : '.html'
    // Build filename from minuta title
    const minuta = minutasGeradas.find(m => m.id === minutaId || m.id === String(minutaId))
    const title = minuta?.titulo || `minuta_${minutaId}`
    const filename = title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_àáâãéèêíïóôõúüçñ]/g, '') + ext
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    // Delay revoke for Safari compatibility (needs time to process download)
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  } catch (e) {
    console.error('Error downloading PDF:', e)
    alert(S.minutas.errorDownload)
  }
}

/**
 * View verified minuta in new tab (PDF or HTML)
 * Uses iframe fallback for Safari compatibility
 */
async function viewMinutaPDF(minutaId) {
  try {
    const blob = await downloadMinutaPDF(minutaId, 'imprimir')
    const url = URL.createObjectURL(blob)
    // Try window.open first, fallback to iframe modal for Safari
    const newWindow = window.open(url, '_blank')
    if (!newWindow || newWindow.closed) {
      // Safari blocked popup — show inline via iframe modal
      showDocumentViewer(url, blob.type)
    } else {
      setTimeout(() => URL.revokeObjectURL(url), 5000)
    }
  } catch (e) {
    console.error('Error viewing document:', e)
    alert(S.minutas.errorView)
  }
}

/**
 * Show document in a fullscreen iframe modal (Safari fallback)
 */
function showDocumentViewer(url, mimeType) {
  // Remove existing viewer if any
  const existing = document.getElementById('doc-viewer-overlay')
  if (existing) existing.remove()

  const overlay = document.createElement('div')
  overlay.id = 'doc-viewer-overlay'
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.8);display:flex;flex-direction:column;'

  const toolbar = document.createElement('div')
  toolbar.style.cssText = 'display:flex;justify-content:flex-end;padding:0.75rem 1rem;gap:0.75rem;background:#1E293B;'

  const closeBtn = document.createElement('button')
  closeBtn.textContent = S.common.close
  closeBtn.style.cssText = 'color:white;background:#EF4444;border:none;padding:0.5rem 1rem;border-radius:0.5rem;font-size:0.875rem;cursor:pointer;'
  closeBtn.onclick = () => { overlay.remove(); URL.revokeObjectURL(url) }

  toolbar.appendChild(closeBtn)
  overlay.appendChild(toolbar)

  const iframe = document.createElement('iframe')
  iframe.style.cssText = 'flex:1;border:none;background:white;'
  iframe.src = url
  overlay.appendChild(iframe)

  document.body.appendChild(overlay)
}

/**
 * Print verified minuta
 * Uses hidden iframe for Safari-compatible printing
 */
async function printMinuta(minutaId) {
  try {
    const blob = await downloadMinutaPDF(minutaId, 'imprimir')
    const isPdf = blob.type === 'application/pdf'

    if (isPdf) {
      // For PDFs: use iframe to trigger print
      const url = URL.createObjectURL(blob)
      const iframe = document.createElement('iframe')
      iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;'
      iframe.src = url
      iframe.onload = () => {
        try {
          iframe.contentWindow.focus()
          iframe.contentWindow.print()
        } catch (e) {
          // Cross-origin fallback: open in new tab
          window.open(url, '_blank')
        }
        setTimeout(() => { document.body.removeChild(iframe); URL.revokeObjectURL(url) }, 3000)
      }
      document.body.appendChild(iframe)
    } else {
      // For HTML: write content to iframe and print
      const htmlContent = await blob.text()
      const iframe = document.createElement('iframe')
      iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;'
      document.body.appendChild(iframe)
      iframe.contentDocument.open()
      iframe.contentDocument.write(htmlContent)
      iframe.contentDocument.close()
      iframe.contentWindow.focus()
      setTimeout(() => {
        iframe.contentWindow.print()
        setTimeout(() => document.body.removeChild(iframe), 3000)
      }, 300)
    }
  } catch (e) {
    console.error('Error printing:', e)
    alert(S.minutas.errorPrint)
  }
}

/**
 * Delete minuta from detail modal
 */
async function deleteMinutaFromDetail(minutaId) {
  if (!confirm(S.minutas.confirmDeleteMinuta)) return

  const response = await api('delete_minuta', { id: minutaId }, true)
  if (response.success) {
    hideModal('minuta-detail-modal')
    await loadGeradas()
  } else {
    alert(response.error || S.minutas.errorDelete)
  }
}

// ============================================
// Month Dropdown Menu
// ============================================

/**
 * Build month menu items from available months (backend data)
 */
function buildMonthMenuItems() {
  // Always include current month even if no minutas yet
  const now = new Date()
  const currentMonth = now.getMonth() + 1
  const currentYear = now.getFullYear()
  const hasCurrentMonth = minutasMesesDisponiveis.some(m => parseInt(m.mes) === currentMonth && parseInt(m.ano) === currentYear)

  let items = ''
  if (!hasCurrentMonth) {
    const isSelected = geradasMonth === currentMonth && geradasYear === currentYear
    items += `<button onclick="window.__selectMonth(${currentMonth}, ${currentYear})" class="partilha-month-menu-item ${isSelected ? 'active' : ''}">${MESES[currentMonth - 1]} ${currentYear}</button>`
  }

  for (const m of minutasMesesDisponiveis) {
    const mes = parseInt(m.mes)
    const ano = parseInt(m.ano)
    const isSelected = mes === geradasMonth && ano === geradasYear
    items += `<button onclick="window.__selectMonth(${mes}, ${ano})" class="partilha-month-menu-item ${isSelected ? 'active' : ''}">${MESES[mes - 1]} ${ano}</button>`
  }

  if (!items) {
    const isSelected = geradasMonth === currentMonth && geradasYear === currentYear
    items = `<button onclick="window.__selectMonth(${currentMonth}, ${currentYear})" class="partilha-month-menu-item ${isSelected ? 'active' : ''}">${MESES[currentMonth - 1]} ${currentYear}</button>`
  }

  return items
}

function toggleGeradasMonthMenu() {
  const menu = document.getElementById('geradas-month-menu')
  if (menu) menu.classList.toggle('hidden')
}

function selectGeradasMonth(mes, ano) {
  const menu = document.getElementById('geradas-month-menu')
  if (menu) menu.classList.add('hidden')
  geradasMonth = mes
  geradasYear = ano
  loadGeradas()
}

// Close month menu on outside click
document.addEventListener('click', (e) => {
  const menu = document.getElementById('geradas-month-menu')
  if (menu && !menu.classList.contains('hidden')) {
    if (!e.target.closest('.partilha-month-btn') && !e.target.closest('.partilha-month-menu')) {
      menu.classList.add('hidden')
    }
  }
})

/**
 * Show report generation modal
 */
function showReportModal() {
  const now = new Date()
  const isCurrentMonth = geradasMonth === (now.getMonth() + 1) && geradasYear === now.getFullYear()
  const isPremium = minutasQuota.is_premium
  const canGenerate = isPremium || isCurrentMonth

  let content = ''
  if (!canGenerate) {
    // Premium gate
    content = `
      <div class="text-center py-4">
        <div class="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
          </svg>
        </div>
        <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">Funcionalidade Premium</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Gere relatorios de meses anteriores com o plano Premium.
        </p>
        <button onclick="hideModal('report-modal'); window.location.hash='/premium'"
          class="btn btn-primary w-full" style="background: #F97316;">
          Subscreva Agora
        </button>
      </div>
    `
  } else {
    // Report preview
    const monthLabel = `${MESES[geradasMonth - 1]} ${geradasYear}`
    content = `
      <div id="report-body">
        <div class="text-center mb-6">
          <div class="w-16 h-16 bg-blue-100 dark:bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Relatorio de Acordos</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400">${monthLabel}</p>
        </div>

        <div class="space-y-3 mb-6">
          <p class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">O relatorio inclui:</p>
          <div class="space-y-2">
            ${[
              { icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>', text: 'Lista de todos os documentos' },
              { icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>', text: 'Informacao dos signatarios' },
              { icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>', text: 'Estado dos documentos' },
              { icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14"/>', text: 'Codigos de verificacao' },
              { icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>', text: 'Hashes SHA-256' }
            ].map(item => `
              <div class="flex items-center gap-3">
                <svg class="w-5 h-5 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">${item.icon}</svg>
                <span class="text-sm text-slate-700 dark:text-slate-300">${item.text}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <button id="send-report-btn" onclick="window.__sendReport()" class="btn btn-primary w-full flex items-center justify-center gap-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
          Enviar por Email
        </button>
      </div>
    `
  }

  const modalHtml = Modal({
    id: 'report-modal',
    title: canGenerate ? '' : '',
    content,
    buttons: []
  })

  document.body.insertAdjacentHTML('beforeend', modalHtml)
  showModal('report-modal')
}

/**
 * Send report via email
 */
async function sendReport() {
  const btn = document.getElementById('send-report-btn')
  if (btn) {
    btn.disabled = true
    btn.innerHTML = `<span class="spinner spinner-sm"></span> ${S.common.processing}`
  }

  try {
    const res = await generateMinutasReport(geradasMonth, geradasYear, 'email')
    if (res.success || res.status === 'success') {
      // Show success state
      const body = document.getElementById('report-body')
      if (body) {
        body.innerHTML = `
          <div class="text-center py-4">
            <div class="w-16 h-16 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg class="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">Relatorio Enviado</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Verifique a sua caixa de email para aceder ao relatorio completo.
            </p>
            <button onclick="hideModal('report-modal')" class="btn btn-secondary w-full">${S.common.close}</button>
          </div>
        `
      }
    } else {
      alert(res.error || 'Erro ao gerar relatorio')
      if (btn) {
        btn.disabled = false
        btn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg> Enviar por Email`
      }
    }
  } catch (e) {
    alert('Erro ao gerar relatorio')
    if (btn) {
      btn.disabled = false
      btn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg> Enviar por Email`
    }
  }
}

/**
 * Render content
 */
function renderContent() {
  const container = document.getElementById('minutas-content')
  if (!container) return

  if (isLoading) {
    container.innerHTML = `
      <div class="flex items-center justify-center py-20">
        <span class="spinner"></span>
      </div>
    `
    return
  }

  // Template detail view
  if (selectedMinuta) {
    const requiredFields = selectedMinuta.required_fields || []

    if (showForm) {
      // Form view
      container.innerHTML = `
        <div class="fade-in">
          <button onclick="window.__backToInfo()" class="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-6 hover:text-slate-700 dark:hover:text-slate-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            ${S.common.back}
          </button>

          ${Card({ content: `
            <div class="space-y-4">
              <h2 class="text-lg font-bold text-slate-900 dark:text-white">${selectedMinuta.title || ''}</h2>

              <form id="minuta-form" class="space-y-4">
                ${requiredFields.map(field => renderFormField(field)).join('')}
              </form>

              ${(() => {
                const prem = minutasQuota.is_premium
                const limite = minutasQuota.limite
                const remaining = limite !== null ? Math.max(0, limite - (minutasQuota.usado || 0)) : null
                const canGenerate = prem || remaining === null || remaining > 0

                if (!canGenerate) {
                  return `
                    <div class="pt-4 text-center">
                      <div class="w-14 h-14 bg-orange-100 dark:bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <svg class="w-7 h-7 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
                        </svg>
                      </div>
                      <p class="font-semibold text-slate-900 dark:text-white mb-1">Limite atingido</p>
                      <p class="text-sm text-slate-500 dark:text-slate-400 mb-1">Ja utilizou os seus ${limite} documentos gratuitos.</p>
                      <p class="text-xs text-slate-400 dark:text-slate-500 mb-4">Uma subscricao para toda a familia.</p>
                      <button onclick="window.location.hash='/premium'" class="btn btn-primary w-full">Ver Elios Premium Familia</button>
                    </div>
                  `
                }

                return `
                  <div class="pt-4">
                    ${Button({
                      text: 'Gerar Documento',
                      variant: 'primary',
                      full: true,
                      onclick: 'window.__generateMinuta()'
                    })}
                  </div>
                  ${!prem && remaining !== null && remaining > 0 ? `<p class="text-xs text-orange-500 text-center mt-2">Tem ${remaining} documento(s) gratuito(s) restante(s).</p>` : ''}
                  <p class="text-xs text-slate-400 dark:text-slate-500 text-center mt-1">
                    O documento sera guardado e aberto para impressao.
                  </p>
                `
              })()}
            </div>
          `})}
        </div>
      `
    } else {
      // Info view
      container.innerHTML = `
        <div class="fade-in">
          <button onclick="window.__backToList()" class="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-6 hover:text-slate-700 dark:hover:text-slate-200">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
            ${S.common.back}
          </button>

          ${Card({ content: `
            <div class="space-y-4">
              <div class="flex items-start justify-between">
                <div>
                  <h2 class="text-xl font-bold text-slate-900 dark:text-white">${selectedMinuta.title || selectedMinuta.nome || ''}</h2>
                  ${selectedMinuta.premium ? `<span class="inline-flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 mt-1">
                    <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                    ${S.common.premium}
                  </span>` : ''}
                </div>
              </div>

              <p class="text-slate-600 dark:text-slate-300">${selectedMinuta.description || selectedMinuta.descricao || ''}</p>

              ${requiredFields.length > 0 ? `
                <div class="border-t border-slate-200 dark:border-slate-700 pt-4">
                  <h3 class="font-medium text-slate-900 dark:text-white mb-3">Campos a preencher:</h3>
                  <ul class="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                    ${requiredFields.map(f => `<li class="flex items-center gap-2">
                      <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                      ${f.label}
                    </li>`).join('')}
                  </ul>
                </div>
              ` : ''}

              <div class="pt-4">
                ${Button({
                  text: 'Preencher Documento',
                  variant: 'primary',
                  full: true,
                  onclick: 'window.__showForm()'
                })}
              </div>
            </div>
          `})}
        </div>
      `
    }
    return
  }

  // List view
  container.innerHTML = `
    <!-- Tabs -->
    <div class="tab-nav mb-6">
      <button class="tab-btn ${activeTab === 'templates' ? 'active' : ''}" onclick="window.__setTab('templates')">
        Modelos
      </button>
      <button class="tab-btn ${activeTab === 'geradas' ? 'active' : ''}" onclick="window.__setTab('geradas')">
        Geradas${geradasTotal > 0 ? ` (${geradasTotal})` : ''}
      </button>
    </div>

    ${activeTab === 'templates' ? renderTemplates() : renderGeradas()}
  `
}

/**
 * Render templates list - shows categories first, then templates when category selected
 */
function renderTemplates() {
  // If a category is selected, show its templates
  if (selectedCategory) {
    return renderCategoryTemplates(selectedCategory)
  }

  // Show categories list
  if (categories.length === 0) {
    return EmptyState({
      icon: `<svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>`,
      title: 'Sem modelos disponiveis',
      message: 'Os modelos de minutas estarao disponiveis em breve.'
    })
  }

  return `
    <div class="space-y-3">
      ${categories.map(cat => {
        const colors = getCategoryColor(cat.icon)
        const templateCount = cat.templates ? cat.templates.length : 0
        return Card({ content: `
        <div class="flex items-center justify-between cursor-pointer" onclick="window.__selectCategory('${cat.id}')">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 ${colors.bg} rounded-xl flex items-center justify-center ${colors.text} flex-shrink-0">
              ${getCategoryIcon(cat.icon)}
            </div>
            <div class="min-w-0">
              <p class="font-medium text-slate-900 dark:text-white">${cat.name}</p>
              ${cat.description ? `<p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${cat.description}</p>` : ''}
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">${templateCount} modelo${templateCount !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <svg class="w-5 h-5 text-slate-400 flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </div>
      `})}).join('')}
    </div>
  `
}

/**
 * Render templates for a specific category
 */
function renderCategoryTemplates(category) {
  const templates = category.templates || []
  const colors = getCategoryColor(category.icon)

  if (templates.length === 0) {
    return `
      <button onclick="window.__backToCategories()" class="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-6 hover:text-slate-700 dark:hover:text-slate-200">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
        ${S.common.back}
      </button>
      ${EmptyState({
        icon: `<svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>`,
        title: 'Sem modelos nesta categoria',
        message: 'Os modelos estarao disponiveis em breve.'
      })}
    `
  }

  return `
    <button onclick="window.__backToCategories()" class="flex items-center gap-2 text-slate-500 dark:text-slate-400 mb-6 hover:text-slate-700 dark:hover:text-slate-200">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
      </svg>
      ${S.common.back}
    </button>

    <div class="flex items-center gap-3 mb-6">
      <div class="w-10 h-10 ${colors.bg} rounded-xl flex items-center justify-center ${colors.text}">
        ${getCategoryIcon(category.icon)}
      </div>
      <h2 class="text-lg font-bold text-slate-900 dark:text-white">${category.name}</h2>
    </div>

    <div class="space-y-3">
      ${templates.map(t => Card({ content: `
        <div class="cursor-pointer" onclick="window.__selectTemplate('${t.id}')">
          <div class="flex items-center justify-between">
            <p class="font-medium text-slate-900 dark:text-white">${t.title}</p>
            <div class="flex items-center gap-2 ml-4">
              ${t.premium ? `<span class="text-orange-500">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </span>` : ''}
              <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </div>
          ${t.description ? `<p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${t.description}</p>` : ''}
        </div>
      `})).join('')}
    </div>
  `
}

/**
 * Render generated minutas with filter chips, month selector, and report
 */
function renderGeradas() {
  const filters = [
    { key: 'todos', label: 'Todos', color: 'blue' },
    { key: 'pendente_assinatura', label: 'Pendentes', color: 'orange' },
    { key: 'verificado', label: 'Verificados', color: 'green' },
    { key: 'eliminado', label: 'Eliminados', color: 'red' }
  ]

  const filterChips = filters.map(f => {
    const isActive = geradasFilter === f.key
    const activeClasses = {
      blue: 'bg-blue-500 text-white',
      orange: 'bg-orange-500 text-white',
      green: 'bg-green-500 text-white',
      red: 'bg-red-500 text-white'
    }
    const inactiveClass = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
    return `<button onclick="window.__setGeradasFilter('${f.key}')"
      class="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${isActive ? activeClasses[f.color] : inactiveClass}">
      ${f.label}
    </button>`
  }).join('')

  const monthLabel = `${MESES[geradasMonth - 1]} ${geradasYear}`

  // Document list or loading/empty
  let listContent = ''
  if (isLoadingGeradas) {
    listContent = `
      <div class="flex items-center justify-center py-16">
        <span class="spinner"></span>
      </div>`
  } else if (minutasGeradas.length === 0) {
    const emptyMsg = geradasFilter !== 'todos'
      ? 'Sem documentos com o estado selecionado neste mes.'
      : 'Sem documentos gerados neste mes.'
    listContent = EmptyState({
      icon: `<svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>`,
      title: 'Sem documentos',
      message: emptyMsg
    })
  } else {
    listContent = `
      <div class="space-y-3">
        ${minutasGeradas.map(m => {
          const isDeleted = m.eliminado == 1
          if (isDeleted) {
            const deletedCreator = m.criado_por_nome || S.common.familiar
            return Card({ content: `
              <div class="opacity-40 pointer-events-none select-none">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0 text-slate-400">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="font-medium text-slate-400 truncate">${m.titulo || 'Documento eliminado'}</p>
                    <div class="flex items-center gap-2 mt-1">
                      <span class="inline-block px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">Eliminado</span>
                      <span class="text-xs text-slate-300">${formatDate(m.criado_em)}</span>
                    </div>
                    <p class="text-xs text-slate-300 mt-0.5">Criado por ${deletedCreator}</p>
                  </div>
                </div>
              </div>
            `})
          }
          const sc = getStatusConfig(m)
          const creatorName = m.criado_por_nome || S.common.familiar
          return Card({ content: `
            <div class="cursor-pointer" onclick="window.__showMinutaDetail(${m.id})">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 ${sc.bgClass} rounded-xl flex items-center justify-center flex-shrink-0 ${sc.textClass}">
                  ${sc.icon}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-medium text-slate-900 dark:text-white truncate">${m.titulo || m.nome || S.common.document}</p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${getBadgeClasses(sc.badgeColor)}">${sc.label}</span>
                    <span class="text-xs text-slate-400">${formatDate(m.criado_em)}</span>
                  </div>
                  <p class="text-xs text-slate-400 mt-0.5">Criado por ${creatorName}</p>
                  ${m.pode_upload ? '<p class="text-xs text-red-500 font-semibold mt-1">A sua assinatura e necessaria</p>' : ''}
                </div>
                <svg class="w-5 h-5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </div>
            </div>
          `})
        }).join('')}
      </div>`
  }

  return `
    <!-- Status Filter Chips -->
    <div class="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1" style="scrollbar-width: none;">
      ${filterChips}
    </div>

    <!-- Month Selector + Report Button -->
    <div class="partilha-header-row mb-4">
      <div class="relative">
        <button onclick="window.__toggleMonthMenu()" class="partilha-month-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          <span>${monthLabel}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div id="geradas-month-menu" class="partilha-month-menu hidden">
          ${buildMonthMenuItems()}
        </div>
      </div>
      <button onclick="window.__showReport()" class="partilha-report-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        <span>Relatório</span>
      </button>
    </div>

    <!-- Document List -->
    ${listContent}
  `
}

/**
 * Render a form field based on type
 */
function renderFormField(field) {
  const value = formData[field.key] || ''

  // For parent_input type, show a select with family members
  if (field.type === 'parent_input' && familyData && familyData.membros && familyData.membros.length > 0) {
    return `
      <div class="space-y-1">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">${field.label}</label>
        <select
          name="${field.key}"
          onchange="window.__updateField('${field.key}', this.value)"
          class="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">${S.common.selectOption}</option>
          ${familyData.membros.map(m => {
            const name = getMemberName(m)
            return `<option value="${name}" ${value === name ? 'selected' : ''}>${name}</option>`
          }).join('')}
        </select>
      </div>
    `
  }

  // For child_input type, show a select with children
  if (field.type === 'child_input' && familyData && familyData.criancas && familyData.criancas.length > 0) {
    return `
      <div class="space-y-1">
        <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">${field.label}</label>
        <select
          name="${field.key}"
          onchange="window.__updateField('${field.key}', this.value)"
          class="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">${S.common.selectOption}</option>
          ${familyData.criancas.map(c => `<option value="${c.nome}" ${value === c.nome ? 'selected' : ''}>${c.nome}</option>`).join('')}
        </select>
      </div>
    `
  }

  // Input type mapping
  const inputType = {
    'text': 'text',
    'date': 'date',
    'number': 'number',
    'email': 'email',
    'phone': 'tel',
    'iban': 'text'
  }[field.type] || 'text'

  // Date fields: minimum is tomorrow
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
  const minAttr = field.type === 'date' ? `min="${tomorrow}"` : ''

  return `
    <div class="space-y-1">
      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">${field.label}</label>
      <input
        type="${inputType}"
        name="${field.key}"
        value="${value}"
        placeholder="${field.placeholder || ''}"
        ${minAttr}
        oninput="window.__updateFieldSilent('${field.key}', this.value)"
        class="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-400"
      />
    </div>
  `
}

/**
 * Format date
 */
function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('pt-PT', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

/**
 * Main render
 */
export function renderMinutas() {
  // Attach handlers
  window.__setTab = (tab) => {
    activeTab = tab
    selectedCategory = null // Reset category when switching tabs
    renderContent()
  }
  window.__selectCategory = selectCategory
  window.__backToCategories = backToCategories
  window.__selectTemplate = selectTemplate
  window.__backToList = () => {
    selectedMinuta = null
    showForm = false
    formData = {}
    renderContent()
  }
  window.__backToInfo = () => {
    showForm = false
    renderContent()
  }
  window.__showForm = showTemplateForm
  window.__updateField = updateFormField
  window.__updateFieldSilent = updateFormFieldSilent
  window.__generateMinuta = generateMinuta
  window.__downloadMinuta = downloadMinuta
  window.__deleteMinuta = deleteMinuta
  window.__showMinutaDetail = showMinutaDetailModal
  window.__downloadMinutaOriginal = downloadMinutaOriginal
  window.__viewMinutaPDF = viewMinutaPDF
  window.__printMinuta = printMinuta
  window.__showUploadSigned = showUploadSignedModal
  window.__submitSignedUpload = submitSignedUpload
  window.__deleteMinutaFromDetail = deleteMinutaFromDetail
  window.__setGeradasFilter = (f) => { geradasFilter = f; loadGeradas() }
  window.__toggleMonthMenu = toggleGeradasMonthMenu
  window.__selectMonth = selectGeradasMonth
  window.__showReport = showReportModal
  window.__sendReport = sendReport

  // Load data
  setTimeout(() => loadMinutas(), 100)

  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'minutas' })}
      </div>

      <!-- Mobile Header -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">${S.nav.minutas}</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="minutas-content" class="content-container">
          <div class="flex items-center justify-center py-20">
            <span class="spinner"></span>
          </div>
        </div>
      </main>
    </div>
  `
}
