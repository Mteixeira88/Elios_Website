/**
 * Desktop Navigation Component
 * Persistent top navigation for desktop, page header for mobile
 */
console.log('navigation.js loaded - change 10')

import { IconFamily, IconCalendar, IconWallet, IconStar, IconSettings, EliosLogo } from './ui.js'
import { S } from '../lib/strings.js'

/**
 * Get current route from hash
 */
function getCurrentRoute() {
  return window.location.hash.replace('#', '') || '/'
}

/**
 * Render the desktop navigation bar
 */
export function DesktopNav({ currentPage = '' }) {
  // Navigation items - partner requirement is handled by each page
  const navItems = [
    { href: '#/', label: S.nav.home, icon: 'home' },
    { href: '#/familia', label: S.nav.family, icon: 'family' },
    { href: '#/agenda', label: S.nav.agenda, icon: 'calendar' },
    { href: '#/financas', label: S.nav.finances, icon: 'wallet' },
    { href: '#/partilha', label: S.nav.sharing, icon: 'document' },
    { href: '#/minutas', label: S.nav.minutas, icon: 'minutas' },
  ]

  const getIcon = (icon) => {
    switch (icon) {
      case 'home':
        return `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>`
      case 'family':
        return IconFamily()
      case 'calendar':
        return IconCalendar()
      case 'wallet':
        return IconWallet()
      case 'document':
        return `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>`
      case 'minutas':
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14.5 2.5l5 5M6 12l8-8 5 5-8 8H6v-5z"/>
          <path d="M2 22h20"/>
        </svg>`
      default:
        return ''
    }
  }

  const currentPath = getCurrentRoute()

  return `
    <nav class="desktop-nav">
      <div class="desktop-nav-inner">
        <a href="#/" class="desktop-nav-logo">
          ${EliosLogo({ size: 48 })}
        </a>

        <div class="desktop-nav-items">
          ${navItems.map(item => {
            const isActive = item.href === `#${currentPath}` || (item.href === '#/' && currentPath === '/')
            return `
              <a href="${item.href}" class="desktop-nav-item ${isActive ? 'active' : ''}">
                ${getIcon(item.icon)}
                <span>${item.label}</span>
              </a>
            `
          }).join('')}
        </div>

        <div class="desktop-nav-actions">
          <a href="#/premium" class="desktop-nav-premium ${currentPath === '/premium' ? 'active' : ''}">
            ${IconStar()}
          </a>
          <a href="#/definicoes" class="desktop-nav-settings ${currentPath === '/definicoes' ? 'active' : ''}">
            ${IconSettings()}
          </a>
        </div>
      </div>
    </nav>
  `
}

/**
 * Render mobile page header
 */
export function MobileHeader({ title, showBack = true, rightAction = null }) {
  return `
    <header class="mobile-page-header safe-area-top">
      <div class="mobile-header-content">
        ${showBack ? `
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
        ` : '<div class="mobile-header-spacer"></div>'}
        <h1 class="mobile-header-title">${title}</h1>
        ${rightAction ? rightAction : '<div class="mobile-header-spacer"></div>'}
      </div>
    </header>
  `
}

/**
 * Update the mobile bottom tab bar (called on every route change)
 */
export function updateMobileTabBar() {
  const tabBar = document.getElementById('mobile-tab-bar')
  if (!tabBar) return

  const currentPath = getCurrentRoute()

  // Hide on login and PIN unlock screens
  const isLoginOrPin = currentPath === '/login' || document.querySelector('.pin-container')
  if (isLoginOrPin) {
    tabBar.style.display = 'none'
    document.body.classList.remove('has-tab-bar')
    return
  }

  document.body.classList.add('has-tab-bar')
  tabBar.style.display = ''

  const tabs = [
    { path: '/', label: S.nav.home, icon: 'home' },
    { path: '/agenda', label: S.nav.agenda, icon: 'calendar' },
    { path: '/financas', label: S.nav.finances, icon: 'wallet' },
    { path: '/partilha', label: S.nav.sharing, icon: 'document' },
    { path: '/minutas', label: S.nav.minutas, icon: 'minutas' },
  ]

  tabBar.innerHTML = tabs.map(tab => {
    const isActive = (tab.path === '/' && (currentPath === '/' || currentPath === ''))
      || (tab.path !== '/' && currentPath === tab.path)
    return `
      <a href="#${tab.path}" class="tab-bar-item ${isActive ? 'active' : ''}">
        <span class="tab-bar-icon">${getTabIcon(tab.icon)}</span>
        <span class="tab-bar-label">${tab.label}</span>
      </a>
    `
  }).join('')
}

function getTabIcon(icon) {
  switch (icon) {
    case 'home':
      return `<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
      </svg>`
    case 'calendar':
      return `<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
      </svg>`
    case 'wallet':
      return `<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
      </svg>`
    case 'document':
      return `<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
      </svg>`
    case 'family':
      return `<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
      </svg>`
    case 'minutas':
      return `<svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14.5 2.5l5 5M6 12l8-8 5 5-8 8H6v-5z"/><path d="M2 22h20"/>
      </svg>`
    default:
      return ''
  }
}

/**
 * Render full page layout with navigation
 */
export function PageLayout({ title, content, showFab = false, fabAction = '', fabIcon = '' }) {
  return `
    <div class="app-layout">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: title.toLowerCase() })}
      </div>

      <!-- Mobile Header -->
      <div class="mobile-only">
        ${MobileHeader({ title })}
      </div>

      <!-- Main Content -->
      <main class="app-main">
        <div class="content-container">
          ${content}
        </div>
      </main>

      ${showFab ? `
        <!-- FAB for Mobile -->
        <button onclick="${fabAction}" class="fab">
          ${fabIcon}
        </button>

        <!-- Desktop Action Bar -->
        <div class="desktop-action-bar">
          <button onclick="${fabAction}" class="btn btn-primary">
            ${fabIcon}
            <span>${S.common.add}</span>
          </button>
        </div>
      ` : ''}
    </div>
  `
}
