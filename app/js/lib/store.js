/**
 * Simple reactive store - no dependencies
 */
console.log('store.js loaded - change 3')

const STORAGE_KEY = 'elios_auth'
const SESSION_KEY = 'elios_session_key'
const PIN_VALIDITY_HOURS = 24

// State
let state = {
  // Auth state
  isAuthenticated: false,
  user: null,
  token: null,
  familyKey: null, // Never persisted

  // Family state
  family: {
    membros: [],
    criancas: [],
    codigoPartilha: null,
    isPremium: false,
    dadosPessoais: null,
    loading: false
  },

  // Agenda state
  agenda: {
    eventos: [],
    selectedDate: null,
    selectedMonth: new Date().getMonth() + 1,
    selectedYear: new Date().getFullYear(),
    loading: false
  },

  // Finances state
  financas: {
    despesas: [],
    liquidacoes: [],
    balanco: null,
    selectedMonth: new Date().getMonth() + 1,
    selectedYear: new Date().getFullYear(),
    loading: false
  },

  // Partilha state
  partilha: {
    categorias: [],
    aRever: [],
    ativos: [],
    arquivados: [],
    mesesDisponiveis: [],
    quota: null,
    selectedCategoryId: null,
    selectedSubcategoryId: null,
    selectedMes: null,
    loading: false,
    currentTopicId: null,
    currentTopicComments: [],
    pollingInterval: null
  }
}

// Subscribers
const subscribers = new Set()

// Load persisted state
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      state.isAuthenticated = parsed.isAuthenticated || false
      state.user = parsed.user || null
      state.token = parsed.token || null
    }

    // Try to restore family key from session (24h PIN-free access)
    const sessionData = localStorage.getItem(SESSION_KEY)
    if (sessionData && state.isAuthenticated) {
      const session = JSON.parse(sessionData)
      const hoursSinceVerified = (Date.now() - session.timestamp) / (1000 * 60 * 60)

      if (hoursSinceVerified < PIN_VALIDITY_HOURS && session.key) {
        // Session is still valid - restore family key without PIN
        state.familyKey = session.key
        console.log(`PIN session restored (${Math.round(hoursSinceVerified)}h old)`)
      } else {
        // Session expired - clear it
        localStorage.removeItem(SESSION_KEY)
        console.log('PIN session expired')
      }
    }
  } catch (e) {
    console.error('Failed to load state:', e)
  }
}

// Persist state (excluding familyKey)
function persistState() {
  try {
    const toSave = {
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      token: state.token
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
  } catch (e) {
    console.error('Failed to persist state:', e)
  }
}

// Notify subscribers
function notify() {
  subscribers.forEach(fn => fn(state))
}

// Public API
export function getState() {
  return { ...state }
}

export function subscribe(fn) {
  subscribers.add(fn)
  return () => subscribers.delete(fn)
}

export function setAuth(user, token) {
  state.isAuthenticated = true
  state.user = user
  state.token = token
  persistState()
  notify()
}

export function setFamilyKey(key) {
  state.familyKey = key

  // Store session key with timestamp for 24h PIN-free access
  if (key) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        key: key,
        timestamp: Date.now()
      }))
    } catch (e) {
      console.error('Failed to store session key:', e)
    }
  }

  notify()
}

export function clearFamilyKey() {
  state.familyKey = null
  // Don't clear session key here - only on logout or expiry
  // This allows session timeout to work while still having 24h PIN-free
  notify()
}

export function logout() {
  state.isAuthenticated = false
  state.user = null
  state.token = null
  state.familyKey = null
  // Reset feature states
  state.family = { membros: [], criancas: [], codigoPartilha: null, isPremium: false, dadosPessoais: null, loading: false }
  state.agenda = { eventos: [], selectedDate: null, selectedMonth: new Date().getMonth() + 1, selectedYear: new Date().getFullYear(), loading: false }
  state.financas = { despesas: [], liquidacoes: [], balanco: null, selectedMonth: new Date().getMonth() + 1, selectedYear: new Date().getFullYear(), loading: false }
  state.partilha = { categorias: [], aRever: [], ativos: [], arquivados: [], mesesDisponiveis: [], quota: null, selectedCategoryId: null, selectedSubcategoryId: null, selectedMes: null, loading: false, currentTopicId: null, currentTopicComments: [], pollingInterval: null }
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem('elios_encrypted_family_key')
  notify()
}

