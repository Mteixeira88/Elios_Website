/**
 * API client - no dependencies
 * All sensitive data is encrypted client-side before sending
 */
console.log('api.js loaded - change 28')

import { getToken, logout, getFamilyKey } from './store.js'
import { encrypt, decrypt } from './crypto.js'
import { S } from './strings.js'

const API_BASE = 'https://elios.pt/api/elios_api.php'

// ============================================
// Client-side Encryption Layer
// ============================================

// Fields that must be encrypted for each entity type
const ENCRYPTED_FIELDS = {
  user: ['nome_completo', 'cartao_cidadao', 'morada', 'nif', 'telefone', 'iban'],
  crianca: ['nome', 'cc', 'nif', 'sns', 'niss', 'notas_saude', 'tipo_sangue', 'peso', 'altura', 'nome_medico', 'centro_saude', 'medico_telefone', 'medico_notas'],
  despesa: ['descricao', 'crianca_nome'],
  partilha: ['titulo', 'conteudo_texto', 'confirmado_por_nome'],
  evento: ['titulo', 'notas', 'notas_transicao', 'papel_responsavel'],
  medico: ['nome_medico', 'centro_saude', 'telefone', 'notas'],
  contacto: ['nome', 'telefone', 'relacao', 'notas'],
  comentario: ['conteudo', 'autor_nome'],
}

/**
 * Encrypt specified fields in an object
 */
async function encryptFields(data, entityType) {
  const key = getFamilyKey()
  if (!key || !data) return data

  const fields = ENCRYPTED_FIELDS[entityType] || []
  const result = { ...data }

  for (const field of fields) {
    if (result[field] && typeof result[field] === 'string' && result[field].trim()) {
      result[field] = await encrypt(result[field], key)
    }
  }

  return result
}

/**
 * Decrypt specified fields in an object
 */
async function decryptFields(data, entityType) {
  const key = getFamilyKey()
  if (!key || !data) return data

  const fields = ENCRYPTED_FIELDS[entityType] || []
  const result = { ...data }

  for (const field of fields) {
    if (result[field] && typeof result[field] === 'string') {
      try {
        result[field] = await decrypt(result[field], key)
      } catch (e) {
        // Decryption failed - field may be plaintext (e.g. backend-generated swap titles)
      }
    }
  }

  return result
}

/**
 * Decrypt an array of objects
 */
async function decryptArray(arr, entityType) {
  if (!arr || !Array.isArray(arr)) return arr
  return Promise.all(arr.map(item => decryptFields(item, entityType)))
}

/**
 * Check if an error message indicates an auth/session problem
 */
function isAuthError(errorMessage) {
  if (!errorMessage) return false
  const authErrors = [
    'token inválido',
    'token invalido',
    'sessão expirada',
    'sessao expirada',
    'não autenticado',
    'nao autenticado',
    'unauthorized',
    'utilizador não encontrado',
    'utilizador nao encontrado',
    'user not found',
    'dispositivo não aprovado',
    'dispositivo nao aprovado'
  ]
  const lowerError = errorMessage.toLowerCase()
  return authErrors.some(e => lowerError.includes(e))
}

/**
 * Validate current session with the server
 * Returns true if session is valid or unknown (server error)
 * Returns false only for definite auth errors
 */
export async function validateSession() {
  const token = getToken()
  if (!token) return false

  try {
    // Make a lightweight call to verify the session
    const result = await api('get_dados_home', {}, true)

    // If successful, session is valid
    if (result.success) return true

    // Only invalidate session for auth errors, not server errors
    if (result.error && isAuthError(result.error)) {
      return false
    }

    // For other errors (server errors, network issues), assume session is valid
    // Don't log out the user just because the server had a hiccup
    return true
  } catch (e) {
    // Network error - assume session is valid, don't log out
    return true
  }
}

/**
 * Get or create device ID
 */
export function getDeviceId() {
  let deviceId = localStorage.getItem('elios_device_id')
  if (!deviceId) {
    deviceId = 'web_' + crypto.randomUUID()
    localStorage.setItem('elios_device_id', deviceId)
  }
  return deviceId
}

/**
 * Get device name for display
 */
export function getDeviceName() {
  const ua = navigator.userAgent
  let browser = 'Browser'
  let os = 'Web'

  if (ua.includes('Chrome')) browser = 'Chrome'
  else if (ua.includes('Safari')) browser = 'Safari'
  else if (ua.includes('Firefox')) browser = 'Firefox'
  else if (ua.includes('Edge')) browser = 'Edge'

  if (ua.includes('Mac')) os = 'Mac'
  else if (ua.includes('Windows')) os = 'Windows'
  else if (ua.includes('iPhone')) os = 'iPhone'
  else if (ua.includes('iPad')) os = 'iPad'
  else if (ua.includes('Android')) os = 'Android'

  return `${browser} (${os})`
}

