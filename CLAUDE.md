# Elios Website

Contains both the marketing website and the Elios Web App (SPA).

## JS File Versioning (MANDATORY - DO NOT SKIP)

⚠️ **CRITICAL: Every JS file MUST have a console.log version number at the top.**

This is NOT optional. When editing ANY JS file, you MUST:
1. Find the `console.log('filename.js loaded - change X')` at the top of the file
2. Increment the number by 1
3. Update the version tracker table below

If the file doesn't have a version log, ADD ONE with version 1.

Example: `console.log('api.js loaded - change 5')`

**Version Tracker:**
| File | Current Version |
|------|-----------------|
| app.js | 5 |
| lib/api.js | 28 |
| lib/strings.js | 13 |
| lib/store.js | 3 |
| lib/router.js | 1 |
| lib/crypto.js | 1 |
| components/ui.js | 5 |
| components/modal.js | 2 |
| components/navigation.js | 10 |
| components/calendar.js | 5 |
| pages/login.js | 3 |
| pages/pin-unlock.js | 2 |
| pages/dashboard.js | 63 |
| pages/family.js | 21 |
| pages/agenda.js | 31 |
| pages/financas.js | 18 |
| pages/partilha.js | 21 |
| pages/premium.js | 18 |
| pages/definicoes.js | 5 |
| pages/minutas.js | 33 |
| pages/acordo.js | 6 |

---

## Quick Reference

- **Type**: Static HTML + SPA Web App
- **Styling**: Tailwind CSS (CDN)
- **JavaScript**: Vanilla JS with ES Modules (zero npm dependencies)
- **Language**: Portuguese (Portugal)

## Project Structure

```
Elios_Website/
├── index.html              # Marketing landing page
├── verificacao.html        # Document verification
├── seguranca.html          # Security info
├── privacidade.html        # Privacy policy
├── termos.html             # Terms of use
├── legal.html              # Parenting agreement
├── blog.html               # Blog listing
├── blogPost.html           # Blog post renderer
├── acordo-parental-digital-automatico.html  # Acordo wizard tool
├── minutas-gratuitas.html  # Free minutas tool
├── minuta.php              # Individual minuta template
├── js/
│   └── site-components.js  # Shared nav & footer for all marketing pages
└── app/                    # Web App (SPA)
    ├── index.html          # App entry point
    ├── css/
    │   └── styles.css      # Custom styles + Tailwind overrides
    └── js/
        ├── app.js          # Main app, routes, session timeout
        ├── lib/
        │   ├── api.js      # API client (all backend calls)
        │   ├── store.js    # Reactive state management
        │   ├── router.js   # Hash-based SPA router
        │   └── crypto.js   # Encryption utilities (Web Crypto API)
        ├── components/
        │   ├── ui.js       # Reusable UI components
        │   └── modal.js    # Modal dialog system
        └── pages/
            ├── login.js    # Auth flow (OTP + PIN setup)
            ├── pin-unlock.js # PIN unlock screen
            ├── dashboard.js  # Home/dashboard
            ├── family.js     # Family management
            ├── agenda.js     # Calendar/events
            ├── financas.js   # Finances
            ├── partilha.js   # Document sharing
            ├── premium.js    # Subscription page
            └── definicoes.js # Settings
```

---

## Web App Architecture

### State Management (`lib/store.js`)

Simple reactive store with localStorage persistence:

```javascript
import { getFamily, setFamily, getFamilyKey } from './lib/store.js'

// State is reactive - subscribe to changes
subscribe((state) => {
  console.log('State changed:', state)
})
```

**Key state slices:**
- `isAuthenticated`, `user`, `token` - Auth state (persisted)
- `familyKey` - Encryption key (in-memory + 24h session)
- `family` - Family members, children, partner info
- `agenda` - Calendar events
- `financas` - Expenses, balance
- `partilha` - Shared documents

### PIN Session (24-hour)

PIN is only required once every 24 hours:

```javascript
// Constants in store.js
const SESSION_KEY = 'elios_session_key'
const PIN_VALIDITY_HOURS = 24

// On PIN verify, key is stored with timestamp
setFamilyKey(key) // Stores in localStorage with timestamp

// On page load, session is auto-restored if < 24h
tryRestoreSessionKey() // Returns true if restored
```

**Session behavior:**
- Page refresh within 24h: No PIN needed
- Browser close + reopen within 24h: No PIN needed
- After 24h: PIN required
- Explicit logout: PIN required

### Routing (`lib/router.js`)

Hash-based routing with guards:

```javascript
// Define routes
addRoute('/familia', renderFamily)
addRoute('/agenda', renderAgenda)

// Route guard checks auth + PIN
setBeforeEach((to, from) => {
  if (needsPINUnlock()) {
    renderPINUnlock()
    return false
  }
  return true
})
```

