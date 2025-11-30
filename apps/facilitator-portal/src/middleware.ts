import createMiddleware from 'next-intl/middleware';
import { SUPPORTED_LANGUAGES } from '@aarogya/shared';

export default createMiddleware({
  locales: [...SUPPORTED_LANGUAGES],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
});

export const config = {
  matcher: ['/', '/(en|hi|ta|te|bn|mr|gu|kn|ml|pa)/:path*'],
};
