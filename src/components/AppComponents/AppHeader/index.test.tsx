import React, { type ReactNode } from 'react';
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
import {
  MemoryRouter,
  type MemoryRouterProps
} from 'react-router-dom';

import AppHeader from '.';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import { mockGetSdkConfigWithBasepath } from '../../../../tests/mocks/getSdkConfigMock';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('../../helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: jest.fn()
}));

const mockedUseHMRCExternalLinks = jest.mocked(
  useHMRCExternalLinks
);

const testHarness = (
  componentToTest: ReactNode,
  translationProvider: i18n,
  memoryRouterProps?: MemoryRouterProps
) => (
  <MemoryRouter {...memoryRouterProps}>
    <I18nextProvider i18n={translationProvider}>
      {componentToTest}
    </I18nextProvider>
  </MemoryRouter>
);

const testAppName = 'Expenses Journey';
const HMRC_URL =
  'https://www.staging.tax.service.gov.uk/';
const MIGRATED_HMRC_URL =
  'https://test-www.tax.service.gov.uk/';
const GOVUK_URL = 'https://www.gov.uk/';
const LOCALHOST_URL = 'http://localhost/';

describe('should render', () => {
  let i18nInstance: i18n;

  beforeEach(async () => {
    mockGetSdkConfigWithBasepath();

    mockedUseHMRCExternalLinks.mockReturnValue({
      referrerURL: HMRC_URL,
      hmrcURL: HMRC_URL,
      hmrcUrlMigrated: MIGRATED_HMRC_URL,
      eligibilityCheckURL: HMRC_URL
    });

    const translationHook = renderHook(() =>
      useTranslation()
    );

    const sharedI18n =
      translationHook.result.current.i18n;

    translationHook.unmount();

    i18nInstance = sharedI18n.cloneInstance({
      lng: 'en',
      initImmediate: false
    });

    await i18nInstance.changeLanguage('en');
  });

  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      testHarness(
        <AppHeader
          handleSignout={() => { }}
          appname={testAppName}
          hasLanguageToggle={false}
        />,
        i18nInstance
      )
    );

  it(
    'should render the header content with appropriate text in English.',
    () => {
      renderComponent();

      expect(
        screen.getByText(testAppName)
      ).toBeInTheDocument();

      expect(
        screen.getByText('GOV.UK')
      ).toBeInTheDocument();

      expect(
        screen.getByText('Sign out')
      ).toBeInTheDocument();

      expect(
        screen.getByTitle('GOV.UK')
      ).toBeInTheDocument();
    }
  );

  it(
    'should render the header content with appropriate text in Welsh.',
    async () => {
      await i18nInstance.changeLanguage('cy');

      renderComponent();

      expect(
        screen.getByText(testAppName)
      ).toBeInTheDocument();

      expect(
        screen.getByText('GOV.UK')
      ).toBeInTheDocument();

      expect(
        screen.getByText('Allgofnodi')
      ).toBeInTheDocument();

      expect(
        screen.getByTitle('GOV.UK')
      ).toBeInTheDocument();
    }
  );

  it(
    'should render links with the appropriate destinations.',
    () => {
      renderComponent();

      expect(
        screen.getByRole('link', {
          name: 'GOV.UK'
        })
      ).toHaveAttribute('href', GOVUK_URL);

      expect(
        screen.getByRole('link', {
          name: 'Sign out'
        })
      ).toHaveAttribute('href', '#');

      expect(
        screen.getByRole('link', {
          name: testAppName
        })
      ).toHaveAttribute('href', LOCALHOST_URL);
    }
  );
});