/**
 * Make API request
 */
export async function api(action, data = {}, useAuth = false) {
  const body = new FormData()
  body.append('device_id', getDeviceId())

  for (const [key, value] of Object.entries(data)) {
    if (value instanceof File) {
      body.append(key, value)
    } else if (value !== undefined && value !== null) {
      body.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    }
  }

  const headers = {}
  if (useAuth) {
    const token = getToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
  }

  // Action goes in URL query string, not POST body
  const url = `${API_BASE}?action=${encodeURIComponent(action)}`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body
    })

    // Handle HTTP-level auth errors (401, 403)
    if (response.status === 401 || response.status === 403) {
      console.log('Auth error - logging out')
      logout()
      window.location.hash = '/login'
      return { success: false, error: S.api.sessionExpired }
    }

    // Handle server errors (500+)
    if (response.status >= 500) {
      console.error('Server error:', response.status)
      return { success: false, error: S.api.serverError }
    }

    // Parse JSON response safely
    let result
    try {
      const text = await response.text()
      if (!text || text.trim() === '') {
        return { success: false, error: S.api.emptyResponse }
      }
      result = JSON.parse(text)
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return { success: false, error: S.api.parseError }
    }

    // Normalize response format (backend uses "status", frontend expects "success")
    if (result.status !== undefined && result.success === undefined) {
      result.success = result.status === 'success'
      if (result.message && !result.error && !result.success) {
        result.error = result.message
      }
    }

    // Some endpoints return data without status field - assume success if no error
    if (result.success === undefined && result.error === undefined) {
      result.success = true
    }

    // Handle auth errors in response body
    if (!result.success && isAuthError(result.error)) {
      console.log('Auth error in response - logging out')
      logout()
      window.location.hash = '/login'
    }

    return result
  } catch (error) {
    console.error('API error:', error)
    return {
      success: false,
      error: S.api.networkError
    }
  }
}

/**
 * Make API request with JSON body (for endpoints expecting JSON)
 */
export async function apiJson(action, data = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const url = `${API_BASE}?action=${encodeURIComponent(action)}`

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...data, device_id: getDeviceId() })
    })

    // Handle HTTP-level auth errors (401, 403)
    if (response.status === 401 || response.status === 403) {
      console.log('Auth error - logging out')
      logout()
      window.location.hash = '/login'
      return { success: false, error: S.api.sessionExpired }
    }

    // Handle server errors (500+)
    if (response.status >= 500) {
      console.error('Server error:', response.status)
      return { success: false, error: S.api.serverError }
    }

    // Parse JSON response safely
    let result
    try {
      const text = await response.text()
      if (!text || text.trim() === '') {
        return { success: false, error: S.api.emptyResponse }
      }
      result = JSON.parse(text)
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      return { success: false, error: S.api.parseError }
    }

    // Normalize response format (backend uses "status", frontend expects "success")
    if (result.status !== undefined && result.success === undefined) {
      result.success = result.status === 'success'
      if (result.message && !result.error && !result.success) {
        result.error = result.message
      }
    }

    // Some endpoints return data without status field - assume success if no error
    if (result.success === undefined && result.error === undefined) {
      result.success = true
    }

    // Handle auth errors in response body
    if (!result.success && isAuthError(result.error)) {
      console.log('Auth error in response - logging out')
      logout()
      window.location.hash = '/login'
    }

    return result
  } catch (error) {
    console.error('API error:', error)
    return {
      success: false,
      error: S.api.networkError
    }
  }
}

// Auth endpoints
export const requestOTP = (email) => api('request_otp', { email })

export const verifyOTP = (email, code) => api('verify_otp', {
  email,
  code,
  device_id: getDeviceId(),
  device_name: getDeviceName(),
  platform: 'web'
})

export const verifyRecoveryCode = (email, recoveryCode, token = null) => apiWithToken('verify_recovery_code', {
  email,
  recovery_code: recoveryCode,
  device_id: getDeviceId(),
  device_name: getDeviceName(),
  platform: 'web'
}, token)

// ============================================
// PIN Management (server-side)
// ============================================

/**
 * Check if user has a PIN set on the server
 */
export const hasPin = () => api('has_pin', {}, true)

/**
 * Set PIN on the server (stores bcrypt hash)
 */
export const setPin = (pin) => api('set_pin', { pin }, true)

/**
 * Verify PIN against server hash
 */
export const verifyPin = (pin) => api('verify_pin', { pin }, true)

/**
 * API request with explicit token (for login flow)
 */
