/**
 * Calendar Component
 * Month view calendar grid with event indicators
 * Supports compact (2-week) and expanded (full month) modes
 */
console.log('calendar.js loaded - change 5')

import { S } from '../lib/strings.js'

const DAYS_SHORT = S.calendar.days
const MONTHS = S.calendar.months

/**
 * Get days in month
 */
function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

/**
 * Get first day of month (0 = Sunday)
 */
function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

/**
 * Format date as YYYY-MM-DD
 */
function formatDateKey(year, month, day) {
  const m = String(month + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

/**
 * Check if date is today
 */
function isToday(year, month, day) {
  const today = new Date()
  return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day
}

/**
 * Get the week number of a day in the month (0-indexed)
 */
function getWeekOfMonth(year, month, day) {
  const firstDay = getFirstDayOfMonth(year, month)
  return Math.floor((firstDay + day - 1) / 7)
}

/**
 * Get current week number of the month
 */
function getCurrentWeekOfMonth() {
  const today = new Date()
  return getWeekOfMonth(today.getFullYear(), today.getMonth(), today.getDate())
}

/**
 * Create calendar component
 * @param {Object} options
 * @param {number} options.month - Month (1-12)
 * @param {number} options.year - Year
 * @param {Object} options.events - Events map { 'YYYY-MM-DD': [event, ...] }
 * @param {string} [options.selectedDate] - Selected date 'YYYY-MM-DD'
 * @param {string} [options.onDayClick] - Click handler function name
 * @param {string} [options.onMonthChange] - Month change handler function name
 * @param {boolean} [options.compact] - Show compact 2-week view
 * @param {string} [options.onToggleCompact] - Toggle compact mode handler
 * @returns {string} Calendar HTML
 */
export function Calendar({ month, year, events = {}, selectedDate, onDayClick, onMonthChange, compact = false, onToggleCompact }) {
  const monthIndex = month - 1 // Convert to 0-indexed
  const daysInMonth = getDaysInMonth(year, monthIndex)
  const firstDay = getFirstDayOfMonth(year, monthIndex)

  // Check if this is the current month
  const today = new Date()
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIndex

  // For compact mode, determine which 2 weeks to show
  let compactStartWeek = 0
  if (compact && isCurrentMonth) {
    compactStartWeek = getCurrentWeekOfMonth()
  }

  // Build calendar grid
  const days = []

  // Add empty cells for days before first day of month
  for (let i = 0; i < firstDay; i++) {
    days.push({ empty: true, week: 0 })
  }

  // Add days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = formatDateKey(year, monthIndex, day)
    const dayEvents = events[dateKey] || []
    const week = getWeekOfMonth(year, monthIndex, day)

    days.push({
      day,
      dateKey,
      week,
      isToday: isToday(year, monthIndex, day),
      isSelected: selectedDate === dateKey,
      hasEvents: dayEvents.length > 0,
      events: dayEvents
    })
  }

  // In compact mode, filter to show only 2 weeks
  let displayDays = days
  if (compact) {
    displayDays = days.filter(d => {
      if (d.empty) {
        // Show empty cells only if they're in the visible weeks
        const emptyWeek = 0 // Empty cells are always in week 0
        return emptyWeek >= compactStartWeek && emptyWeek < compactStartWeek + 2
      }
      return d.week >= compactStartWeek && d.week < compactStartWeek + 2
    })

    // If we're showing week 0 and there are empty cells, include them
    // Otherwise, we need to add empty cells at the start if our first visible day isn't Sunday
    if (compactStartWeek > 0 && displayDays.length > 0) {
      const firstVisibleDay = displayDays.find(d => !d.empty)
      if (firstVisibleDay) {
        const dayOfWeek = new Date(year, monthIndex, firstVisibleDay.day).getDay()
        const emptyCells = []
        for (let i = 0; i < dayOfWeek; i++) {
          emptyCells.push({ empty: true, week: compactStartWeek })
        }
        displayDays = [...emptyCells, ...displayDays.filter(d => !d.empty || d.week === compactStartWeek)]
      }
    }
  }

  // Toggle button icon
  const toggleIcon = compact
    ? `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
       </svg>`
    : `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/>
       </svg>`

  // Build HTML
  return `
    <div class="calendar ${compact ? 'calendar-compact' : ''}">
      <!-- Month Header -->
      <div class="calendar-header flex items-center justify-between mb-4">
        <button onclick="${onMonthChange}(-1)" class="btn btn-icon btn-secondary">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <div class="flex items-center gap-2">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">
            ${MONTHS[monthIndex]} ${year}
          </h2>
          ${onToggleCompact ? `
            <button onclick="${onToggleCompact}()" class="btn btn-icon btn-secondary mobile-only" title="${compact ? S.nav.expand : S.nav.compact}">
              ${toggleIcon}
            </button>
          ` : ''}
        </div>
        <button onclick="${onMonthChange}(1)" class="btn btn-icon btn-secondary">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>

      <!-- Day Names -->
      <div class="calendar-grid calendar-header-row">
        ${DAYS_SHORT.map(d => `
          <div class="calendar-day-name text-center text-xs font-medium text-slate-500 dark:text-slate-400 py-2">
            ${d}
          </div>
        `).join('')}
      </div>

      <!-- Calendar Grid -->
      <div class="calendar-grid">
        ${displayDays.map(d => {
          if (d.empty) {
            return `<div class="calendar-day empty"></div>`
          }

          const classes = ['calendar-day']
          if (d.isToday) classes.push('today')
          if (d.isSelected) classes.push('selected')
          if (d.hasEvents) classes.push('has-events')

          // Get unique dot colors (one per event type, orange for swaps)
          const dotColors = [...new Set(d.events.map(e =>
            e.status === 'em_troca' ? '#F97316' : getEventHexColor(e.tipo || e.type)
          ))]

          return `
            <div
              class="${classes.join(' ')}"
              onclick="${onDayClick}('${d.dateKey}')"
            >
              <span class="day-number">${d.day}</span>
              ${d.hasEvents ? `
                <div class="event-dots">
                  ${dotColors.slice(0, 3).map(color => `
                    <span class="event-dot" style="background:${color}"></span>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `
        }).join('')}
      </div>
    </div>
  `
}

/**
 * Get event hex color based on type (matches agenda_tipos_evento table)
 */
export function getEventHexColor(tipo) {
  const colors = {
    custodia: '#3B82F6',
    ferias: '#F97316',
    saude: '#EF4444',
    escola: '#8B5CF6',
    extra: '#10B981'
  }
  return colors[tipo?.toLowerCase()] || '#3B82F6'
}

/**
 * Get event Tailwind color name based on type
 */
export function getEventColor(tipo) {
  const colors = {
    custodia: 'blue',
    ferias: 'orange',
    saude: 'red',
    escola: 'purple',
    extra: 'emerald'
  }
  return colors[tipo?.toLowerCase()] || 'blue'
}

/**
 * Get event SVG icon based on type (matching iOS SF Symbols)
 */
export function getEventIcon(tipo) {
  const icons = {
    custodia: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`,
    ferias: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"/></svg>`,
    saude: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/></svg>`,
    escola: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>`,
    extra: `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1l-5.2 2.2v4.7h2v-3.4l1.8-.7-1.6 8.1-4.9-1-.4 2 7 1.4z"/></svg>`
  }
  return icons[tipo?.toLowerCase()] || icons.custodia
}

/**
 * Get month name
 */
export function getMonthName(month) {
  return MONTHS[month - 1]
}

/**
 * Export utilities
 */
export { formatDateKey, MONTHS, DAYS_SHORT }