### API Client (`lib/api.js`)

All API calls go through the `api()` function:

```javascript
// GET-style (action in URL, data in POST body)
const result = await api('get_dados_home', {}, true) // true = use auth

// With file upload
const result = await api('upload_despesa', {
  descricao: '...',
  ficheiro: fileObject
}, true)
```

**Key endpoints:**
- Family: `get_dados_pessoais`, `update_user`, `add_crianca`, `update_crianca`
- Médico: `get_medico_familia`, `save_medico_familia`
- Agenda: `get_guarda`, `add_evento`, `delete_evento`
- Finances: `get_despesas`, `upload_despesa`, `get_balanco`
- Partilha: `get_partilha`, `add_partilha`, `confirmar_leitura`

---

## UI Components (`components/ui.js`)

Template literal based components:

```javascript
import { Button, Input, Card, Modal } from './components/ui.js'

// Usage
const html = `
  ${Button({ text: 'Save', variant: 'primary', onclick: 'save()' })}
  ${Input({ name: 'email', label: 'Email', type: 'email', required: true })}
  ${Card({ content: '<p>Card content</p>' })}
`
```

**Available components:**
- `Button`, `Input`, `Card`, `Alert`, `Badge`
- `Select`, `Textarea`, `DateInput`, `CurrencyInput`
- `TabNav`, `ListItem`, `EmptyState`, `Skeleton`
- `Modal`, `showModal()`, `hideModal()`, `showConfirm()`
- Icons: `IconFamily`, `IconChild`, `IconEdit`, `IconTrash`, etc.

---

## Family Page (`pages/family.js`)

### Child Data Fields

Matches iOS `EditChildView.swift`:

| Section | Fields |
|---------|--------|
| **Dados Obrigatórios** | nome, data_nascimento, cc |
| **Identificação Adicional** | nif, sns, niss |
| **Médico de Família** | nome_medico, centro_saude, telefone, notas |
| **Saúde & Biometria** (Premium) | tipo_sangue, peso, altura |
| **Notas de Saúde** | notas_saude |

### Child Detail View

iOS-style detail view in modal:
- Profile header with avatar
- Identification card
- Health card (if data exists)
- Doctor card (if data exists)

---

## CSS Patterns (`css/styles.css`)

### Mobile vs Desktop

```css
/* Mobile only */
.mobile-only { display: block; }
@media (min-width: 768px) { .mobile-only { display: none; } }

/* Desktop only */
.desktop-only { display: none; }
@media (min-width: 768px) { .desktop-only { display: block; } }
```

### Mobile Modal (slide-up)

```css
@media (max-width: 640px) {
  .modal-overlay { align-items: flex-end; }
  .modal-content {
    border-radius: 1.5rem 1.5rem 0 0;
    animation: slideUp 0.3s ease-out;
  }
}
```

### Form Sections

```css
.form-section {
  padding: 1.25rem;
  background: #F8FAFC;
  border-radius: 1rem;
}
.form-section-title { /* uppercase label */ }
.premium-badge { /* orange PREMIUM tag */ }
```

---

## Standard Page Layout (Reference: `agenda.js`)

All feature pages (Agenda, Financas, Partilha) should follow this layout pattern:

### Page Structure

```javascript
export function renderPage() {
  // 1. Attach global handlers
  window.__someAction = someAction

  // 2. Trigger data loading
  loadData()

  // 3. Return layout HTML
  return `
    <div class="app-layout bg-mesh">
      <!-- Desktop Navigation -->
      <div class="desktop-only">
        ${DesktopNav({ currentPage: 'pagename' })}
      </div>

      <!-- Mobile Header - NO right action button -->
      <header class="mobile-page-header safe-area-top">
        <div class="mobile-header-content">
          <button onclick="window.location.hash='/'" class="mobile-header-back">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h1 class="mobile-header-title">Page Title</h1>
          <div class="mobile-header-spacer"></div>
        </div>
      </header>

      <!-- Content -->
      <main class="app-main">
        <div id="page-content" class="content-container">
          ${Skeleton({ type: 'card' })}
        </div>
      </main>

      <!-- Desktop Action Bar -->
      <div class="desktop-action-bar">
        ${Button({ text: 'Adicionar', variant: 'primary', icon: IconPlus(), onclick: 'window.__action()' })}
      </div>

      <!-- Mobile Bottom Action - Full width button, NOT FAB -->
      <div class="mobile-bottom-action safe-area-bottom">
        <button onclick="window.__action()" class="btn btn-primary w-full flex items-center justify-center gap-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>Adicionar Item</span>
        </button>
      </div>
    </div>
  `
}
```

