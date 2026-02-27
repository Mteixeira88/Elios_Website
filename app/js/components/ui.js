/**
 * UI Components - template literal based
 * Styled to match main Elios website
 */
console.log('ui.js loaded - change 5')

import { S } from '../lib/strings.js'

/**
 * Elios Logo SVG Component
 */
export function EliosLogo({ size = 42 } = {}) {
  return `<img src="assets/logo.svg" alt="Elios" width="${size}" height="${size}" style="border-radius: ${Math.round(size * 0.2)}px;" />`
}

/**
 * Button Component
 */
export function Button({ text, type = 'button', variant = 'primary', loading = false, disabled = false, full = false, onclick = '', icon = '' }) {
  const classes = ['btn', `btn-${variant}`]
  if (full) classes.push('btn-full')

  const disabledAttr = disabled || loading ? 'disabled' : ''
  const onclickAttr = onclick ? `onclick="${onclick}"` : ''

  const content = loading
    ? `<span class="spinner"></span> ${S.common.processing}`
    : (icon ? `${icon} ${text}` : text)

  return `<button type="${type}" class="${classes.join(' ')}" ${disabledAttr} ${onclickAttr}>${content}</button>`
}

/**
 * Input Component
 */
export function Input({ name, type = 'text', label = '', placeholder = '', value = '', required = false, autofocus = false, disabled = false, error = '', maxlength = null, minlength = null, pattern = null }) {
  const inputClass = error ? 'input input-error' : 'input'
  const requiredAttr = required ? 'required' : ''
  const autofocusAttr = autofocus ? 'autofocus' : ''
  const disabledAttr = disabled ? 'disabled' : ''
  const maxlengthAttr = maxlength ? `maxlength="${maxlength}"` : ''
  const minlengthAttr = minlength ? `minlength="${minlength}"` : ''
  const patternAttr = pattern ? `pattern="${pattern}"` : ''

  return `
    <div>
      ${label ? `<label class="label" for="${name}">${label}</label>` : ''}
      <input
        type="${type}"
        id="${name}"
        name="${name}"
        class="${inputClass} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}"
        placeholder="${placeholder}"
        value="${value}"
        ${requiredAttr}
        ${autofocusAttr}
        ${disabledAttr}
        ${maxlengthAttr}
        ${minlengthAttr}
        ${patternAttr}
      >
      ${error ? `<p class="text-red-500 dark:text-red-400 text-sm mt-2">${error}</p>` : ''}
    </div>
  `
}

/**
 * Card Component
 */
export function Card({ content, className = '' }) {
  return `<div class="card ${className}">${content}</div>`
}

/**
 * Alert Component
 */
export function Alert({ message, type = 'info' }) {
  const icons = {
    info: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    warning: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`,
    success: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
    error: `<svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
  }

  return `
    <div class="alert alert-${type} flex items-start gap-3">
      ${icons[type] || icons.info}
      <span>${message}</span>
    </div>
  `
}

/**
 * Spinner Component
 */
export function Spinner({ size = 'md' }) {
  const sizeClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-5 h-5'
  return `<span class="spinner ${sizeClass}"></span>`
}

/**
 * Icon Components
 */
export function IconLock() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>`
}

export function IconShield() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>`
}

export function IconCalendar() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>`
}

export function IconWallet() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>`
}

export function IconShare() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>`
}

export function IconStar() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>`
}

export function IconSettings() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>`
}

export function IconLogout() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>`
}

/**
 * Feature Card Component for Dashboard
 */
export function FeatureCard({ title, icon, color = 'blue', onclick = '' }) {
  const colorClasses = {
    blue: 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400',
    orange: 'bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400',
    red: 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'
  }

  const onclickAttr = onclick ? `onclick="${onclick}"` : ''

  return `
    <div class="feature-card" ${onclickAttr}>
      <div class="w-12 h-12 ${colorClasses[color] || colorClasses.blue} rounded-xl flex items-center justify-center mx-auto mb-3">
        <div class="w-6 h-6">${icon}</div>
      </div>
      <h3 class="text-sm font-semibold text-slate-900 dark:text-white">${title}</h3>
    </div>
  `
}

/**
 * Header with Logo Component
 */
export function AppHeader({ title = 'Elios', showLogo = true, rightContent = '' }) {
  return `
    <header class="dashboard-header safe-area-top">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          ${showLogo ? EliosLogo({ size: 36 }) : ''}
          <span class="text-xl font-bold tracking-tight">${title}</span>
        </div>
        ${rightContent}
      </div>
    </header>
  `
}

/**
 * Badge Component
 * @param {Object} options
 * @param {string} options.text - Badge text
 * @param {string} [options.color='blue'] - Color: blue, green, orange, red, gray, purple
 * @param {string} [options.size='md'] - Size: sm, md
 */