async function apiWithToken(action, data, token) {
  const body = new FormData()
  body.append('device_id', getDeviceId())

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) {
      body.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    }
  }

  const headers = {}
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const url = `${API_BASE}?action=${encodeURIComponent(action)}`

  try {
    const response = await fetch(url, { method: 'POST', headers, body })
    const result = await response.json()

    if (result.status !== undefined && result.success === undefined) {
      result.success = result.status === 'success'
      if (result.message && !result.error && !result.success) {
        result.error = result.message
      }
    }
    return result
  } catch (error) {
    return { success: false, error: S.api.networkErrorShort }
  }
}

export const getProfile = () => api('get_profile', {}, true)

// ============================================
// Family Management (with E2E encryption)
// ============================================

export const getDadosPessoais = async () => {
  const result = await api('get_dados_pessoais', {}, true)
  if (result.success) {
    // Decrypt user data (backend returns as 'dados')
    if (result.dados) {
      result.dados = await decryptFields(result.dados, 'user')
    }
    // Decrypt partner data
    if (result.parceiro) {
      result.parceiro = await decryptFields(result.parceiro, 'user')
    }
    // Decrypt children data
    if (result.criancas) {
      result.criancas = await decryptArray(result.criancas, 'crianca')
    }
  }
  return result
}

export const updateUser = async (data) => {
  const encrypted = await encryptFields(data, 'user')
  return api('update_user', encrypted, true)
}

export const ligarParceiro = (codigo) => api('ligar_parceiro', { codigo_partilha: codigo }, true)

export const addCrianca = async (data) => {
  const encrypted = await encryptFields(data, 'crianca')
  return api('add_crianca', encrypted, true)
}

export const updateCrianca = async (id, data) => {
  const encrypted = await encryptFields(data, 'crianca')
  return api('update_crianca', { crianca_id: id, ...encrypted }, true)
}

export const deleteCrianca = (id) => api('delete_crianca', { crianca_id: id }, true)

// Médico de Família (Family Doctor)
export const getMedicoFamilia = async (crianca_id) => {
  const result = await api('get_medico_familia', { crianca_id }, true)
  if (result.success && result.medico) {
    result.medico = await decryptFields(result.medico, 'medico')
  }
  return result
}

export const getAllMedicosFamilia = async () => {
  const result = await api('get_all_medicos_familia', {}, true)
  if (result.success && result.medicos) {
    result.medicos = await decryptArray(result.medicos, 'medico')
  }
  return result
}

export const saveMedicoFamilia = async (data) => {
  const encrypted = await encryptFields(data, 'medico')
  return api('save_medico_familia', encrypted, true)
}

export const deleteMedicoFamilia = (crianca_id) => api('delete_medico_familia', { crianca_id }, true)

// Contactos de Emergência (Emergency Contacts)
export const getContactosEmergencia = async () => {
  const result = await api('get_contactos_emergencia', {}, true)
  if (result.success && result.contactos) {
    result.contactos = await decryptArray(result.contactos, 'contacto')
  }
  return result
}

export const addContactoEmergencia = async (data) => {
  const encrypted = await encryptFields(data, 'contacto')
  return api('add_contacto_emergencia', encrypted, true)
}

export const updateContactoEmergencia = async (id, data) => {
  const encrypted = await encryptFields(data, 'contacto')
  return api('update_contacto_emergencia', { contacto_id: id, ...encrypted }, true)
}

export const deleteContactoEmergencia = (id) => api('delete_contacto_emergencia', { contacto_id: id }, true)

// ============================================
// Agenda / Calendar (with E2E encryption)
// ============================================

export const getGuarda = async (mes, ano) => {
  const result = await api('get_guarda', { mes, ano }, true)
  // Backend returns raw array, not {eventos:[...]}
  const eventos = Array.isArray(result) ? result : (result.eventos || result.data || [])
  const decrypted = await decryptArray(eventos, 'evento')
  return { success: true, eventos: decrypted }
}

export const addEvento = async (data) => {
  const encrypted = await encryptFields(data, 'evento')
  return api('add_evento', encrypted, true)
}

export const deleteEvento = (id) => api('delete_evento', { evento_id: id }, true)

export const deleteEventoDay = (id, data) => api('delete_evento_day', { evento_id: id, date: data }, true)

export const deleteEventoFromDate = (id, fromDate) => api('delete_evento_from_date', { evento_id: id, from_date: fromDate }, true)