### Key Patterns

| Pattern | Description |
|---------|-------------|
| **Mobile Header** | Back button + title + spacer (NO right action button) |
| **Mobile Action** | Full-width button at bottom, NOT floating FAB |
| **Desktop Action** | Centered button below content |
| **Partner Gating** | Check partner before loading, show gating message if none |
| **Loading State** | Use `Skeleton` components while loading |
| **Encryption Info** | Add `EncryptionInfoCard({ variant: 'compact' })` at bottom |

### Partner Gating Pattern

```javascript
async function loadData() {
  const hasPartner = await checkPartnerConnected()
  if (!hasPartner) {
    renderNoPartnerMessage()
    return
  }
  // Continue loading data...
}

function renderNoPartnerMessage() {
  const container = document.getElementById('page-content')
  // Hide action buttons
  const mobileAction = document.querySelector('.mobile-bottom-action')
  const desktopBar = document.querySelector('.desktop-action-bar')
  if (mobileAction) mobileAction.style.display = 'none'
  if (desktopBar) desktopBar.style.display = 'none'

  container.innerHTML = `
    <div class="text-center py-16">
      <div class="w-20 h-20 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <!-- Partner icon -->
      </div>
      <h2 class="text-2xl font-bold text-slate-900 mb-3">Conecte o seu Parceiro</h2>
      <p class="text-slate-500 mb-8 max-w-sm mx-auto">
        Para usar esta funcionalidade, primeiro precisa de conectar o seu parceiro.
      </p>
      <button onclick="window.location.hash='/familia'" class="btn btn-primary">
        Ir para Familia
      </button>
    </div>
  `
}
```

---

## Feature Gating

Some features require a connected partner:

```javascript
function checkPartnerConnected() {
  const family = getFamily()
  return family?.parceiro !== null
}

// In page render
if (!checkPartnerConnected()) {
  return renderNoPartnerMessage()
}
```

**Gated features:** Expenses, Events, Partilha
**Always available:** Family management, Children

---

## Marketing Website Pages

| Page | URL Path | Purpose |
|------|----------|---------|
| `index.html` | `/` | Landing page |
| `verificacao.html` | `/verificacao` | Document verification |
| `seguranca.html` | `/seguranca` | Security features |
| `privacidade.html` | `/privacidade` | Privacy policy |
| `termos.html` | `/termos` | Terms of service |
| `legal.html` | `/legal` | Digital parenting agreement |
| `blog.html` | `/blog` | Blog listing page |
| `blogPost.html` | `/blog/*` | Individual blog post (dynamic) |
| `acordo-parental-digital-automatico.html` | `/acordo-parental-digital-automatico` | Acordo parental wizard (free tool) |
| `minutas-gratuitas.html` | `/minutas-gratuitas` | 14 free legal document templates |
| `minuta.php` | `/minuta/*` | Individual minuta template page |

---

## Shared Nav & Footer (`js/site-components.js`)

All marketing pages use a shared navigation and footer component. Instead of duplicating HTML, each page uses placeholder divs:

```html
<div id="site-nav"></div>
<!-- ... page content ... -->
<div id="site-footer"></div>
<script src="/js/site-components.js"></script>
```

The script replaces `#site-nav` and `#site-footer` with full HTML via `outerHTML`.

**When adding a new marketing page:**
1. Add `<div id="site-nav"></div>` at the top of `<body>`
2. Add `<div id="site-footer"></div>` before closing `</body>`
3. Add `<script src="/js/site-components.js"></script>` after the footer div
4. Do NOT write inline `<nav>` or `<footer>` — the component handles it

**Nav includes:** Full SVG logo, Funcionalidades, Seguranca, Premium (Pro badge), Blog, Ferramentas dropdown (Acordo Parental, Minutas Gratuitas), Verificar, Aceder a App button, mobile hamburger menu.

**Footer includes:** CTA section, 4-column layout (Elios, Produto, Recursos, Legal), copyright bar.

---

## PDF Generation (html2pdf.js)

Marketing tool pages (minutas-gratuitas, acordo-parental-digital, minuta.php) generate client-side PDFs using `html2pdf.js 0.10.2`.

**CRITICAL: html2canvas visibility requirement:**
- html2canvas (used internally by html2pdf) can ONLY render elements that are **fully visible and on-screen**
- `position: absolute; left: -9999px` → **BLANK PDF** (off-screen)
- `opacity: 0` → **BLANK PDF** (html2canvas respects CSS opacity)
- `z-index: -1` → **BLANK PDF** (behind other content)
- `z-index: 99999; background: white` → **WORKS** (fully visible overlay)

