# Multi-Lingual Support Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     User Interaction Layer                       │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Patient    │  │    Doctor    │  │ Facilitator  │          │
│  │   Portal     │  │    Portal    │  │    Portal    │          │
│  │  (Port 3001) │  │  (Port 3002) │  │  (Port 3003) │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                   │
└─────────┼──────────────────┼──────────────────┼──────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Component Layer                                │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              LanguageSelector Component                     │ │
│  │  • Dropdown with 10 languages                              │ │
│  │  • Native script display                                   │ │
│  │  • Click-outside-to-close                                  │ │
│  │  • Visual current language indicator                       │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                useLanguage Hook                             │ │
│  │  • Current language info                                   │ │
│  │  • Change language function                                │ │
│  │  • Available languages list                                │ │
│  │  • Loading state management                                │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
└─────────┬──────────────────┬──────────────────┬──────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    next-intl Layer                                │
│                                                                   │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐    │
│  │  useLocale()   │  │useTranslations │  │  Middleware    │    │
│  │  • Get current │  │  • Get trans-  │  │  • Detect      │    │
│  │    locale      │  │    lations     │  │    locale      │    │
│  └────────────────┘  └────────────────┘  │  • Route       │    │
│                                           │    handling    │    │
│  ┌────────────────────────────────────┐  └────────────────┘    │
│  │   NextIntlClientProvider           │                         │
│  │   • Provides messages to tree      │                         │
│  └────────────────────────────────────┘                         │
│                                                                   │
└─────────┬──────────────────┬──────────────────┬──────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Configuration Layer                            │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    i18n.ts                                  │ │
│  │  • Message loading configuration                           │ │
│  │  • Locale validation                                       │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                  middleware.ts                              │ │
│  │  • Locale detection from browser                           │ │
│  │  • URL rewriting (/hi/dashboard)                           │ │
│  │  • Locale prefix strategy                                  │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
└─────────┬──────────────────┬──────────────────┬──────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Translation Files                              │
│                                                                   │
│  public/locales/                                                 │
│  ├── en/common.json  (English)                                  │
│  ├── hi/common.json  (हिन्दी)                                   │
│  ├── ta/common.json  (தமிழ்)                                    │
│  ├── te/common.json  (తెలుగు)                                   │
│  ├── bn/common.json  (বাংলা)                                    │
│  ├── mr/common.json  (मराठी)                                    │
│  ├── gu/common.json  (ગુજરાતી)                                  │
│  ├── kn/common.json  (ಕನ್ನಡ)                                    │
│  ├── ml/common.json  (മലയാളം)                                   │
│  └── pa/common.json  (ਪੰਜਾਬੀ)                                   │
│                                                                   │
└─────────┬──────────────────┬──────────────────┬──────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Shared Package                                 │
│                                                                   │
│  @aarogya/shared/i18n                                            │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                    types.ts                                 │ │
│  │  • SupportedLanguage type                                  │ │
│  │  • LanguageInfo interface                                  │ │
│  │  • LANGUAGE_CONFIG constant                                │ │
│  │  • LANGUAGE_CODES array                                    │ │
│  │  • DEFAULT_LANGUAGE constant                               │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
└─────────┬──────────────────┬──────────────────┬──────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Storage Layer                                  │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              localStorage                                   │ │
│  │  Key: 'preferredLanguage'                                  │ │
│  │  Value: SupportedLanguage code (e.g., 'hi')               │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │              User Profile API (TODO)                        │ │
│  │  Endpoint: PATCH /api/users/profile                        │ │
│  │  Body: { languagePreference: 'hi' }                       │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Language Selection Flow

```
User clicks LanguageSelector
         │
         ▼
LanguageSelector.handleLanguageChange('hi')
         │
         ├─► Save to localStorage
         │
         ├─► Call router.replace(pathname, { locale: 'hi' })
         │
         └─► TODO: Call API to update user profile
         │
         ▼
Middleware intercepts request
         │
         ├─► Detects locale from URL
         │
         └─► Rewrites URL if needed
         │
         ▼
Layout loads with new locale
         │
         ├─► getMessages() loads hi/common.json
         │
         └─► NextIntlClientProvider provides messages
         │
         ▼
All components re-render with Hindi translations
```

### 2. Initial Page Load Flow

