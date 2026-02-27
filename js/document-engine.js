/**
 * Elios Document Engine — shared template rendering for marketing website tools
 * Ports substitution logic from app/js/pages/acordo.js (lines 2008-2211)
 * Used by: acordo-parental-digital-automatico.html, minutas-gratuitas.html
 */

// ============================================
// HTML Escaping
// ============================================

export function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// ============================================
// Date Formatting
// ============================================

export function formatDate(dateStr) {
  if (!dateStr) return ''
  const dateOnly = dateStr.replace(' ', 'T').split('T')[0]
  const parts = dateOnly.split('-')
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`
  return dateStr
}

// ============================================
// Condition Evaluation
// ============================================

export function evaluateCondition(condition, values) {
  if (!condition) return true
  // Parse "field == 'value'"
  const eqMatch = condition.match(/^(\w+)\s*==\s*'([^']*)'$/)
  if (eqMatch) {
    const [, key, expected] = eqMatch
    return (values[key] || '') === expected
  }
  // Parse "field != 'value'"
  const neqMatch = condition.match(/^(\w+)\s*!=\s*'([^']*)'$/)
  if (neqMatch) {
    const [, key, expected] = neqMatch
    return (values[key] || '') !== expected
  }
  return true
}

// ============================================
// Option Label Lookup
// ============================================

export function getOptionLabel(sections, fieldKey, value) {
  if (!value) return ''
  const baseKey = fieldKey.split(':')[0]
  for (const section of (sections || [])) {
    for (const field of (section.fields || [])) {
      if (field.key === baseKey && field.options) {
        const opt = field.options.find(o => o.value === value)
        if (opt) return opt.label
      }
    }
  }
  return value
}

// ============================================
// Field Validation Helpers
// ============================================

function todayStr() {
  return new Date().toISOString().split('T')[0]
}

function isCCField(key) {
  return (key.endsWith('_cc') || key === 'cc') && !key.includes('validade') && !key.includes('expiry')
}

function isNIFField(key) {
  return key.endsWith('_nif') || key === 'nif'
}

function isPhoneField(key, type) {
  return type === 'phone' || key.includes('phone') || key.includes('telefone')
}

function isBirthDateField(key) {
  return key.includes('nascimento')
}

function getValidationAttrs(field) {
  const key = field.key || ''
  const type = field.type || 'text'

  if (isCCField(key)) {
    return ` inputmode="numeric" pattern="[0-9]{8}" maxlength="8" data-validation="cc"`
  }
  if (isNIFField(key)) {
    return ` inputmode="numeric" pattern="[0-9]{9}" maxlength="9" data-validation="nif"`
  }
  if (isPhoneField(key, type)) {
    return ` inputmode="numeric" pattern="[0-9]{9}" maxlength="9" data-validation="phone"`
  }
  if (type === 'date' && isBirthDateField(key)) {
    return ` max="${todayStr()}" data-validation="date-past"`
  }
  if (type === 'date') {
    return ` min="${todayStr()}" data-validation="date-future"`
  }
  return ''
}

function errorSpan(fieldId) {
  return `<span class="field-error" id="${fieldId}_error"></span>`
}

// ============================================
// Field Rendering
// ============================================

export function renderField(field, value, fieldId, opts = {}) {
  const { onchange = '', disabled = false } = opts
  const val = value ?? field.default ?? ''
  const disabledAttr = disabled ? 'disabled' : ''
  const changeHandler = onchange ? `onchange="${onchange}"` : ''
  const inputHandler = onchange ? `oninput="${onchange}"` : ''
  const vAttrs = getValidationAttrs(field)

  switch (field.type) {
    case 'info_text':
      return `
        <div class="field-group">
          <label class="field-label">${escapeHtml(field.label)}</label>
          <div class="info-text-box">${escapeHtml(field.default || '')}</div>
        </div>`

    case 'select':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <select id="${fieldId}" name="${fieldId}" class="field-input" ${changeHandler} ${disabledAttr}>
            <option value="">-- Selecione --</option>
            ${(field.options || []).map(o =>
              `<option value="${escapeHtml(o.value)}" ${val === o.value ? 'selected' : ''}>${escapeHtml(o.label)}</option>`
            ).join('')}
          </select>
        </div>`

    case 'textarea':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <textarea id="${fieldId}" name="${fieldId}" class="field-input field-textarea" rows="4"
            placeholder="${escapeHtml(field.placeholder || '')}" ${inputHandler} ${disabledAttr}>${escapeHtml(val)}</textarea>
        </div>`

    case 'date':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <input type="date" id="${fieldId}" name="${fieldId}" class="field-input"
            value="${escapeHtml(val)}"${vAttrs} ${changeHandler} ${disabledAttr}>
          ${errorSpan(fieldId)}
        </div>`

    case 'number':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <input type="number" id="${fieldId}" name="${fieldId}" class="field-input"
            value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || '')}" ${inputHandler} ${disabledAttr}>
        </div>`

    case 'phone':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <input type="tel" id="${fieldId}" name="${fieldId}" class="field-input"
            value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || 'Ex: 912345678')}"${vAttrs} ${inputHandler} ${disabledAttr}>
          ${errorSpan(fieldId)}
        </div>`

    case 'email':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <input type="email" id="${fieldId}" name="${fieldId}" class="field-input"
            value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || 'email@exemplo.pt')}" ${inputHandler} ${disabledAttr}>
          ${errorSpan(fieldId)}
        </div>`

    case 'iban':
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <input type="text" id="${fieldId}" name="${fieldId}" class="field-input"
            value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || 'PT50 0000 0000 0000 0000 0000 0')}"
            maxlength="25" ${inputHandler} ${disabledAttr}>
        </div>`

    case 'parent_input':
    case 'child_input':
    case 'text':
    default: {
      const isCC = isCCField(field.key || '')
      const isNIF = isNIFField(field.key || '')
      const inputType = (isCC || isNIF) ? 'text' : 'text'
      return `
        <div class="field-group">
          <label class="field-label" for="${fieldId}">${escapeHtml(field.label)}</label>
          ${field.info ? `<p class="field-info">${escapeHtml(field.info)}</p>` : ''}
          <input type="${inputType}" id="${fieldId}" name="${fieldId}" class="field-input"
            value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || '')}"${vAttrs} ${inputHandler} ${disabledAttr}>
          ${(isCC || isNIF) ? errorSpan(fieldId) : ''}
        </div>`
    }
  }
}

