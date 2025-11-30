import { renderHook, act } from '@testing-library/react';
import { useLanguage } from '../hooks/useLanguage';

// Mock next-intl
jest.mock('next-intl', () => ({
  useLocale: () => 'en',
}));

// Mock next/navigation
const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
  usePathname: () => '/',
  useTransition: () => [false, (fn: () => void) => fn()],
}));

describe('useLanguage', () => {
  beforeEach(() => {
    localStorage.clear();
    mockReplace.mockClear();
  });

  it('returns current language info', () => {
    const { result } = renderHook(() => useLanguage());

    expect(result.current.currentLanguage).toBe('en');
    expect(result.current.currentLanguageInfo).toEqual({
      code: 'en',
      name: 'English',
      nativeName: 'English',
      direction: 'ltr',
    });
  });

  it('returns all available languages', () => {
    const { result } = renderHook(() => useLanguage());

    expect(result.current.availableLanguages).toHaveLength(10);
    expect(result.current.availableLanguages.map((l) => l.code)).toEqual([
      'en',
      'hi',
      'ta',
      'te',
      'bn',
      'mr',
      'gu',
      'kn',
      'ml',
      'pa',
    ]);
  });

  it('changes language and saves to localStorage', () => {
    const { result } = renderHook(() => useLanguage());

    act(() => {
      result.current.changeLanguage('hi');
    });

    expect(localStorage.getItem('preferredLanguage')).toBe('hi');
  });

  it('calls router.replace when changing language', () => {
    const { result } = renderHook(() => useLanguage());

    act(() => {
      result.current.changeLanguage('ta');
    });

    expect(mockReplace).toHaveBeenCalledWith('/', { locale: 'ta' });
  });
});
