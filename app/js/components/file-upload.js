/**
 * File Upload Component
 * Drag-and-drop file upload with preview
 */

/**
 * Create a file upload zone
 * @param {Object} options
 * @param {string} options.id - Unique ID for the input
 * @param {string} [options.name] - Input name (defaults to id)
 * @param {string} [options.accept] - Accepted file types (default: all)
 * @param {number} [options.maxSize=5242880] - Max file size in bytes (default 5MB)
 * @param {boolean} [options.preview=true] - Show image preview
 * @param {string} [options.label] - Label text
 * @param {string} [options.hint] - Hint text below upload zone
 * @returns {string} File upload HTML
 */
export function FileUpload({
  id,
  name,
  accept = '',
  maxSize = 5 * 1024 * 1024,
  preview = true,
  label = '',
  hint = ''
}) {
  const inputName = name || id
  const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(0)

  return `
    ${label ? `<label class="label">${label}</label>` : ''}
    <div
      id="${id}-zone"
      class="file-upload-zone"
      onclick="document.getElementById('${id}').click()"
      ondragover="window.handleFileDragOver(event, '${id}')"
      ondragleave="window.handleFileDragLeave(event, '${id}')"
      ondrop="window.handleFileDrop(event, '${id}')"
    >
      <input
        type="file"
        id="${id}"
        name="${inputName}"
        ${accept ? `accept="${accept}"` : ''}
        class="hidden"
        onchange="window.handleFileSelect(event, '${id}', ${maxSize}, ${preview})"
      />
      <div id="${id}-placeholder" class="file-upload-placeholder">
        <svg class="w-10 h-10 mx-auto text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
        </svg>
        <p class="text-slate-600 dark:text-slate-400 font-medium">
          Clique ou arraste um ficheiro
        </p>
        <p class="text-slate-400 dark:text-slate-500 text-sm mt-1">
          Maximo ${maxSizeMB}MB
        </p>
      </div>
      <div id="${id}-preview" class="file-upload-preview hidden">
        <div id="${id}-image-container" class="hidden mb-3">
          <img id="${id}-image" class="max-h-32 mx-auto rounded-lg" alt="Preview" />
        </div>
        <div id="${id}-file-info" class="flex items-center justify-center gap-3">
          <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          <div class="text-left">
            <p id="${id}-filename" class="text-slate-700 dark:text-slate-300 font-medium text-sm truncate max-w-48"></p>
            <p id="${id}-filesize" class="text-slate-400 text-xs"></p>
          </div>
          <button
            type="button"
            onclick="event.stopPropagation(); window.clearFileUpload('${id}')"
            class="ml-2 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <svg class="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
    ${hint ? `<p class="text-slate-500 dark:text-slate-400 text-sm mt-2">${hint}</p>` : ''}
    <p id="${id}-error" class="text-red-500 text-sm mt-2 hidden"></p>
  `
}

/**
 * Handle file drag over
 */
window.handleFileDragOver = function(event, id) {
  event.preventDefault()
  event.stopPropagation()
  const zone = document.getElementById(`${id}-zone`)
  if (zone) zone.classList.add('dragover')
}

/**
 * Handle file drag leave
 */
window.handleFileDragLeave = function(event, id) {
  event.preventDefault()
  event.stopPropagation()
  const zone = document.getElementById(`${id}-zone`)
  if (zone) zone.classList.remove('dragover')
}

/**
 * Handle file drop
 */
window.handleFileDrop = function(event, id) {
  event.preventDefault()
  event.stopPropagation()

  const zone = document.getElementById(`${id}-zone`)
  if (zone) zone.classList.remove('dragover')

  const files = event.dataTransfer.files
  if (files.length > 0) {
    const input = document.getElementById(id)
    if (input) {
      // Create a new FileList with the dropped file
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(files[0])
      input.files = dataTransfer.files

      // Trigger change event
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }
}

/**
 * Handle file selection
 */
window.handleFileSelect = function(event, id, maxSize, showPreview) {
  const input = event.target
  const file = input.files[0]

  const zone = document.getElementById(`${id}-zone`)
  const placeholder = document.getElementById(`${id}-placeholder`)
  const preview = document.getElementById(`${id}-preview`)
  const imageContainer = document.getElementById(`${id}-image-container`)
  const image = document.getElementById(`${id}-image`)
  const filename = document.getElementById(`${id}-filename`)
  const filesize = document.getElementById(`${id}-filesize`)
  const error = document.getElementById(`${id}-error`)

  // Reset error
  if (error) {
    error.textContent = ''
    error.classList.add('hidden')
  }

  if (!file) {
    clearFileUpload(id)
    return
  }

  // Validate size
  if (file.size > maxSize) {
    const maxMB = (maxSize / (1024 * 1024)).toFixed(0)
    if (error) {
      error.textContent = `O ficheiro excede o tamanho maximo de ${maxMB}MB`
      error.classList.remove('hidden')
    }
    input.value = ''
    return
  }

  // Show preview
  if (zone) zone.classList.add('has-file')
  if (placeholder) placeholder.classList.add('hidden')
  if (preview) preview.classList.remove('hidden')

  // Set file info
  if (filename) filename.textContent = file.name
  if (filesize) filesize.textContent = formatFileSize(file.size)

  // Show image preview if applicable
  if (showPreview && file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      if (image) {
        image.src = e.target.result
        if (imageContainer) imageContainer.classList.remove('hidden')
      }
    }
    reader.readAsDataURL(file)
  } else {
    if (imageContainer) imageContainer.classList.add('hidden')
  }

  // Dispatch custom event for external listeners
  const customEvent = new CustomEvent('fileSelected', { detail: { file, id } })
  document.dispatchEvent(customEvent)
}

/**
 * Clear file upload
 */
window.clearFileUpload = function(id) {
  const input = document.getElementById(id)
  const zone = document.getElementById(`${id}-zone`)
  const placeholder = document.getElementById(`${id}-placeholder`)
  const preview = document.getElementById(`${id}-preview`)
  const imageContainer = document.getElementById(`${id}-image-container`)
  const image = document.getElementById(`${id}-image`)
  const error = document.getElementById(`${id}-error`)

  if (input) input.value = ''
  if (zone) zone.classList.remove('has-file')
  if (placeholder) placeholder.classList.remove('hidden')
  if (preview) preview.classList.add('hidden')
  if (imageContainer) imageContainer.classList.add('hidden')
  if (image) image.src = ''
  if (error) {
    error.textContent = ''
    error.classList.add('hidden')
  }

  // Dispatch clear event
  const customEvent = new CustomEvent('fileCleared', { detail: { id } })
  document.dispatchEvent(customEvent)
}

/**
 * Get selected file from upload
 * @param {string} id - Upload input ID
 * @returns {File|null}
 */
export function getSelectedFile(id) {
  const input = document.getElementById(id)
  return input?.files?.[0] || null
}

/**
 * Format file size for display
 * @param {number} bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Export for use in other modules
export { formatFileSize }
