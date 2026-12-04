import React from 'react';
import {
  cleanup,
  render,
  renderHook,
  screen
} from '@testing-library/react';
import '@testing-library/jest-dom';
import type { i18n } from 'i18next';
import {
  I18nextProvider,
  useTranslation
} from 'react-i18next';

import AppFooter from '.';

const PRIVACY_POLICY_URL =
  'https://www.gov.uk/government/publications/data-protection-act-dpa-information-hm-revenue-and-customs-hold-about-you';

const TERMS_AND_CONDITIONS_URL =
  'https://www.tax.service.gov.uk/help/terms-and-conditions';

const HELP_URL = 'https://www.gov.uk/help';

const CONTACT_URL =
  'https://www.gov.uk/government/organisations/hm-revenue-customs/contact';

const WELSH_LANGUAGE_URL = 'https://www.gov.uk/cymraeg';

const LICENCE_URL =
  'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/';

const COPYRIGHT_URL =
  'https://www.nationalarchives.gov.uk/information-management/re-using-public-sector-information/uk-government-licensing-framework/crown-copyright/';

describe('AppFooter', () => {
  let i18nInstance: i18n;

  const renderComponent = () =>
    render(
      <I18nextProvider i18n={i18nInstance}>
        <AppFooter />
      </I18nextProvider>
    );

  beforeEach(async () => {
    const translationHook = renderHook(() => useTranslation());
    const sharedI18n = translationHook.result.current.i18n;

    translationHook.unmount();

    i18nInstance = sharedI18n.cloneInstance({
      lng: 'en',
      initImmediate: false
    });

    await i18nInstance.changeLanguage('en');
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the GOV.UK footer structure', () => {
    const { container } = renderComponent();

    expect(
      container.querySelector('.govuk-footer')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.govuk-width-container')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.govuk-footer__meta')
    ).toBeInTheDocument();
  });

  it('renders the footer links with appropriate text in English', () => {
    renderComponent();

    expect(
      screen.getByRole('heading', { name: /support links/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /cookies/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /privacy policy/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /terms and conditions/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /help using GOV\.UK/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /contact/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /rhestr o wasanaethau cymraeg/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /open government licence v3\.0/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /© crown copyright/i })
    ).toBeInTheDocument();
  });

  it('renders the footer links with appropriate text in Welsh', async () => {
    await i18nInstance.changeLanguage('cy');

    renderComponent();

    expect(
      screen.getByRole('heading', { name: /dolenni cymorth/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /cwcis/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /polisi preifatrwydd/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /telerau ac amodau/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /help wrth ddefnyddio GOV\.UK/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /cysylltu/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /rhestr o wasanaethau cymraeg/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /drwydded llywodraeth agored, fersiwn 3\.0/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /© hawlfraint y goron/i })
    ).toBeInTheDocument();
  });

  it('renders the support links with appropriate destinations', () => {
    renderComponent();

    expect(
      screen.getByRole('link', { name: /cookies/i })
    ).toHaveAttribute('href', 'cookies');
    expect(
      screen.getByRole('link', { name: /privacy policy/i })
    ).toHaveAttribute('href', PRIVACY_POLICY_URL);
    expect(
      screen.getByRole('link', { name: /terms and conditions/i })
    ).toHaveAttribute('href', TERMS_AND_CONDITIONS_URL);
    expect(
      screen.getByRole('link', { name: /help using GOV\.UK/i })
    ).toHaveAttribute('href', HELP_URL);
    expect(
      screen.getByRole('link', { name: /contact/i })
    ).toHaveAttribute('href', CONTACT_URL);
    expect(
      screen.getByRole('link', {
        name: /rhestr o wasanaethau cymraeg/i
      })
    ).toHaveAttribute('href', WELSH_LANGUAGE_URL);
  });

  it('opens every support link in a new tab securely', () => {
    renderComponent();

    const supportLinks = [
      screen.getByRole('link', { name: /cookies/i }),
      screen.getByRole('link', { name: /privacy policy/i }),
      screen.getByRole('link', { name: /terms and conditions/i }),
      screen.getByRole('link', { name: /help using GOV\.UK/i }),
      screen.getByRole('link', { name: /contact/i }),
      screen.getByRole('link', {
        name: /rhestr o wasanaethau cymraeg/i
      })
    ];

    supportLinks.forEach(link => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('rel')).toContain('noreferrer');
    });
  });

  it('includes accessible new-tab warnings', () => {
    renderComponent();

    expect(
      screen.getByRole('link', {
        name: /cookies.*opens in new tab/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /privacy policy.*opens in new tab/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /terms and conditions.*opens in new tab/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /help using GOV\.UK.*opens in new tab/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /contact.*opens in new tab/i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /rhestr o wasanaethau cymraeg.*yn agor tab newydd/i
      })
    ).toBeInTheDocument();
  });

  it('renders the Welsh service link with Welsh language attributes', () => {
    renderComponent();

    const welshServiceLink = screen.getByRole('link', {
      name: /rhestr o wasanaethau cymraeg/i
    });

    expect(welshServiceLink).toHaveAttribute('lang', 'cy');
    expect(welshServiceLink).toHaveAttribute('hreflang', 'cy');
  });

  it('renders the built-in licence and copyright destinations', () => {
    renderComponent();

    const licenceLink = screen.getByRole('link', {
      name: /open government licence v3\.0/i
    });
    const copyrightLink = screen.getByRole('link', {
      name: /© crown copyright/i
    });

    expect(licenceLink).toHaveAttribute('href', LICENCE_URL);
    expect(licenceLink).toHaveAttribute('rel', 'license noreferrer noopener');
    expect(licenceLink).toHaveAttribute('target');

    expect(copyrightLink).toHaveAttribute('href', COPYRIGHT_URL);
    expect(copyrightLink).toHaveAttribute('target');
  });

  it('renders the crown, licence logo and licence description', () => {
    const { container } = renderComponent();

    expect(
      container.querySelector('.govuk-footer__crown')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.govuk-footer__licence-logo')
    ).toBeInTheDocument();
    expect(
      container.querySelector('.govuk-footer__licence-description')
    ).toBeInTheDocument();
  });

  it('renders all six support links as inline list items', () => {
    const { container } = renderComponent();

    expect(
      container.querySelectorAll('.govuk-footer__inline-list-item')
    ).toHaveLength(6);
  });
});