export function Badge({ text, color = 'blue', size = 'md' }) {
  const colorClasses = {
    blue: 'badge-blue',
    green: 'badge-green',
    orange: 'badge-orange',
    red: 'badge-red',
    gray: 'badge-gray',
    purple: 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300'
  }

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'

  return `<span class="badge ${colorClasses[color] || colorClasses.blue} ${sizeClasses}">${text}</span>`
}

/**
 * Tab Navigation Component
 * @param {Object} options
 * @param {Array} options.tabs - Array of {id, label} objects
 * @param {string} options.activeTab - Active tab ID
 * @param {string} options.onChange - Function name to call on tab change
 */
export function TabNav({ tabs, activeTab, onChange }) {
  return `
    <div class="tab-nav">
      ${tabs.map(tab => `
        <button
          type="button"
          class="tab-item ${tab.id === activeTab ? 'active' : ''}"
          onclick="${onChange}('${tab.id}')"
        >
          ${tab.label}
        </button>
      `).join('')}
    </div>
  `
}

/**
 * Select Dropdown Component
 * @param {Object} options
 * @param {string} options.name - Input name
 * @param {string} [options.label] - Label text
 * @param {Array} options.options - Array of {value, label} or strings
 * @param {string} [options.value] - Selected value
 * @param {string} [options.placeholder] - Placeholder option
 * @param {string} [options.onChange] - Function name to call on change
 */
export function Select({ name, label = '', options = [], value = '', placeholder = '', onChange = '' }) {
  const onChangeAttr = onChange ? `onchange="${onChange}(this.value)"` : ''

  return `
    <div>
      ${label ? `<label class="label" for="${name}">${label}</label>` : ''}
      <select
        id="${name}"
        name="${name}"
        class="input"
        ${onChangeAttr}
      >
        ${placeholder ? `<option value="">${placeholder}</option>` : ''}
        ${options.map(opt => {
          const optValue = typeof opt === 'object' ? opt.value : opt
          const optLabel = typeof opt === 'object' ? opt.label : opt
          const selected = optValue === value ? 'selected' : ''
          return `<option value="${optValue}" ${selected}>${optLabel}</option>`
        }).join('')}
      </select>
    </div>
  `
}

/**
 * Textarea Component
 * @param {Object} options
 * @param {string} options.name - Input name
 * @param {string} [options.label] - Label text
 * @param {string} [options.placeholder] - Placeholder text
 * @param {string} [options.value] - Current value
 * @param {number} [options.rows=4] - Number of rows
 * @param {boolean} [options.required] - Required field
 */
export function Textarea({ name, label = '', placeholder = '', value = '', rows = 4, required = false }) {
  const requiredAttr = required ? 'required' : ''

  return `
    <div>
      ${label ? `<label class="label" for="${name}">${label}</label>` : ''}
      <textarea
        id="${name}"
        name="${name}"
        class="input"
        placeholder="${placeholder}"
        rows="${rows}"
        ${requiredAttr}
      >${value}</textarea>
    </div>
  `
}

/**
 * Date Input Component (native HTML5)
 * @param {Object} options
 * @param {string} options.name - Input name
 * @param {string} [options.label] - Label text
 * @param {string} [options.value] - Current value (YYYY-MM-DD)
 * @param {string} [options.min] - Minimum date
 * @param {string} [options.max] - Maximum date
 * @param {boolean} [options.required] - Required field
 */
export function DateInput({ name, label = '', value = '', min = '', max = '', required = false }) {
  const requiredAttr = required ? 'required' : ''
  const minAttr = min ? `min="${min}"` : ''
  const maxAttr = max ? `max="${max}"` : ''

  return `
    <div>
      ${label ? `<label class="label" for="${name}">${label}</label>` : ''}
      <input
        type="date"
        id="${name}"
        name="${name}"
        class="input"
        value="${value}"
        ${minAttr}
        ${maxAttr}
        ${requiredAttr}
      >
    </div>
  `
}

/**
 * Currency Input Component
 * @param {Object} options
 * @param {string} options.name - Input name
 * @param {string} [options.label] - Label text
 * @param {string|number} [options.value] - Current value
 * @param {string} [options.placeholder='0.00'] - Placeholder
 * @param {boolean} [options.required] - Required field
 */
export function CurrencyInput({ name, label = '', value = '', placeholder = '0.00', required = false }) {
  const requiredAttr = required ? 'required' : ''

  return `
    <div>
      ${label ? `<label class="label" for="${name}">${label}</label>` : ''}
      <div class="relative">
        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-medium">€</span>
        <input
          type="number"
          id="${name}"
          name="${name}"
          class="input pl-8"
          placeholder="${placeholder}"
          value="${value}"
          step="0.01"
          min="0"
          ${requiredAttr}
        >
      </div>
    </div>
  `
}