// ============================================
// Field Validation
// ============================================

export function validateField(input) {
  if (!input) return true
  const vType = input.getAttribute('data-validation')
  if (!vType) return true

  const val = input.value.trim()
  const errorEl = document.getElementById(input.id + '_error')
  let errorMsg = ''

  if (val === '') {
    // Empty is OK (not required validation, just format validation)
    if (errorEl) { errorEl.textContent = ''; errorEl.style.display = 'none' }
    input.classList.remove('field-input-error')
    return true
  }

  switch (vType) {
    case 'cc':
      if (!/^[0-9]{8}$/.test(val)) errorMsg = 'O CC deve ter exatamente 8 d\u00edgitos num\u00e9ricos'
      break
    case 'nif':
      if (!/^[0-9]{9}$/.test(val)) errorMsg = 'O NIF deve ter exatamente 9 d\u00edgitos num\u00e9ricos'
      break
    case 'phone':
      if (!/^[0-9]{9}$/.test(val)) errorMsg = 'O telefone deve ter exatamente 9 d\u00edgitos'
      break
    case 'date-future':
      if (val < todayStr()) errorMsg = 'A data deve ser posterior \u00e0 data atual'
      break
    case 'date-past':
      if (val > todayStr()) errorMsg = 'A data de nascimento deve ser anterior \u00e0 data atual'
      break
  }

  if (errorEl) {
    errorEl.textContent = errorMsg
    errorEl.style.display = errorMsg ? 'block' : 'none'
  }
  if (errorMsg) {
    input.classList.add('field-input-error')
  } else {
    input.classList.remove('field-input-error')
  }
  return !errorMsg
}

export function validateAllFields(container) {
  const inputs = (container || document).querySelectorAll('[data-validation]')
  let allValid = true
  let firstInvalid = null
  inputs.forEach(input => {
    const valid = validateField(input)
    if (!valid && !firstInvalid) firstInvalid = input
    if (!valid) allValid = false
  })
  if (firstInvalid) {
    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' })
    firstInvalid.focus()
  }
  return allValid
}

export function setupValidation(container) {
  const inputs = (container || document).querySelectorAll('[data-validation]')
  inputs.forEach(input => {
    input.addEventListener('input', () => validateField(input))
    input.addEventListener('blur', () => validateField(input))
    // For numeric fields, strip non-digits on input
    const vType = input.getAttribute('data-validation')
    if (vType === 'cc' || vType === 'nif' || vType === 'phone') {
      input.addEventListener('input', () => {
        const pos = input.selectionStart
        const cleaned = input.value.replace(/[^0-9]/g, '')
        if (cleaned !== input.value) {
          input.value = cleaned
          input.setSelectionRange(pos - 1, pos - 1)
        }
      })
    }
  })
}