**Correct pattern:**
```javascript
const tempDiv = document.createElement('div')
tempDiv.style.cssText = 'position: fixed; left: 0; top: 0; width: 210mm; height: 100vh; overflow: auto; z-index: 99999; background: white;'
tempDiv.innerHTML = `<div style="...">${contentHtml}</div>`
document.body.appendChild(tempDiv)

await html2pdf().set({
    margin: [20, 15, 20, 15],
    filename: fileName,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, letterRendering: true, scrollX: 0, scrollY: 0, windowWidth: 794 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
}).from(tempDiv.firstElementChild).save()

document.body.removeChild(tempDiv)
```

The user sees a brief white flash while the PDF generates — this is expected.

---

## Lead Notifications (Email to Admin)

Marketing tool pages send a fire-and-forget email notification to `mteixeira88013@gmail.com` when users interact with key conversion points.

**Frontend pattern (fire-and-forget, no await):**
```javascript
try {
    fetch('https://elios.pt/api/elios_api.php?action=notify_lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'minuta_download', details: 'Template name' })
    }).catch(function() {})
} catch(e) {}
```

**Notification triggers:**
| Page | Trigger | `type` value |
|------|---------|-------------|
| `minutas-gratuitas.html` | User downloads a minuta PDF | `minuta_download` |
| `minuta.php` | User downloads a minuta PDF | `minuta_download` |
| `acordo-parental-digital-automatico.html` | User opens checkout/email modal | `acordo_checkout` |

**Backend:** `handleNotifyLead()` in `auth_handler.php` — public endpoint, rate-limited (20/IP/hour), sends styled HTML email via `sendEmail()`.

**New user notifications:** Also sent from `handleRequestOtp()` in `auth_handler.php` when a new account is created (not on login).

---

## Development

```bash
# Serve locally
python -m http.server 8000
# or
php -S localhost:8000

# Access app at
http://localhost:8000/app/
```

## Color Palette

```css
bg-blue-500      /* #3B82F6 - Elios Blue */
bg-orange-500    /* #F97316 - Elios Orange */
bg-green-500     /* #22C55E - Elios Green */
bg-slate-900     /* #0F172A - Elios Dark */
```

---

## Session Validation

On app startup, the session is validated with the server:

```javascript
// In app.js - DOMContentLoaded
if (isAuthenticated()) {
  const isValid = await validateSession()
  if (!isValid) {
    logout()
  }
}
```

**`validateSession()` behavior:**
- Returns `true` if API call succeeds (valid session)
- Returns `false` only for definite auth errors (401/403, "sessão expirada", etc.)
- Returns `true` for server errors (500) or network issues - don't log out for temporary issues

---

## API Error Handling

The `api()` function handles errors gracefully:

- **401/403 HTTP status**: Logs out and redirects to login
- **500+ HTTP status**: Returns friendly error, doesn't log out
- **Invalid JSON**: Returns friendly error, doesn't crash
- **Auth errors in response body**: Detected via `isAuthError()` helper

---

## Encryption Info Banners

Use `EncryptionInfoCard` component to show encryption status:

```javascript
import { EncryptionInfoCard } from '../components/ui.js'

// Compact version (single line)
${EncryptionInfoCard({ variant: 'compact' })}

// Full version (with description)
${EncryptionInfoCard()}
```

Added to: Family, Financas, Partilha, Agenda pages.

---

## PIN Sharing Notes

When displaying the family code, show a subtle tip about sharing the PIN:

- **Dashboard** (blue gradient card): Use `text-white/70` for readability
- **Family page**: Use `text-slate-500` with `opacity-70`, centered

Keep it subtle - info style, not warning style.

---

## Blog Audio (TTS — Edge TTS)

Each blog post has an auto-generated MP3 narration using Microsoft Edge TTS neural voices (PT-PT).

**Voices:**
- `pt-PT-RaquelNeural` (feminina) — comunicação, bem-estar, relacional
- `pt-PT-DuarteNeural` (masculino) — legal, financeiro, formal

**Files:** `/assets/blog/audio/{slug}.mp3`

**Generation script:** `scripts/generate-blog-audio.py`
```bash
python3 scripts/generate-blog-audio.py           # All posts
python3 scripts/generate-blog-audio.py slug-name  # One post
```

**Requires:** `pip3 install edge-tts`

### When creating a new blog post (MANDATORY)

After adding a new post to `posts.json` and creating the content JSON:

1. Choose the voice based on topic — add to `VOICE_MAP` in `scripts/generate-blog-audio.py`
2. Run: `python3 scripts/generate-blog-audio.py new-post-slug`
3. Verify the MP3 exists in `assets/blog/audio/`
4. The player UI auto-detects the file (HEAD request) — no HTML changes needed

**Analytics:** `blog_audio_play` event fired on first play (both blog listing and post page).
