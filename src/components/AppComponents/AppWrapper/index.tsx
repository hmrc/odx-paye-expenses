import { useEffect } from 'react';
import AppHeader from '../AppHeader';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../BaseComponents/MainWrapper';
import AppFooter from '../AppFooter';
import setPageTitle, { registerServiceName } from '../../helpers/setPageTitleHelpers';
import { PageTemplate } from 'hmrc-gds-react-components';

const urlSkipContent = `${window.location.pathname}#main-content`;

export default function AppWrapper({ children }) {
  const { t } = useTranslation();
  const serviceName = t('CLAIM_TAX_RELIEF_FOR_EXPENSES');
  registerServiceName(serviceName);

  useEffect(() => {
    setPageTitle();
  }, []);

  return (
    <PageTemplate.Root>
      <PageTemplate.SkipLink href={urlSkipContent}>{t('SKIP_TO_MAIN')}</PageTemplate.SkipLink>
      <AppHeader appname={t(serviceName)} hasLanguageToggle isPegaApp={false} />
      <PageTemplate.WidthContainer>
        <MainWrapper title={t(serviceName, { lng: 'en' })}>{children}</MainWrapper>
      </PageTemplate.WidthContainer>
      <AppFooter />
    </PageTemplate.Root>
  );
}
