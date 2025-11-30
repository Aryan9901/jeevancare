import { getRequestConfig } from 'next-intl/server';
import { SUPPORTED_LANGUAGES } from '@aarogya/shared';

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`../public/locales/${locale}/common.json`)).default,
}));

export const locales = [...SUPPORTED_LANGUAGES];
export const defaultLocale = 'en';
