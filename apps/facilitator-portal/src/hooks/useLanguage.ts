'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useTransition } from 'react';
import { LANGUAGE_CONFIG, type SupportedLanguage } from '@aarogya/shared';

export function useLanguage() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const currentLanguage = locale as SupportedLanguage;
  const currentLanguageInfo = LANGUAGE_CONFIG[currentLanguage];

  const changeLanguage = useCallback(
    (newLocale: SupportedLanguage) => {
      // Save to localStorage
      localStorage.setItem('preferredLanguage', newLocale);

      startTransition(() => {
        // Navigate to the same path with new locale
        router.replace(pathname, { locale: newLocale });
      });

      // TODO: Update user profile via API when user service is ready
      // await updateUserLanguagePreference(newLocale);
    },
    [router, pathname]
  );

  return {
    currentLanguage,
    currentLanguageInfo,
    changeLanguage,
    availableLanguages: Object.values(LANGUAGE_CONFIG),
    isPending,
  };
}