export const VALIDATION_CSS = `
.field-error {
  display: none;
  color: #EF4444;
  font-size: 0.8rem;
  margin-top: 4px;
  font-weight: 500;
}
.field-input-error {
  border-color: #EF4444 !important;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.15) !important;
}
.field-input-error:focus {
  border-color: #EF4444 !important;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2) !important;
}
`

// ============================================
// Template Substitution (ported from acordo.js)
// ============================================

export function substituteTemplate(body, values, children, sections, parentNames) {
  if (!body) return ''

  const parent1Name = parentNames?.parent1 || 'Progenitor 1'
  const parent2Name = parentNames?.parent2 || 'Progenitor 2'

  // Helper: get option label with parent name replacement
  function getOptLabel(fieldKey, value) {
    const label = getOptionLabel(sections, fieldKey, value)
    return label
      .replace(/Progenitor 1|Primeiro progenitor|primeiro progenitor/g, parent1Name)
      .replace(/Progenitor 2|Segundo progenitor|segundo progenitor/g, parent2Name)
  }

  // 1. Process [LIST_START:children_list]...[LIST_END] repeaters
  body = body.replace(/\[LIST_START:children_list\]([\s\S]*?)\[LIST_END\]/g, (match, block) => {
    if (!children || children.length === 0) return ''
    return children.map((child, idx) => {
      let childBlock = block
      childBlock = childBlock.replace(/\[name\]/g, child.name || '')
      childBlock = childBlock.replace(/\[naturalidade\]/g, child.naturalidade || '')
      childBlock = childBlock.replace(/\[cc\]/g, child.cc || '')
      childBlock = childBlock.replace(/\[cc_validade\]/g, child.cc_validade ? formatDate(child.cc_validade) : '')
      childBlock = childBlock.replace(/\[nif\]/g, child.nif || '')
      childBlock = childBlock.replace(/\[data_nascimento\]/g, child.data_nascimento ? formatDate(child.data_nascimento) : '')
      childBlock = childBlock.replace(/\[id\]/g, String(idx))

      // Replace per-child campo references [field_key:child:[id].label]
      childBlock = childBlock.replace(/\[(\w+):child:\d+\.label\]/g, (m, fk) => {
        const compoundKey = `${fk}:child:${idx}`
        const val = values[compoundKey] || ''
        return getOptLabel(fk, val)
      })
      childBlock = childBlock.replace(/\[(\w+):child:\d+\]/g, (m, fk) => {
        const compoundKey = `${fk}:child:${idx}`
        return values[compoundKey] || ''
      })

      return childBlock
    }).join('\n')
  })

  // 2. Replace [key:parent.label] placeholders (select option labels with parent index)
  body = body.replace(/\[(\w+):(\d+)\.label\]/g, (match, key, parent) => {
    const campoKey = `${key}:${parent}`
    const val = values[campoKey] || ''
    return getOptLabel(key, val) || '___'
  })

  // 3. Replace [key.label] placeholders (joint select option labels)
  body = body.replace(/\[(\w+)\.label\]/g, (match, key) => {
    const val = values[key] || ''
    return getOptLabel(key, val) || '___'
  })

  // 4. Process [100 - field_name] arithmetic
  body = body.replace(/\[100\s*-\s*(\w+)\]/g, (match, key) => {
    const val = values[key] || '50'
    const num = parseFloat(val)
    return isNaN(num) ? match : String(100 - num)
  })

  // 5. Process [IF field == 'value']...[ELSE]...[ENDIF] conditionals (iterative, max 20 passes)
  // Use innermost-first matching: content must NOT contain nested [IF], [ENDIF], or [ELSE]
  // This ensures nested conditionals are resolved from inside out across passes
  const noNest = '(?:(?!\\[IF\\s)(?!\\[ENDIF\\])(?!\\[ELSE\\])[\\s\\S])*?'
  const reEqElse = new RegExp(`\\[IF\\s+(\\w+)\\s*==\\s*'([^']*)'\\](${noNest})\\[ELSE\\](${noNest})\\[ENDIF\\]`, 'g')
  const reEqOnly = new RegExp(`\\[IF\\s+(\\w+)\\s*==\\s*'([^']*)'\\](${noNest})\\[ENDIF\\]`, 'g')
  const reNeElse = new RegExp(`\\[IF\\s+(\\w+)\\s*!=\\s*''\\](${noNest})\\[ELSE\\](${noNest})\\[ENDIF\\]`, 'g')
  const reNeOnly = new RegExp(`\\[IF\\s+(\\w+)\\s*!=\\s*''\\](${noNest})\\[ENDIF\\]`, 'g')

  for (let pass = 0; pass < 20; pass++) {
    const before = body
    // IF...ELSE...ENDIF (equality)
    body = body.replace(reEqElse, (match, key, expected, ifBlock, elseBlock) => {
      return (values[key] || '') === expected ? ifBlock : elseBlock
    })
    // IF...ENDIF (equality, no else)
    body = body.replace(reEqOnly, (match, key, expected, ifBlock) => {
      return (values[key] || '') === expected ? ifBlock : ''
    })
    // IF field != '' (non-empty with else)
    body = body.replace(reNeElse, (match, key, ifBlock, elseBlock) => {
      return (values[key] || '').trim() ? ifBlock : elseBlock
    })
    // IF field != '' (non-empty, no else)
    body = body.replace(reNeOnly, (match, key, ifBlock) => {
      return (values[key] || '').trim() ? ifBlock : ''
    })
    if (body === before) break
  }

  // 6. Replace [key:parent] placeholders (personal fields with parent index)
  body = body.replace(/\[(\w+):(\d+)\]/g, (match, key, parent) => {
    const campoKey = `${key}:${parent}`
    const val = values[campoKey]
    if (val !== undefined && val !== '') {
      // Format dates
      if (key.includes('validade') || key.includes('data') || key === 'parent_cc_validade') {
        return formatDate(val)
      }
      return val
    }
    return match
  })

  // 7. Replace [key] placeholders (joint/simple fields)
  body = body.replace(/\[(\w+)\]/g, (match, key) => {
    const val = values[key]
    if (val !== undefined && val !== '') {
      // Format dates
      if (key.includes('date') || key.includes('data') || key.includes('validade')) {
        return formatDate(val)
      }
      return val
    }
    return match
  })

  return body
}

