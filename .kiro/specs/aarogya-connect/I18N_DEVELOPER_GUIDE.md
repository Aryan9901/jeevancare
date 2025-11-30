# Internationalization (i18n) Developer Guide

## Quick Start

### Adding Translations

1. **Add new translation keys** to all language files:

   ```json
   // apps/{portal}/public/locales/en/common.json
   {
     "myNewKey": "My New Text"
   }
   ```

2. **Use in components:**

   ```typescript
   import { useTranslations } from 'next-intl';

   function MyComponent() {
     const t = useTranslations('common');
     return <div>{t('myNewKey')}</div>;
   }
   ```

### Using the Language Selector

Simply import and add to your component:

```typescript
import { LanguageSelector } from '@/components/LanguageSelector';

<LanguageSelector />
```

### Programmatic Language Change

```typescript
import { useLanguage } from '@/hooks/useLanguage';

function MyComponent() {
  const { changeLanguage, currentLanguage } = useLanguage();

  const switchToHindi = () => changeLanguage('hi');

  return (
    <div>
      <p>Current: {currentLanguage}</p>
      <button onClick={switchToHindi}>Switch to Hindi</button>
    </div>
  );
}
```

## Translation File Structure

### Namespace Organization

Currently using a single `common.json` namespace. For larger apps, consider splitting:

```
locales/
├── en/
│   ├── common.json      # Shared UI elements
│   ├── auth.json        # Authentication
│   ├── dashboard.json   # Dashboard specific
│   └── medical.json     # Medical terminology
```

### Using Multiple Namespaces

```typescript
// In i18n.ts
export default getRequestConfig(async ({ locale }) => ({
  messages: {
    common: (await import(`../public/locales/${locale}/common.json`)).default,
    auth: (await import(`../public/locales/${locale}/auth.json`)).default,
  },
}));

// In component
const t = useTranslations('auth');
const common = useTranslations('common');
```

## Best Practices

### 1. Key Naming Convention

Use dot notation for nested structures:

```json
{
  "user": {
    "profile": {
      "title": "User Profile",
      "edit": "Edit Profile"
    }
  }
}
```

Usage: `t('user.profile.title')`

### 2. Pluralization

```json
{
  "items": {
    "zero": "No items",
    "one": "One item",
    "other": "{count} items"
  }
}
```

Usage: `t('items', { count: 5 })`

### 3. Interpolation

```json
{
  "greeting": "Hello, {name}!"
}
```

Usage: `t('greeting', { name: 'John' })`

### 4. Rich Text

```typescript
t.rich('welcome', {
  strong: (chunks) => <strong>{chunks}</strong>
})
```

## Adding a New Language

1. **Add language code to shared package:**

   ```typescript
   // packages/shared/src/i18n/types.ts
   export type SupportedLanguage =
     | 'en'
     | 'hi'
     | 'ta'
     | 'te'
     | 'bn'
     | 'mr'
     | 'gu'
     | 'kn'
     | 'ml'
     | 'pa'
     | 'ur'; // New language

   export const LANGUAGE_CONFIG: Record<SupportedLanguage, LanguageInfo> = {
     // ... existing languages
     ur: {
       code: 'ur',
       name: 'Urdu',
       nativeName: 'اردو',
       direction: 'rtl', // Right-to-left
     },
   };
   ```

2. **Create translation file:**

   ```bash
   mkdir apps/patient-portal/public/locales/ur
   cp apps/patient-portal/public/locales/en/common.json apps/patient-portal/public/locales/ur/
   # Translate the content
   ```

3. **Update middleware matcher:**

   ```typescript
   // src/middleware.ts
   export const config = {
     matcher: ['/', '/(en|hi|ta|te|bn|mr|gu|kn|ml|pa|ur)/:path*'],
   };
   ```

4. **Rebuild shared package:**
   ```bash
   pnpm --filter @aarogya/shared build
   ```

## RTL (Right-to-Left) Support

For RTL languages like Urdu or Arabic:

1. **Update layout based on direction:**

   ```typescript
   import { LANGUAGE_CONFIG } from '@aarogya/shared';

   const locale = useLocale();
   const direction = LANGUAGE_CONFIG[locale].direction;

   return (
     <html lang={locale} dir={direction}>
       {/* ... */}
     </html>
   );
   ```

2. **Use logical CSS properties:**

   ```css
   /* Instead of margin-left */
   margin-inline-start: 1rem;

   /* Instead of padding-right */
   padding-inline-end: 1rem;
   ```

## Testing Translations

### Unit Tests

```typescript
import { NextIntlClientProvider } from 'next-intl';

const messages = {
  common: {
    welcome: 'Welcome'
  }
};

test('renders translated text', () => {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <MyComponent />
    </NextIntlClientProvider>
  );

  expect(screen.getByText('Welcome')).toBeInTheDocument();
});
```

### E2E Tests

```typescript
test('language switching works', async () => {
  await page.goto('/');
  await page.click('[aria-label="Select Language"]');
  await page.click('text=हिन्दी');

  // Verify URL changed
  expect(page.url()).toContain('/hi');

  // Verify content changed
  await expect(page.locator('h1')).toContainText('स्वागत');
});
```

## Performance Optimization

### 1. Code Splitting by Locale

Translation files are automatically code-split by Next.js. Only the current locale's translations are loaded.

### 2. Caching

```typescript
// Enable caching in production
export default getRequestConfig(async ({ locale }) => {
  const messages = await import(`../public/locales/${locale}/common.json`);

  return {
    messages: messages.default,
    timeZone: 'Asia/Kolkata',
    now: new Date(),
  };
});
```

### 3. Lazy Loading

For large translation files, consider lazy loading:

```typescript
const [messages, setMessages] = useState(null);

useEffect(() => {
  import(`../locales/${locale}/medical.json`).then((m) => setMessages(m.default));
}, [locale]);
```

## Common Issues & Solutions

### Issue: Translations not updating

**Solution:** Clear Next.js cache

```bash
rm -rf .next
pnpm dev
```

### Issue: Missing translation warning

**Solution:** Add fallback or check key exists

```typescript
const text = t('myKey', { default: 'Fallback text' });
```

### Issue: Hydration mismatch

**Solution:** Ensure server and client use same locale

```typescript
// Use 'use client' directive for client-only components
'use client';
```

## Translation Management Tools

Consider integrating with:

- **Lokalise** - Translation management platform
- **Crowdin** - Collaborative translation
- **i18n-ally** - VS Code extension for managing translations

## API Integration (TODO)

When user service is ready, update language preference:

```typescript
// In useLanguage hook
const changeLanguage = async (newLocale: SupportedLanguage) => {
  localStorage.setItem('preferredLanguage', newLocale);

  // Update user profile
  try {
    await fetch('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify({ languagePreference: newLocale }),
    });
  } catch (error) {
    console.error('Failed to update language preference:', error);
  }

  router.replace(pathname, { locale: newLocale });
};
```

## Resources

- [next-intl Documentation](https://next-intl-docs.vercel.app/)
- [Next.js Internationalization](https://nextjs.org/docs/app/building-your-application/routing/internationalization)
- [ICU Message Format](https://unicode-org.github.io/icu/userguide/format_parse/messages/)

## Support

For questions or issues with i18n implementation, contact the frontend team or refer to this guide.
