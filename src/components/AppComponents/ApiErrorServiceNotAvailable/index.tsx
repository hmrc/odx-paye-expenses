import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../BaseComponents/MainWrapper';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import GetHelp from '../GetHelp';

export default function ApiServiceNotAvailable() {
  const { t } = useTranslation();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  useEffect(() => {
    setPageTitle();
  }, [lang]);
  return (
    <MainWrapper title={t('SORRY_SERVICE_NOT_AVAILABLE', { lng: 'en' })}>
      <h1 className='govuk-heading-l'>{t('SORRY_SERVICE_NOT_AVAILABLE')}</h1>
      <div className='govuk-body'>
        <p>{t('YOU_WILL_USE_SERVICE_LATER')}</p>
      </div>
      <GetHelp title={t('SORRY_SERVICE_NOT_AVAILABLE', { lng: 'en' })} />
    </MainWrapper>
  );
}