export function isAuthenticated() {
  return state.isAuthenticated
}

export function getToken() {
  return state.token
}

export function setToken(token) {
  state.token = token
  // Don't persist yet - wait for full auth
}

export function getFamilyKey() {
  return state.familyKey
}

/**
 * Try to restore family key from session storage (24h PIN-free)
 * Returns true if key was restored, false if PIN is needed
 */
export function tryRestoreSessionKey() {
  if (state.familyKey) return true // Already have key

  try {
    const sessionData = localStorage.getItem(SESSION_KEY)
    if (!sessionData) return false

    const session = JSON.parse(sessionData)
    const hoursSinceVerified = (Date.now() - session.timestamp) / (1000 * 60 * 60)

    if (hoursSinceVerified < PIN_VALIDITY_HOURS && session.key) {
      state.familyKey = session.key
      notify()
      return true
    } else {
      // Session expired
      localStorage.removeItem(SESSION_KEY)
      return false
    }
  } catch (e) {
    return false
  }
}

/**
 * Clear the session key (requires PIN on next access)
 */
export function clearSessionKey() {
  localStorage.removeItem(SESSION_KEY)
}

export function getUser() {
  return state.user
}

// ============================================
// Family
// ============================================

export function getFamily() {
  return { ...state.family }
}

export function setFamily(data) {
  state.family = { ...state.family, ...data }
  notify()
}

export function setFamilyLoading(loading) {
  state.family.loading = loading
  notify()
}

/**
 * Check if the user has a connected partner
 * Used to gate certain features (Agenda, Financas, Partilha)
 */
export function hasPartner() {
  return !!state.family.parceiro
}

// ============================================
// Agenda
// ============================================

export function getAgenda() {
  return { ...state.agenda }
}

export function setAgenda(data) {
  state.agenda = { ...state.agenda, ...data }
  notify()
}

export function setAgendaLoading(loading) {
  state.agenda.loading = loading
  notify()
}

export function setSelectedDate(date) {
  state.agenda.selectedDate = date
  notify()
}

export function setAgendaMonth(month, year) {
  state.agenda.selectedMonth = month
  state.agenda.selectedYear = year
  notify()
}

// ============================================
// Finances
// ============================================

export function getFinancas() {
  return { ...state.financas }
}

export function setFinancas(data) {
  state.financas = { ...state.financas, ...data }
  notify()
}

export function setFinancasLoading(loading) {
  state.financas.loading = loading
  notify()
}

export function setFinancasMonth(month, year) {
  state.financas.selectedMonth = month
  state.financas.selectedYear = year
  notify()
}

// ============================================
// Partilha
// ============================================

export function getPartilha() {
  return { ...state.partilha }
}

export function setPartilha(data) {
  state.partilha = { ...state.partilha, ...data }
  notify()
}

export function setPartilhaLoading(loading) {
  state.partilha.loading = loading
  notify()
}

export function setPartilhaCategoryFilter(catId) {
  state.partilha.selectedCategoryId = catId
  state.partilha.selectedSubcategoryId = null
  notify()
}

export function setPartilhaSubcategoryFilter(subId) {
  state.partilha.selectedSubcategoryId = subId
  notify()
}

export function setPartilhaMonthFilter(mesObj) {
  state.partilha.selectedMes = mesObj
  notify()
}

export function setCurrentTopic(topicId, comments = []) {
  state.partilha.currentTopicId = topicId
  state.partilha.currentTopicComments = comments
}

export function clearCurrentTopic() {
  state.partilha.currentTopicId = null
  state.partilha.currentTopicComments = []
  if (state.partilha.pollingInterval) {
    clearInterval(state.partilha.pollingInterval)
    state.partilha.pollingInterval = null
  }
}

export function setPollingInterval(intervalId) {
  state.partilha.pollingInterval = intervalId
}

// Initialize
loadState()
