import React, { FC, useEffect, useState } from 'react';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import { sanitizeAndParse } from '../../helpers/utils';
import { SummaryPage } from 'hmrc-gds-react-components';
import { getScreenContentByKey } from 'hmrc-dxapi-components-package';
import { useTranslation } from 'react-i18next';
import GetHelp from '../GetHelp';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';

export default function AfterAuthorizationScreen({ authStatus }) {
  const [screenTitle, setScreenTitle] = useState<string>('');
  const [screenContent, setScreenContent] = useState<string>('');
  const { hmrcURL, referrerURL } = useHMRCExternalLinks();
  const requestURL = `contact/report-technical-problem?service=paye-expenses&referrerUrl=${referrerURL}`;
  const { t } = useTranslation();

  const authRedirect = ['RLS Interrupt'].includes(authStatus);
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

  useEffect(() => {
    setPageTitle();
  }, [lang, screenTitle]);

  const getScreenContent = () => {
    try {
      getScreenContentByKey(authStatus, 'HMRC-Expense-Work-Claim')
        .then(resp => {
          const displayTaxData = resp?.data?.filter(obj => obj?.Language.toLowerCase() === lang);
          setScreenContent(displayTaxData[0].Content);
          setScreenTitle(displayTaxData[0].Title);
        })
        .catch(error => {
          console.log(error);
        });
    } catch (error) {
      console.error('Error at D_ScreenContentByKey: TaxBenefits', error);
    }
  };

  useEffect(() => {
    getScreenContent();
  }, [lang]);

  const GenericScreen: FC<{ children?: React.ReactNode }> = props => (
    <SummaryPage title={screenTitle}>
      <>{sanitizeAndParse(screenContent)}</>
      {props.children}
    </SummaryPage>
  );

  const getCorrespondingScreen = authStatusReceived => {
    switch (authStatusReceived) {
      case 'JUVENILE':
      case 'DECEASED':
      case 'MCI':
      case 'AFFINITY':
        return <GenericScreen />;
      default:
        return null;
    }
  };

  return authRedirect ? (
    getCorrespondingScreen(authStatus)
  ) : (
    <main className='govuk-main-wrapper' id='main-content'>
      <div className='govuk-grid-row'>
        <div className='govuk-grid-column-two-thirds'>{getCorrespondingScreen(authStatus)}</div>
      </div>
      <GetHelp title={screenTitle} />
      <p className='govuk-body'>
        <a
          className='govuk-link'
          rel='noreferrer noopener'
          target='_blank'
          href={`${hmrcURL}${requestURL}`}
          data-tracking-type='Outbound'
          data-tracking-target={`Page not working properly <${screenTitle}> </${requestURL}>`}
        >
          {t('PAGE_NOT_WORKING_PROPERLY')} {t('OPENS_IN_NEW_TAB')}
        </a>
      </p>
    </main>
  );
}
