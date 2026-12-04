import { cleanup, render, screen, renderHook } from '@testing-library/react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { act } from 'react';
import RegistrationAgeRestrictionInfo from './RegistrationAgeRestrictionInfo';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import { mockGetSdkConfigWithBasepath } from '../../../tests/mocks/getSdkConfigMock';
import React from 'react';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('../../components/helpers/utils', () => ({
  getAskHmrcSubLink: jest.fn().mockReturnValue('self-assessment-cessation')
}));

describe('should render RegistrationAgeRestrictionInfo component.', () => {
  let t;
  afterEach(cleanup);

  beforeEach(async () => {
    mockGetSdkConfigWithBasepath();
    t = renderHook(() => useTranslation());
    const { result } = renderHook(() => useHMRCExternalLinks());

    await React.act(async () => {
      await t.result.current.i18n.changeLanguage('en');
      result.current.referrerURL = 'https://www.staging.tax.service.gov.uk/';
      result.current.hmrcURL = 'https://www.staging.tax.service.gov.uk/';
      result.current.hmrcUrlMigrated = 'https://test-www.tax.service.gov.uk/';
    });
  });

  it('should render RegistrationAgeRestrictionInfo content in English.', async () => {
    await React.act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <RegistrationAgeRestrictionInfo />
        </I18nextProvider>
      );
    });

    expect(screen.getByText('Call HMRC to register for Self Assessment')).toBeInTheDocument();
    expect(screen.getByText('You need to be older than 15 years and 9 months to register for Self Assessment online.')).toBeInTheDocument();
    expect(screen.getByText('If you need to register, call HMRC.')).toBeInTheDocument();
    expect(screen.getByText('Get help')).toBeInTheDocument();
    // GetHelp renders a contact link for the Income Tax helpline
    expect(screen.getByRole('link', { name: /Contact the Income Tax helpline/i })).toBeInTheDocument();
  });

  it('should render RegistrationAgeRestrictionInfo content in Welsh.', async () => {
    await React.act(async () => {
      await t.result.current.i18n.changeLanguage('cy');
    })
    await React.act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <RegistrationAgeRestrictionInfo />
        </I18nextProvider>
      );
    });

    expect(screen.getByText('Ffoniwch CThEF i gofrestru ar gyfer Hunanasesiad')).toBeInTheDocument();
    expect(screen.getByText('Mae angen i chi fod yn hŷn na 15 mlynedd a 9 mis oed i gofrestru ar gyfer Hunanasesiad ar-lein.')).toBeInTheDocument();
    expect(screen.getByText('Os bydd angen i chi gofrestru, ffoniwch CThEF.')).toBeInTheDocument();
    expect(screen.getByText('Cael help')).toBeInTheDocument();
    // Welsh translation for the contact link
    expect(screen.getByRole('link', { name: /Cysylltwch â Gwasanaeth Cwsmeriaid Cymraeg CThEF/i })).toBeInTheDocument();
  });

  it('should navigate to appropriate HMRC online assistent page when link is clicked.', async () => {
    await React.act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <RegistrationAgeRestrictionInfo />
        </I18nextProvider>
      );
    });

    // Ensure the contact helpline link navigates to the GOV.UK contact page
    expect(screen.getByRole('link', { name: /Contact the Income Tax helpline/i })).toHaveAttribute(
      'href',
      'https://www.gov.uk/government/organisations/hm-revenue-customs/contact/income-tax-enquiries-for-individuals-pensioners-and-employees'
    );
  });
});
