import { cleanup, render, screen, renderHook } from '@testing-library/react';
import ShutterServicePage from '.';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import { mockGetSdkConfigWithBasepath } from '../../../../tests/mocks/getSdkConfigMock';
import { I18nextProvider, useTranslation } from 'react-i18next';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import { act } from 'react';
import React from 'react';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('../../helpers/setPageTitleHelpers', () => jest.fn());

describe('ShutterServicePage', () => {
  let t;
  afterEach(cleanup);

  beforeEach(async () => {
    t = renderHook(() => useTranslation());
    mockGetSdkConfigWithBasepath();

    const { result } = renderHook(() => useHMRCExternalLinks());

    await React.act(async () => {
      await t.result.current.i18n.changeLanguage('en');
      result.current.referrerURL = 'https://www.staging.tax.service.gov.uk/';
      result.current.hmrcURL = 'https://www.staging.tax.service.gov.uk/';
      result.current.hmrcUrlMigrated = 'https://test-www.tax.service.gov.uk/';
    });
  });

  test('renders the component successfully', async () => {
    await React.act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ShutterServicePage />
        </I18nextProvider>
      );
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sorry, the service is unavailable');
    expect(screen.getByText('You will be able to use the service later.')).toBeInTheDocument();
  });

  test('calls setPageTitle on mount', async () => {
    await React.act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ShutterServicePage />
        </I18nextProvider>
      );
    });
    expect(setPageTitle).toHaveBeenCalled();
  });

  test('renders with the correct language based on sessionStorage', async () => {
    await React.act(async () => {
      await t.result.current.i18n.changeLanguage('cy');
    })

    await React.act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <ShutterServicePage />
        </I18nextProvider>
      );
    });

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mae’n ddrwg gennym, ond nid yw’r gwasanaeth ar gael');
    expect(screen.getByText('Byddwch yn gallu defnyddio’r gwasanaeth yn nes ymlaen.')).toBeInTheDocument();
  });
});