export const getNotasTransicao = async (evento_id) => {
  // Backend reads evento_id from $_GET, so pass it in the URL query string
  const token = getToken()
  const url = `${API_BASE}?action=get_notas_transicao&evento_id=${encodeURIComponent(evento_id)}`
  const body = new FormData()
  body.append('device_id', getDeviceId())

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      body
    })

    if (!response.ok) {
      return { success: false, notas: [], error: S.api.errorLoadNotes }
    }

    const data = await response.json()

    // Backend returns raw array on success
    const notas = Array.isArray(data) ? data : (data.notas || [])

    // Decrypt notas (conteudo + autor_nome are client-side encrypted)
    const key = getFamilyKey()
    if (key) {
      for (const nota of notas) {
        if (nota.conteudo) {
          try { nota.conteudo = await decrypt(nota.conteudo, key) } catch (e) { /* ignore */ }
        }
        if (nota.autor_nome && typeof nota.autor_nome === 'string') {
          try { nota.autor_nome = await decrypt(nota.autor_nome, key) } catch (e) { /* ignore */ }
        }
      }
    }

    return { success: true, notas }
  } catch (e) {
    console.error('Error fetching notas:', e)
    return { success: false, notas: [], error: S.api.networkErrorShort }
  }
}

export const selarNotaTransicao = async (evento_id, conteudo) => {
  const key = getFamilyKey()
  const encryptedConteudo = key ? await encrypt(conteudo, key) : conteudo
  return api('selar_nota_transicao', { evento_id, conteudo: encryptedConteudo }, true)
}

export const solicitarTroca = async (data) => {
  // motivo is NOT encrypted - backend prepends "[TROCA] " to it (matches iOS)
  return api('solicitar_troca', data, true)
}

export const responderTroca = async (trocaId, aceitar) => {
  const decisao = aceitar ? 'aceite' : 'recusado'
  return api('responder_troca', { troca_id: trocaId, decisao }, true)
}

export const cancelTroca = (eventoId) => api('cancel_troca', { evento_id: eventoId }, true)

// ============================================
// Finances (with E2E encryption)
// ============================================

export const getDespesas = async (mes, ano) => {
  const result = await api('get_despesas', { mes, ano }, true)
  // Backend returns { despesas, meses_disponiveis } or raw array (legacy)
  const despesas = Array.isArray(result) ? result : (result.despesas || [])
  const mesesDisponiveis = result.meses_disponiveis || []
  return { success: true, despesas: await decryptArray(despesas, 'despesa'), meses_disponiveis: mesesDisponiveis }
}

export const getBalanco = () => api('get_balanco', {}, true)

export const uploadDespesa = async (data) => {
  const encrypted = await encryptFields(data, 'despesa')
  return api('upload_despesa', encrypted, true)
}

export const deleteDespesa = (id) => api('delete_despesa', { despesa_id: id }, true)

export const addLiquidacao = async (data) => {
  // Encrypt notas if present
  const key = getFamilyKey()
  const encrypted = { ...data }
  if (key && data.notas) {
    encrypted.notas = await encrypt(data.notas, key)
  }
  return api('add_liquidacao', encrypted, true)
}

export const getLiquidacoes = async () => {
  const result = await api('get_liquidacoes', {}, true)
  // Backend returns raw array - normalize to { success, liquidacoes }
  const liquidacoes = Array.isArray(result) ? result : (result.liquidacoes || [])
  const key = getFamilyKey()
  if (key) {
    for (const liq of liquidacoes) {
      if (liq.notas) {
        try {
          liq.notas = await decrypt(liq.notas, key)
        } catch (e) { /* ignore */ }
      }
    }
  }
  return { success: true, liquidacoes }
}

// Finances Report
export const getRelatorioFinancas = async (mes, ano) => {
  const result = await api('relatorio_financas', { mes, ano }, true)
  if (!result.success) return result
  const key = getFamilyKey()
  if (key) {
    // Decrypt client-side encrypted fields in expense details
    if (result.despesas) {
      for (const d of result.despesas) {
        if (d.descricao) try { d.descricao = await decrypt(d.descricao, key) } catch (e) { /* not encrypted */ }
        if (d.crianca) try { d.crianca = await decrypt(d.crianca, key) } catch (e) { /* not encrypted */ }
      }
    }
    // Decrypt child names in per-child breakdown
    if (result.por_crianca) {
      for (const c of result.por_crianca) {
        if (c.crianca_nome) try { c.crianca_nome = await decrypt(c.crianca_nome, key) } catch (e) { /* not encrypted */ }
      }
    }
    // Decrypt member names in per-member breakdown
    if (result.por_membro) {
      for (const m of result.por_membro) {
        if (m.membro_nome_completo) {
          try { m.membro_nome = await decrypt(m.membro_nome_completo, key) } catch (e) { /* not encrypted */ }
        }
      }
    }
  }
  // Deduplicate por_membro by membro_id (safety net)
  if (result.por_membro) {
    const seen = new Set()
    result.por_membro = result.por_membro.filter(m => {
      if (seen.has(m.membro_id)) return false
      seen.add(m.membro_id)
      return true
    })
  }
  return result
}

