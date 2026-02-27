/**
 * Simple hash-based router - no dependencies
 */
console.log('router.js loaded - change 1')

const routes = {}
let currentRoute = null
let beforeEach = null

export function addRoute(path, handler) {
  routes[path] = handler
}

export function setBeforeEach(fn) {
  beforeEach = fn
}

export function navigate(path) {
  window.location.hash = path
}

export function getCurrentPath() {
  return window.location.hash.slice(1) || '/'
}

export function getPathWithoutParams() {
  const fullPath = getCurrentPath()
  return fullPath.split('?')[0]
}

async function handleRoute() {
  const fullPath = getCurrentPath()
  const path = fullPath.split('?')[0] // Strip query params for route matching

  // Find matching route
  let handler = routes[path]

  // If no exact match, try to find a fallback
  if (!handler) {
    handler = routes['*'] || routes['/']
  }

  if (!handler) {
    console.error('No route handler for:', path)
    return
  }

  // Before each guard
  if (beforeEach) {
    const canProceed = await beforeEach(path, currentRoute)
    if (!canProceed) return
  }

  currentRoute = path

  // Execute handler
  const app = document.getElementById('app')
  if (app) {
    const content = await handler()
    // Only set innerHTML if handler returns non-empty content
    // (some handlers like login manage their own rendering)
    if (content && typeof content === 'string' && content.trim() !== '') {
      app.innerHTML = content
    }
  }
}

export function initRouter() {
  // Listen for hash changes
  window.addEventListener('hashchange', handleRoute)

  // Handle initial route
  handleRoute()
}