// ============================================
// Markdown to HTML
// ============================================

export function markdownToHtml(text) {
  if (!text) return ''
  let html = text
    // Headers
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h1>$1</h1>')
    // Clean up empty bold markers (from empty field labels: ****)
    .replace(/\*{4}/g, '___')
    // Bold (restrict to same line to prevent cross-paragraph matching)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    // Italic (restrict to same line)
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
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
  html = '<p>' + html + '</p>'
  // Clean up empty paragraphs
  html = html.replace(/<p>\s*<\/p>/g, '')
  // Fix list wrapping
  html = html.replace(/(<li[^>]*>.*?<\/li>(\s*<br>)?)+/g, (m) => `<ul>${m.replace(/<br>/g, '')}</ul>`)

  return html
}

// ============================================
// Print HTML Generation
// ============================================

export function generatePrintHtml(htmlBody, title) {
  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} - Elios</title>
  <style>
    @page { margin: 2.5cm; }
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
    .footer { margin-top: 3em; text-align: center; font-size: 9pt; color: #94A3B8; border-top: 1px solid #E2E8F0; padding-top: 1em; }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  ${htmlBody}
  <div class="footer">
    <p>Documento gerado pela plataforma Elios — elios.pt</p>
    <p>Gerado em: ${new Date().toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
  </div>
</body>
</html>`
}

// ============================================
// Print Document
// ============================================

export function printDocument(fullHtml) {
  const win = window.open('', '_blank')
  if (!win) {
    alert('O seu navegador bloqueou a janela de impressão. Por favor, permita popups para este site.')
    return
  }
  win.document.write(fullHtml)
  win.document.close()
  setTimeout(() => win.print(), 500)
}

// ============================================
// localStorage Progress Management
// ============================================

export function saveProgress(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }))
  } catch (e) {
    console.warn('Não foi possível guardar o progresso:', e)
  }
}

export function loadProgress(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed.data || null
  } catch (e) {
    return null
  }
}

export function clearProgress(key) {
  try {
    localStorage.removeItem(key)
  } catch (e) {
    // ignore
  }
}

export function hasProgress(key) {
  try {
    return localStorage.getItem(key) !== null
  } catch (e) {
    return false
  }
}