export const enviarRelatorioFinancasEmail = (mes, ano, html_content) => api('enviar_relatorio_financas_email', { mes, ano, html_content }, true)

// ============================================
// Agenda Statistics / Reports
// ============================================

export const getEstatisticas = async (mes, ano) => {
  const result = await api('get_estatisticas', { mes, ano }, true)
  // Decrypt nome field (client-side encrypted)
  if (Array.isArray(result)) {
    const key = getFamilyKey()
    if (key) {
      for (const stat of result) {
        if (stat.nome && typeof stat.nome === 'string') {
          try { stat.nome = await decrypt(stat.nome, key) } catch (e) {}
        }
      }
    }
  }
  return result
}

export const sendStatsReport = (mes, ano, htmlContent) => api('send_stats_pdf', { mes, ano, html_content: htmlContent }, true)

// ============================================
// Partilha (Sharing) (with E2E encryption)
// ============================================

export const getPartilhaCategorias = () => api('get_partilha_categorias', {}, true)

export const getPartilha = async (filters = {}) => {
  const result = await api('get_partilha', filters, true)
  // Backend returns {a_rever, historico, meses_disponiveis} without status wrapper
  if (result.a_rever) {
    result.a_rever = await decryptArray(result.a_rever, 'partilha')
  }
  if (result.historico) {
    result.historico = await decryptArray(result.historico, 'partilha')
  }
  if (result.items) {
    result.items = await decryptArray(result.items, 'partilha')
  }
  return result
}

export const addPartilha = async (data) => {
  const encrypted = await encryptFields(data, 'partilha')
  return api('add_partilha', encrypted, true)
}

export const confirmarLeitura = (id) => api('confirmar_leitura', { partilha_id: id }, true)

export const deletePartilha = (id) => api('delete_partilha', { partilha_id: id }, true)

export const getQuotaStatus = () => api('get_quota_status', {}, true)

export const getPartilhaReport = (mes, ano) => api('relatorio_partilha', { mes, ano }, true)

export const sendPartilhaReportEmail = (mes, ano) => api('enviar_relatorio_partilha_email', { mes, ano }, true)

// ============================================
// Partilha - Tópicos & Comentários
// ============================================
export async function joinTopic(topicoId) {
  return api('join_topic', { topico_id: topicoId }, true)
}

export async function addComment(topicoId, conteudo, ficheiro) {
  const data = { topico_id: topicoId, conteudo }
  const encrypted = await encryptFields(data, 'comentario')
  if (ficheiro) encrypted.ficheiro = ficheiro
  return api('add_comment', encrypted, true)
}

export async function getComments(topicoId) {
  const result = await api('get_comments', { topico_id: topicoId }, true)
  if (result.comments) {
    for (let i = 0; i < result.comments.length; i++) {
      result.comments[i] = await decryptFields(result.comments[i], 'comentario')
    }
  }
  if (result.topic) {
    result.topic = await decryptFields(result.topic, 'partilha')
  }
  return result
}

export async function archiveTopic(topicoId) {
  return api('archive_topic', { topico_id: topicoId }, true)
}

export async function concludeTopic(topicoId, hash) {
  return api('conclude_topic', { topico_id: topicoId, hash }, true)
}

export async function saveTopicPdf(topicoId, htmlBlob, hash) {
  const data = { topico_id: topicoId, hash }
  if (htmlBlob) data.ficheiro = htmlBlob
  return api('save_topic_pdf', data, true)
}

// ============================================
// Dashboard (with E2E encryption)
// ============================================

export const getDadosHome = async () => {
  const result = await api('get_dados_home', {}, true)
  if (result.success) {
    // Decrypt user name if present
    if (result.user) {
      result.user = await decryptFields(result.user, 'user')
    }
    // Decrypt family members (includes partner) - they have user fields
    if (result.membros) {
      result.membros = await decryptArray(result.membros, 'user')
    }
    // Decrypt children names if present
    if (result.criancas) {
      result.criancas = await decryptArray(result.criancas, 'crianca')
    }
    // Decrypt upcoming events if present
    if (result.proximos_eventos) {
      result.proximos_eventos = await decryptArray(result.proximos_eventos, 'evento')
    }
    // Decrypt guarda_hoje name
    const key = getFamilyKey()
    if (key && result.guarda_hoje?.papel_responsavel) {
      try { result.guarda_hoje.papel_responsavel = await decrypt(result.guarda_hoje.papel_responsavel, key) } catch (e) {}
    }
    // Decrypt proximo_evento fields
    if (key && result.proximo_evento) {
      if (result.proximo_evento.titulo) {
        try { result.proximo_evento.titulo = await decrypt(result.proximo_evento.titulo, key) } catch (e) {}
      }
      if (result.proximo_evento.responsavel_nome) {
        try { result.proximo_evento.responsavel_nome = await decrypt(result.proximo_evento.responsavel_nome, key) } catch (e) {}
      }
    }
  }
  return result
}

