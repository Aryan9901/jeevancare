import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageSelector } from '../components/LanguageSelector';
import { NextIntlClientProvider } from 'next-intl';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: jest.fn(),
  }),
  usePathname: () => '/',
}));

// Mock next-intl
jest.mock('next-intl', () => ({
  ...jest.requireActual('next-intl'),
  useLocale: () => 'en',
  useTranslations: () => (key: string) => key,
}));

const messages = {
  common: {
    selectLanguage: 'Select Language',
    language: 'Language',
  },
};

describe('LanguageSelector', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  it('renders the language selector button', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <LanguageSelector />
      </NextIntlClientProvider>
    );

    const button = screen.getByRole('button', { name: /selectLanguage/i });
    expect(button).toBeInTheDocument();
  });

  it('displays current language', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <LanguageSelector />
      </NextIntlClientProvider>
    );

    expect(screen.getByText('English')).toBeInTheDocument();
  });

  it('opens dropdown when clicked', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <LanguageSelector />
      </NextIntlClientProvider>
    );

    const button = screen.getByRole('button', { name: /selectLanguage/i });
    fireEvent.click(button);

    // Check if dropdown is visible
    expect(screen.getByText('हिन्दी')).toBeInTheDocument();
    expect(screen.getByText('தமிழ்')).toBeInTheDocument();
  });

  it('saves language preference to localStorage when changed', async () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <LanguageSelector />
      </NextIntlClientProvider>
    );

    const button = screen.getByRole('button', { name: /selectLanguage/i });
    fireEvent.click(button);

    const hindiOption = screen.getByText('हिन्दी');
    fireEvent.click(hindiOption);

    await waitFor(() => {
      expect(localStorage.getItem('preferredLanguage')).toBe('hi');
    });
  });

  it('closes dropdown when clicking outside', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <div>
          <LanguageSelector />
          <div data-testid="outside">Outside</div>
        </div>
      </NextIntlClientProvider>
    );

    const button = screen.getByRole('button', { name: /selectLanguage/i });
    fireEvent.click(button);

    // Dropdown should be open
    expect(screen.getByText('हिन्दी')).toBeInTheDocument();

    // Click outside
    const outside = screen.getByTestId('outside');
    fireEvent.mouseDown(outside);

    // Dropdown should be closed (language options not visible)
    expect(screen.queryByText('हिन्दी')).not.toBeInTheDocument();
  });

  it('displays all supported languages', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <LanguageSelector />
      </NextIntlClientProvider>
    );

    const button = screen.getByRole('button', { name: /selectLanguage/i });
    fireEvent.click(button);

    // Check for all 10 languages
    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('हिन्दी')).toBeInTheDocument();
    expect(screen.getByText('தமிழ்')).toBeInTheDocument();
    expect(screen.getByText('తెలుగు')).toBeInTheDocument();
    expect(screen.getByText('বাংলা')).toBeInTheDocument();
    expect(screen.getByText('मराठी')).toBeInTheDocument();
    expect(screen.getByText('ગુજરાતી')).toBeInTheDocument();
    expect(screen.getByText('ಕನ್ನಡ')).toBeInTheDocument();
    expect(screen.getByText('മലയാളം')).toBeInTheDocument();
    expect(screen.getByText('ਪੰਜਾਬੀ')).toBeInTheDocument();
  });
});
