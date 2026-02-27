# Elios Website

Marketing website and Web App for the Elios co-parenting application.

## Overview

This repository contains:
1. **Marketing Website** - Static pages showcasing app features
2. **Web App (SPA)** - Full-featured web application at `/app/`

Built with pure HTML, Tailwind CSS, and vanilla JavaScript - zero npm dependencies.

## Marketing Pages

| Page | Description |
|------|-------------|
| `index.html` | Main landing page with features and CTAs |
| `verificacao.html` | Document verification tool |
| `seguranca.html` | Security & privacy features |
| `privacidade.html` | Privacy Policy |
| `termos.html` | Terms of Use |
| `legal.html` | Digital Parenting Agreement |

## Web App (`/app/`)

Full-featured SPA with:
- **Authentication** - OTP login, PIN-based encryption key derivation
- **Family Management** - Profile, partner linking, children
- **Agenda** - Calendar with custody events
- **Finances** - Expense tracking, settlements, receipts
- **Partilha** - Encrypted document sharing with read receipts
- **E2E Encryption** - All sensitive data encrypted client-side

### Key Features

- **Session Validation** - Validates session with server on startup
- **24-hour PIN Session** - PIN only required once every 24 hours
- **Encryption Info** - Shows encryption status on sensitive pages
- **Graceful Error Handling** - Handles server errors without crashing

### Login Flow

The login flow includes a **family choice step before PIN creation**:

1. **User A (first user creating family):**
   - Email → OTP → Family Choice ("Criar nova familia") → PIN Create → Dashboard

2. **User B (joining existing family):**
   - Email → OTP → Family Choice ("Juntar-me a familia") → Enter Partner Code → PIN Enter → Dashboard

This ensures User B doesn't waste time creating a PIN they won't use - they enter the partner's existing family PIN instead.

> **TODO (Mobile):** iOS and Android apps need to be updated to follow this same flow - family choice before PIN creation.

### Encrypted Fields

All sensitive data is encrypted client-side with the family PIN-derived key:

| Data Type | Encrypted Fields |
|-----------|------------------|
| **User Profile** | nome_completo, cartao_cidadao, morada, nif |
| **Children** | nome, cc, nif, sns, niss, notas_saude |
| **Family Doctor** | nome_medico, centro_saude, telefone, notas |
| **Expenses** | descricao |
| **Partilha** | titulo, conteudo |

### Architecture

```
app/js/
├── app.js              # Routes, session management
├── lib/
│   ├── api.js          # API client with encryption
│   ├── store.js        # Reactive state management
│   ├── router.js       # Hash-based SPA router
│   └── crypto.js       # Web Crypto API utilities
├── components/
│   ├── ui.js           # Reusable UI components
│   └── modal.js        # Modal dialog system
└── pages/              # Page components
```

## Technologies

- **HTML5** - Semantic markup
- **Tailwind CSS** - Utility-first styling (CDN)
- **Vanilla JavaScript** - ES Modules, zero dependencies
- **Web Crypto API** - Client-side encryption
- **Google Fonts** - Plus Jakarta Sans typography

No build system required - pure static files.

## Features

### Design
- Responsive mobile-first layout
- Dark mode support (`prefers-color-scheme`)
- Glassmorphism effects
- Gradient text and backgrounds
- Scroll reveal animations

### Content Sections
- Hero with app download CTAs
- Feature highlights (Auditable Sharing, Expense Tracking, Integrated Sharing)
- Security section (AES-256-GCM encryption, EU servers, GDPR)
- Premium tier benefits
- Founder's story

## Color Palette

```css
--elios-blue: #3B82F6;
--elios-orange: #F97316;
--elios-dark: #0F172A;
--elios-green: #22C55E;
```

## Development

No build step required. Open HTML files directly in browser or serve with any static server:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve .

# PHP
php -S localhost:8000
```

## Deployment

Deploy to any static hosting:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront
- Any web server (Apache, Nginx)

Simply upload the HTML files - no build process needed.

## Localization

Content is in Portuguese (Portugal) with `lang="pt-pt"`.

## License

Proprietary - All rights reserved.
