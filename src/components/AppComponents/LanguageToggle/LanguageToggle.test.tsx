import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import LanguageToggle from './';
import { scrollToTop } from '../../helpers/utils';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      changeLanguage: jest.fn().mockResolvedValue(undefined)
    }
  })
}));

jest.mock('../../helpers/languageToggleHelper', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(undefined)
}));

jest.mock('../../helpers/utils', () => ({
  scrollToTop: jest.fn()
}));

describe('LanguageToggle', () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.lang = '';
    delete (window as any).PCore;
    jest.clearAllMocks();
  });

  describe('Given the English locale exists in session storage', () => {
    describe('When the component is rendered', () => {
      it('Then it should display English as the selected language', () => {
        sessionStorage.setItem('rsdk_locale', 'en_GB');

        render(<LanguageToggle />);

        expect(screen.getByText('ENG')).toBeInTheDocument();
        expect(document.documentElement.lang).toBe('en');
      });
    });
  });

  describe('Given the Welsh locale exists in session storage', () => {
    describe('When the component is rendered', () => {
      it('Then it should display Cymraeg as the selected language', () => {
        sessionStorage.setItem('rsdk_locale', 'cy_GB');

        render(<LanguageToggle />);

        expect(screen.getByText('CYM')).toBeInTheDocument();
        expect(document.documentElement.lang).toBe('cy');
      });
    });
  });

  describe('Given no locale exists in session storage', () => {
    describe('When the component is rendered', () => {
      it('Then it should set English as the default locale', () => {
        render(<LanguageToggle />);

        expect(sessionStorage.getItem('rsdk_locale')).toBe('en_GB');
        expect(document.documentElement.lang).toBe('en');
      });
    });
  });

  describe('Given English is the currently selected language', () => {
    describe('When the user selects Welsh', () => {
      it('Then it should update the html lang attribute to Welsh', async () => {
        sessionStorage.setItem('rsdk_locale', 'en_GB');

        render(<LanguageToggle />);

        fireEvent.click(
          screen.getByRole('link', {
            name: /newid yr iaith/i
          })
        );

        await waitFor(() => {
          expect(document.documentElement.lang).toBe('cy');
        });
      });
    });
  });

  describe('Given Welsh is the currently selected language', () => {
    describe('When the user selects English', () => {
      it('Then it should update the html lang attribute to English', async () => {
        sessionStorage.setItem('rsdk_locale', 'cy_GB');

        render(<LanguageToggle />);

        fireEvent.click(
          screen.getByRole('link', {
            name: /change the language to english/i
          })
        );

        await waitFor(() => {
          expect(document.documentElement.lang).toBe('en');
        });
      });
    });
  });

  describe('Given PCore is available', () => {
    describe('When the user changes the language', () => {
      it('Then it should publish a language toggle event', async () => {
        const publish = jest.fn();

        (window as any).PCore = {
          getPubSubUtils: () => ({
            publish
          })
        };

        sessionStorage.setItem('rsdk_locale', 'en_GB');

        render(<LanguageToggle />);

        fireEvent.click(
          screen.getByRole('link', {
            name: /newid yr iaith/i
          })
        );

        await waitFor(() => {
          expect(publish).toHaveBeenCalledWith('languageToggleTriggered', { language: 'cy' });
        });
      });
    });
  });

  describe('Given PCore is not available', () => {
    describe('When the user changes the language', () => {
      it('Then it should continue to update the language without error', async () => {
        sessionStorage.setItem('rsdk_locale', 'en_GB');

        render(<LanguageToggle />);

        fireEvent.click(
          screen.getByRole('link', {
            name: /newid yr iaith/i
          })
        );

        await waitFor(() => {
          expect(document.documentElement.lang).toBe('cy');
        });
      });
    });
  });

  describe('When the user changes the language', () => {
    it('Then it should reset focus through the shared accessibility utility', async () => {
      sessionStorage.setItem('rsdk_locale', 'en_GB');

      render(<LanguageToggle />);

      fireEvent.click(
        screen.getByRole('link', {
          name: /newid yr iaith/i
        })
      );

      await waitFor(() => {
        expect(scrollToTop).toHaveBeenCalledTimes(1);
      });
    });
  });
});