// ============================================
// Files
// ============================================

/**
 * Get authenticated file URL
 * @param {string} tipo - File type: 'despesa', 'partilha', etc.
 * @param {string} nome - File name
 * @returns {string} Full URL with auth params
 */
export function getFileUrl(tipo, nome) {
  const token = getToken()
  const deviceId = getDeviceId()
  const params = new URLSearchParams({
    action: 'get_ficheiro',
    tipo,
    nome,
    device_id: deviceId
  })
  return `${API_BASE}?${params.toString()}&token=${encodeURIComponent(token)}`
}

/**
 * Download file via authenticated fetch
 * @param {string} tipo - File type
 * @param {string} nome - File name
 * @returns {Promise<Blob>}
 */
export async function downloadFile(tipo, nome) {
  const token = getToken()
  const params = new URLSearchParams({
    action: 'get_ficheiro',
    tipo,
    nome
  })

  const response = await fetch(`${API_BASE}?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'X-Device-Id': getDeviceId()
    }
  })

  if (!response.ok) {
    throw new Error(S.api.errorDownloadFile)
  }

  return response.blob()
}

// ============================================
// Minutas (Legal Documents)
// ============================================

/**
 * Upload signed minuta PDF
 */
export const uploadMinutaAssinada = (minutaId, file) =>
  api('upload_minuta_assinada', { minuta_id: minutaId, ficheiro: file }, true)

/**
 * Download minuta PDF for signing or viewing
 * Uses POST with FormData (matching CORS config) - backend reads $_REQUEST
 * @param {number} minutaId
 * @param {string} tipo - 'original' or 'imprimir'
 * @returns {Promise<Blob>}
 */
export async function downloadMinutaPDF(minutaId, tipo = 'original') {
  const token = getToken()
  const formData = new FormData()
  formData.append('id', minutaId)
  formData.append('tipo', tipo)
  formData.append('device_id', getDeviceId())

  const response = await fetch(`${API_BASE}?action=download_minuta`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  })

  if (!response.ok) {
    throw new Error(S.api.errorDownloadFile)
  }

  return response.blob()
}

/**
 * Get all generated minutas (used by dashboard)
 */
export const getMinutasGeradas = async () => {
  const result = await api('get_minutas_geradas', {}, true)
  // Decrypt criado_por_nome (from dados_pessoais.nome_completo, client-side encrypted)
  const minutas = (result && (result.minutas || result.data)) || (Array.isArray(result) ? result : [])
  const key = getFamilyKey()
  if (key) {
    for (const m of minutas) {
      if (m.criado_por_nome && typeof m.criado_por_nome === 'string') {
        try { m.criado_por_nome = await decrypt(m.criado_por_nome, key) } catch (e) { /* plaintext fallback */ }
      }
    }
  }
  return result
}

/**
 * Get generated minutas with filtering and pagination
 * @param {Object} params - { status, mes, ano, limit, offset }
 */
export const getMinutasPaginadas = async (params = {}) => {
  const result = await api('get_minutas_paginadas', params, true)
  // Decrypt criado_por_nome (from dados_pessoais.nome_completo, client-side encrypted)
  if (result && result.minutas && Array.isArray(result.minutas)) {
    const key = getFamilyKey()
    if (key) {
      for (const m of result.minutas) {
        if (m.criado_por_nome && typeof m.criado_por_nome === 'string') {
          try { m.criado_por_nome = await decrypt(m.criado_por_nome, key) } catch (e) { /* plaintext fallback */ }
        }
      }
    }
  }
  return result
}

/**
 * Generate monthly minutas report (email)
 * Premium-gated for previous months
 * @param {number} mes - Month (1-12)
 * @param {number} ano - Year
 * @param {string} formato - 'email' or 'json'
 */
export const generateMinutasReport = (mes, ano, formato = 'email') =>
  api('gerar_relatorio_minutas', { mes, ano, formato }, true)

// ============================================
// Web Token (No-IAP mobile app redirect)
// ============================================

/**
 * Validate a web token from mobile app redirect.
 * Uses direct fetch (not api() helper) because there's no auth token yet.
 * @param {string} token - The web token from ?wt= URL param
 * @returns {Promise<{success: boolean, user?: object, token?: string, error?: string}>}
 */
export async function validateWebToken(token) {
  try {
    const response = await fetch(API_BASE + '?action=validate_web_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ web_token: token })
    })
    return response.json()
  } catch (error) {
    console.error('Web token validation error:', error)
    return { success: false, error: S.api.networkErrorShort }
  }
}

// ============================================
// Acordo Parental (Parenting Agreement)
// ============================================

/**
 * Check if family has an active agreement
 */
export const getAcordoStatus = () => api('get_acordo_status', {}, true)

/**
 * Create a new agreement (premium required)
 */
export const createAcordo = () => api('create_acordo', {}, true)

/**
 * Get full agreement with all campos, decrypting sensitive fields
 */
export const getAcordo = async (acordoId) => {
  const result = await api('get_acordo', { acordo_id: acordoId }, true)
  if (!result.success) return result

  const key = getFamilyKey()
  if (key) {
    // Decrypt campo values
    if (result.campos) {
      for (const fieldKey of Object.keys(result.campos)) {
        const campo = result.campos[fieldKey]
        if (campo.field_value && typeof campo.field_value === 'string') {
          try { campo.field_value = await decrypt(campo.field_value, key) } catch (e) { /* plaintext */ }
        }
        if (campo.nota_proposta && typeof campo.nota_proposta === 'string') {
          try { campo.nota_proposta = await decrypt(campo.nota_proposta, key) } catch (e) { /* plaintext */ }
        }
      }
    }
    // Decrypt children data
    if (result.criancas && Array.isArray(result.criancas)) {
      for (const child of result.criancas) {
        if (child.nome) try { child.nome = await decrypt(child.nome, key) } catch (e) { /* plaintext */ }
        if (child.cc) try { child.cc = await decrypt(child.cc, key) } catch (e) { /* plaintext */ }
        if (child.naturalidade) try { child.naturalidade = await decrypt(child.naturalidade, key) } catch (e) { /* plaintext */ }
        if (child.nif) try { child.nif = await decrypt(child.nif, key) } catch (e) { /* plaintext */ }
      }
    }
  }

  return result
}

/**
 * Update a personal field (parent_1/parent_2)
 */
export const updateAcordoField = async (acordoId, fieldKey, value) => {
  const key = getFamilyKey()
  const encryptedValue = (key && value && typeof value === 'string' && value.trim()) ? await encrypt(value, key) : value
  return apiJson('update_acordo_field', { acordo_id: acordoId, field_key: fieldKey, value: encryptedValue })
}

/**
 * Propose a value for a joint field
 */
export const proposeJointField = async (acordoId, fieldKey, value, nota) => {
  const key = getFamilyKey()
  const encryptedValue = (key && value && typeof value === 'string' && value.trim()) ? await encrypt(value, key) : value
  const encryptedNota = (key && nota && typeof nota === 'string' && nota.trim()) ? await encrypt(nota, key) : nota
  return apiJson('propose_joint_field', { acordo_id: acordoId, field_key: fieldKey, value: encryptedValue, nota: encryptedNota })
}

/**
 * Approve partner's proposal for a joint field
 */
export const approveJointField = async (acordoId, fieldKey) => {
  return apiJson('approve_joint_field', { acordo_id: acordoId, field_key: fieldKey })
}

/**
 * Counter-propose with a new value for a joint field
 */
export const counterProposeField = async (acordoId, fieldKey, value, nota) => {
  const key = getFamilyKey()
  const encryptedValue = (key && value && typeof value === 'string' && value.trim()) ? await encrypt(value, key) : value
  const encryptedNota = (key && nota && typeof nota === 'string' && nota.trim()) ? await encrypt(nota, key) : nota
  return apiJson('counter_propose_field', { acordo_id: acordoId, field_key: fieldKey, value: encryptedValue, nota: encryptedNota })
}

/**
 * Add a child to the agreement (FormData with optional file)
 */
export const addAcordoChild = async (acordoId, data, certFile) => {
  const key = getFamilyKey()
  const encrypted = { ...data }
  if (key) {
    if (encrypted.nome && typeof encrypted.nome === 'string' && encrypted.nome.trim()) encrypted.nome = await encrypt(encrypted.nome, key)
    if (encrypted.cc && typeof encrypted.cc === 'string' && encrypted.cc.trim()) encrypted.cc = await encrypt(encrypted.cc, key)
    if (encrypted.naturalidade && typeof encrypted.naturalidade === 'string' && encrypted.naturalidade.trim()) encrypted.naturalidade = await encrypt(encrypted.naturalidade, key)
    if (encrypted.nif && typeof encrypted.nif === 'string' && encrypted.nif.trim()) encrypted.nif = await encrypt(encrypted.nif, key)
  }
  const payload = { acordo_id: acordoId, ...encrypted }
  if (certFile) payload.certidao = certFile
  return api('add_acordo_child', payload, true)
}

/**
 * Update a child in the agreement
 */
export const updateAcordoChild = async (acordoId, childId, data) => {
  const key = getFamilyKey()
  const encrypted = { ...data }
  if (key) {
    if (encrypted.nome && typeof encrypted.nome === 'string' && encrypted.nome.trim()) encrypted.nome = await encrypt(encrypted.nome, key)
    if (encrypted.cc && typeof encrypted.cc === 'string' && encrypted.cc.trim()) encrypted.cc = await encrypt(encrypted.cc, key)
    if (encrypted.naturalidade && typeof encrypted.naturalidade === 'string' && encrypted.naturalidade.trim()) encrypted.naturalidade = await encrypt(encrypted.naturalidade, key)
    if (encrypted.nif && typeof encrypted.nif === 'string' && encrypted.nif.trim()) encrypted.nif = await encrypt(encrypted.nif, key)
  }
  return apiJson('update_acordo_child', { acordo_id: acordoId, child_id: childId, ...encrypted })
}

/**
 * Delete a child from the agreement
 */
export const deleteAcordoChild = async (acordoId, childId) => {
  return apiJson('delete_acordo_child', { acordo_id: acordoId, child_id: childId })
}

/**
 * Upload birth certificate for a child in the agreement
 */
export const uploadChildCertidao = (acordoId, childId, file) =>
  api('upload_child_certidao', { acordo_id: acordoId, child_id: childId, file }, true)

/**
 * Check if all required fields are complete
 */
export const checkAcordoReady = (acordoId) =>
  api('check_acordo_ready', { acordo_id: acordoId }, true)

/**
 * Confirm the agreement (both parties must confirm)
 */
export const confirmAcordo = (acordoId) =>
  apiJson('confirm_acordo', { acordo_id: acordoId })

/**
 * Generate the agreement PDF
 */
export const generateAcordoPdf = (acordoId) =>
  api('generate_acordo_pdf', { acordo_id: acordoId }, true)

/**
 * Save the agreement PDF from HTML content
 */
export const saveAcordoPdf = (acordoId, html) =>
  apiJson('save_acordo_pdf', { acordo_id: acordoId, html })

/**
 * Download the agreement bundle (PDF + certificates)
 */
export const downloadAcordoBundle = (acordoId) =>
  api('download_acordo_bundle', { acordo_id: acordoId }, true)

/**
 * Upload a legally certified agreement document
 */
export const uploadAcordoCertificado = (acordoId, file, date) =>
  api('upload_acordo_certificado', { acordo_id: acordoId, file, data_homologacao: date }, true)

/**
 * Cancel the agreement
 */
export const cancelAcordo = (acordoId) =>
  apiJson('cancel_acordo', { acordo_id: acordoId })

/**
 * Get the history of changes for a specific field
 */
export const getFieldHistory = async (acordoId, fieldKey) => {
  const result = await api('get_field_history', { acordo_id: acordoId, field_key: fieldKey }, true)
  if (!result.success) return result

  const key = getFamilyKey()
  if (key && result.historico && Array.isArray(result.historico)) {
    for (const entry of result.historico) {
      if (entry.valor_anterior && typeof entry.valor_anterior === 'string') {
        try { entry.valor_anterior = await decrypt(entry.valor_anterior, key) } catch (e) { /* plaintext */ }
      }
      if (entry.valor_novo && typeof entry.valor_novo === 'string') {
        try { entry.valor_novo = await decrypt(entry.valor_novo, key) } catch (e) { /* plaintext */ }
      }
      if (entry.nota && typeof entry.nota === 'string') {
        try { entry.nota = await decrypt(entry.nota, key) } catch (e) { /* plaintext */ }
      }
    }
  }

  return result
}

/**
 * Upload a previous agreement document
 */
export const uploadAcordoAnterior = (acordoId, file) =>
  api('upload_acordo_anterior', { acordo_id: acordoId, file }, true)

/**
 * Get existing (pre-uploaded) agreement
 */
export const getAcordoExistente = () => api('get_acordo_existente', {}, true)

/**
 * Upload an existing agreement document
 */
export const uploadAcordoExistente = (file, date, notas) =>
  api('upload_acordo_existente', { file, data_homologacao: date, notas }, true)

/**
 * Delete existing (pre-uploaded) agreement
 */
export const deleteAcordoExistente = () => api('delete_acordo_existente', {}, true)
