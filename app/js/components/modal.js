/**
 * Modal Component
 * Reusable modal dialog with backdrop, header, and actions
 */
console.log('modal.js loaded - change 2')

import { S } from '../lib/strings.js'

/**
 * Create a modal HTML structure
 * @param {Object} options
 * @param {string} options.id - Unique modal ID
 * @param {string} options.title - Modal title
 * @param {string} options.content - Modal body content (HTML string)
 * @param {string} [options.size='md'] - Size: 'sm', 'md', 'lg', 'full'
 * @param {Array} [options.actions] - Footer action buttons [{text, variant, onclick}]
 * @param {boolean} [options.closeButton=true] - Show close button
 * @returns {string} Modal HTML
 */
export function Modal({ id, title, content, size = 'md', actions = [], closeButton = true }) {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    full: 'max-w-4xl'
  }

  const actionsHtml = actions.length > 0 ? `
    <div class="modal-footer flex gap-3 justify-end p-4 border-t border-slate-100 dark:border-slate-700">
      ${actions.map(action => `
        <button
          type="${action.type || 'button'}"
          class="btn btn-${action.variant || 'secondary'}"
          ${action.onclick ? `onclick="${action.onclick}"` : ''}
          ${action.disabled ? 'disabled' : ''}
        >
          ${action.loading ? '<span class="spinner"></span>' : ''}
          ${action.text}
        </button>
      `).join('')}
    </div>
  ` : ''

  return `
    <div id="${id}" class="modal-overlay hidden" onclick="window.handleModalBackdropClick(event, '${id}')">
      <div class="modal-content ${sizeClasses[size] || sizeClasses.md}" onclick="event.stopPropagation()">
        <div class="modal-header flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700">
          <h2 class="text-lg font-bold text-slate-900 dark:text-white">${title}</h2>
          ${closeButton ? `
            <button
              type="button"
              onclick="window.hideModal('${id}')"
              class="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              <svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          ` : ''}
        </div>
        <div class="modal-body p-4">
          ${content}
        </div>
        ${actionsHtml}
      </div>
    </div>
  `
}

/**
 * Show a modal by ID
 * @param {string} modalId
 */
export function showModal(modalId) {
  const modal = document.getElementById(modalId)
  if (modal) {
    modal.classList.remove('hidden')
    document.body.style.overflow = 'hidden'

    // Focus first input if exists
    setTimeout(() => {
      const firstInput = modal.querySelector('input, textarea, select')
      if (firstInput) firstInput.focus()
    }, 100)
  }
}

/**
 * Hide a modal by ID
 * @param {string} modalId
 */
export function hideModal(modalId) {
  const modal = document.getElementById(modalId)
  if (modal) {
    modal.classList.add('hidden')
    document.body.style.overflow = ''
  }
}

/**
 * Handle backdrop click (close on click outside)
 * @param {Event} event
 * @param {string} modalId
 */
export function handleModalBackdropClick(event, modalId) {
  if (event.target.classList.contains('modal-overlay')) {
    hideModal(modalId)
  }
}

// Attach global functions for onclick handlers
window.showModal = showModal
window.hideModal = hideModal
window.handleModalBackdropClick = handleModalBackdropClick

// ESC key handler
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const openModal = document.querySelector('.modal-overlay:not(.hidden)')
    if (openModal) {
      hideModal(openModal.id)
    }
  }
})

/**
 * Confirmation Modal Helper
 * @param {Object} options
 * @param {string} options.title - Modal title
 * @param {string} options.message - Confirmation message
 * @param {string} [options.confirmText='Confirmar'] - Confirm button text
 * @param {string} [options.cancelText='Cancelar'] - Cancel button text
 * @param {string} [options.confirmVariant='primary'] - Confirm button variant
 * @param {Function} options.onConfirm - Callback when confirmed
 * @returns {string} Modal HTML
 */
export function ConfirmModal({ title, message, confirmText, cancelText, confirmVariant = 'primary', onConfirm }) {
  confirmText = confirmText || S.common.confirm
  cancelText = cancelText || S.common.cancel
  const confirmId = `confirm_${Date.now()}`

  // Store callback globally
  window[`__confirm_${confirmId}`] = () => {
    hideModal(confirmId)
    if (onConfirm) onConfirm()
    delete window[`__confirm_${confirmId}`]
  }

  return Modal({
    id: confirmId,
    title,
    size: 'sm',
    content: `<p class="text-slate-600 dark:text-slate-300">${message}</p>`,
    actions: [
      { text: cancelText, variant: 'secondary', onclick: `window.hideModal('${confirmId}')` },
      { text: confirmText, variant: confirmVariant, onclick: `window.__confirm_${confirmId}()` }
    ]
  })
}

/**
 * Show a quick confirmation dialog
 * @param {Object} options - Same as ConfirmModal
 */
export function showConfirm(options) {
  const html = ConfirmModal(options)

  // Create temporary container
  const container = document.createElement('div')
  container.innerHTML = html
  const modalElement = container.firstElementChild
  const modalId = modalElement.id
  document.body.appendChild(modalElement)

  // Show modal
  showModal(modalId)

  // Remove on close
  const observer = new MutationObserver(() => {
    const modal = document.getElementById(modalId)
    if (modal && modal.classList.contains('hidden')) {
      modal.remove()
      observer.disconnect()
    }
  })

  observer.observe(document.getElementById(modalId), { attributes: true })
}

window.showConfirm = showConfirm