```
User visits site
         │
         ▼
Middleware checks for locale
         │
         ├─► Check URL path (/hi/dashboard)
         │
         ├─► Check localStorage ('preferredLanguage')
         │
         ├─► Check Accept-Language header
         │
         └─► Default to 'en'
         │
         ▼
Redirect to appropriate locale URL
         │
         ▼
Load translation file for locale
         │
         ▼
Render page with translations
```

### 3. Translation Lookup Flow

```
Component calls t('welcome')
         │
         ▼
useTranslations('common') hook
         │
         ▼
Look up 'welcome' in current locale messages
         │
         ├─► Found: Return translated text
         │
         └─► Not found: Return key or fallback
```

## Component Hierarchy

```
RootLayout (app/[locale]/layout.tsx)
│
├─► NextIntlClientProvider
│   │
│   ├─► Header
│   │   │
│   │   ├─► Logo
│   │   ├─► LanguageSelector ◄── Language switching UI
│   │   ├─► Notifications
│   │   └─► UserMenu
│   │
│   ├─► Sidebar
│   │   │
│   │   └─► Navigation items (translated)
│   │
│   ├─► Main Content
│   │   │
│   │   └─► Page components (use translations)
│   │
│   └─► Footer
│       │
│       └─► Footer links (translated)
```

## State Management

```
┌─────────────────────────────────────────┐
│         Language State                   │
│                                          │
│  Current Locale (from next-intl)        │
│  ├─► Stored in URL path                 │
│  ├─► Managed by Next.js router          │
│  └─► Synced with localStorage            │
│                                          │
│  Language Preference (localStorage)      │
│  ├─► Key: 'preferredLanguage'           │
│  ├─► Persists across sessions           │
│  └─► Used on initial load               │
│                                          │
│  User Profile (API - TODO)              │
│  ├─► Stored in database                 │
│  ├─► Synced across devices              │
│  └─► Loaded on authentication           │
│                                          │
└─────────────────────────────────────────┘
```

## Translation Key Structure

```
common.json
│
├─► app
│   ├─► name: "Aarogya Connect"
│   └─► tagline: "..."
│
├─► navigation
│   ├─► dashboard: "Dashboard"
│   ├─► appointments: "Appointments"
│   └─► ...
│
├─► common
│   ├─► welcome: "Welcome"
│   ├─► loading: "Loading..."
│   └─► ...
│
├─► dashboard
│   ├─► title: "Patient Dashboard"
│   └─► ...
│
└─► [other sections]
```

## Performance Considerations

### Code Splitting

```
Translation files are automatically code-split:
- Only current locale's JSON is loaded
- Other locales loaded on-demand
- Reduces initial bundle size
```

### Caching Strategy

```
Browser Cache
├─► Translation JSON files (static assets)
├─► Cached with long TTL
└─► Invalidated on deployment

Memory Cache
├─► Parsed translation objects
├─► Cached during session
└─► Cleared on locale change

localStorage
├─► User preference only
└─► Minimal storage impact
```

## Security Considerations

```
Input Validation
├─► Locale parameter validated against SUPPORTED_LANGUAGES
├─► Invalid locales return 404
└─► Prevents injection attacks

XSS Protection
├─► Translation values are escaped by React
├─► No dangerouslySetInnerHTML used
└─► Safe interpolation with next-intl

CSRF Protection
├─► Language change doesn't require authentication
├─► No sensitive operations
└─► Safe for public access
```

## Accessibility Features

```
ARIA Labels
├─► Language selector has aria-label
├─► Dropdown has aria-expanded
└─► Menu items have role="menuitem"

Keyboard Navigation
├─► Tab to language selector
├─► Enter/Space to open dropdown
├─► Arrow keys to navigate options
└─► Enter to select language

Screen Reader Support
├─► Announces current language
├─► Announces language changes
└─► Provides context for all actions
```

## Browser Compatibility

```
Supported Browsers:
├─► Chrome 90+
├─► Firefox 88+
├─► Safari 14+
├─► Edge 90+
└─► Mobile browsers (iOS Safari, Chrome Mobile)

Features Used:
├─► ES2020 features (supported by all modern browsers)
├─► CSS Grid & Flexbox
├─► localStorage API
└─► Intl API (for future date/number formatting)
```

## Monitoring & Analytics

```
Metrics to Track (Future):
├─► Language distribution (which languages are used most)
├─► Language switch frequency
├─► Translation loading performance
├─► Missing translation errors
└─► User language preference persistence rate
```

This architecture provides a scalable, performant, and maintainable solution for multi-lingual support across the Aarogya Connect platform.