/**
 * Empty State Component
 * @param {Object} options
 * @param {string} [options.icon] - SVG icon HTML
 * @param {string} options.title - Title text
 * @param {string} [options.message] - Description message
 * @param {Object} [options.action] - Action button {text, onclick}
 */
export function EmptyState({ icon = '', title, message = '', action = null }) {
  const defaultIcon = `
    <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
    </svg>
  `

  return `
    <div class="empty-state">
      <div class="empty-state-icon">
        ${icon || defaultIcon}
      </div>
      <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">${title}</h3>
      ${message ? `<p class="text-slate-500 dark:text-slate-400 mb-4">${message}</p>` : ''}
      ${action ? `
        <button type="button" class="btn btn-primary" onclick="${action.onclick}">
          ${action.text}
        </button>
      ` : ''}
    </div>
  `
}

/**
 * List Item Component
 * @param {Object} options
 * @param {string} options.content - Main content HTML
 * @param {string} [options.subtitle] - Subtitle text
 * @param {string} [options.right] - Right side content HTML
 * @param {string} [options.onclick] - Click handler
 */
export function ListItem({ content, subtitle = '', right = '', onclick = '' }) {
  const onclickAttr = onclick ? `onclick="${onclick}"` : ''
  const cursorClass = onclick ? 'cursor-pointer' : ''

  return `
    <div class="list-item ${cursorClass}" ${onclickAttr}>
      <div class="flex-1 min-w-0">
        <div class="text-slate-900 dark:text-white font-medium">${content}</div>
        ${subtitle ? `<div class="text-slate-500 dark:text-slate-400 text-sm mt-0.5">${subtitle}</div>` : ''}
      </div>
      ${right ? `<div class="flex-shrink-0 ml-4">${right}</div>` : ''}
    </div>
  `
}

/**
 * Loading Skeleton Component
 * @param {Object} options
 * @param {string} [options.type='text'] - Type: text, circle, card
 * @param {number} [options.lines=1] - Number of lines for text type
 */
export function Skeleton({ type = 'text', lines = 1 }) {
  if (type === 'circle') {
    return `<div class="skeleton-circle"></div>`
  }

  if (type === 'card') {
    return `
      <div class="card animate-pulse">
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-4"></div>
        <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full mb-2"></div>
        <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
      </div>
    `
  }

  return Array(lines).fill(0).map((_, i) => `
    <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded ${i === lines - 1 ? 'w-2/3' : 'w-full'} mb-2 animate-pulse"></div>
  `).join('')
}

/**
 * Icon for Family/Users
 */
export function IconFamily() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>`
}

/**
 * Icon for Child
 */
export function IconChild() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>`
}

/**
 * Icon for Document
 */
export function IconDocument() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>`
}

/**
 * Icon for Plus/Add
 */
export function IconPlus() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
  </svg>`
}

/**
 * Icon for Edit/Pencil
 */
export function IconEdit() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>`
}

/**
 * Icon for Trash/Delete
 */
export function IconTrash() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>`
}

/**
 * Icon for Check/Confirm
 */
export function IconCheck() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
  </svg>`
}

/**
 * Icon for Eye/View
 */
export function IconEye() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>`
}

/**
 * Icon for Link
 */
export function IconLink() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>`
}

/**
 * Encryption Info Card Component
 * Shows a banner explaining that data is end-to-end encrypted
 * Based on iOS EncryptionInfoCard design
 * @param {Object} options
 * @param {string} [options.variant='default'] - 'default' or 'compact'
 * @param {boolean} [options.showLearnMore=false] - Show "Saber mais" link
 */
export function EncryptionInfoCard({ variant = 'default', showLearnMore = false } = {}) {
  if (variant === 'compact') {
    return `
      <div class="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm">
        <svg class="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
        </svg>
        <span>${S.encryption.compactText}</span>
      </div>
    `
  }

  return `
    <div class="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800/30">
      <svg class="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
      </svg>
      <div class="flex-1">
        <p class="text-sm font-medium text-green-800 dark:text-green-200">${S.encryption.title}</p>
        <p class="text-xs text-green-600 dark:text-green-400 mt-0.5">${S.encryption.description}</p>
      </div>
      ${showLearnMore ? `
        <a href="#/seguranca" class="text-xs text-green-600 dark:text-green-400 hover:underline whitespace-nowrap">
          ${S.encryption.learnMore}
        </a>
      ` : ''}
    </div>
  `
}
