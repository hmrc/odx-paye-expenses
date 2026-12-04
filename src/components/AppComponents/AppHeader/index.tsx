import { useTranslation } from 'react-i18next';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import LanguageToggle from '../LanguageToggle';
import GOVUKHeader from '../GOVUKHeader';
import { ServiceNavigation, PhaseBanner, Link, PageTemplate } from 'hmrc-gds-react-components';

export default function AppHeader(props) {
  const { handleSignout, appname, hasLanguageToggle } = props;
  const { t } = useTranslation();
  const { hmrcURL, referrerURL } = useHMRCExternalLinks();
  const requestURL = `contact/beta-feedback?service=paye-expenses&referrerUrl=${referrerURL}`;

  return (
    <>
      <PageTemplate.Header>
        <GOVUKHeader handleSignout={handleSignout} />
        <ServiceNavigation.Root aria-label={t('SERVICE_INFORMATION')}>
          <ServiceNavigation.WidthContainer inline={hasLanguageToggle}>
            <ServiceNavigation.Container>
              <ServiceNavigation.Name>
                <ServiceNavigation.Link href={window.location.href}>{appname}</ServiceNavigation.Link>
              </ServiceNavigation.Name>
            </ServiceNavigation.Container>
            {hasLanguageToggle && <LanguageToggle />}
          </ServiceNavigation.WidthContainer>
        </ServiceNavigation.Root>

        <PhaseBanner.Root>
          <PhaseBanner.Tag>{t('BETA')}</PhaseBanner.Tag>
          <PhaseBanner.Text>
            {`${t('NEW_SERVICE')}. ${t('BANNER_FEEDBACK_1')} `}
            <Link href={`${hmrcURL}${requestURL}`} target='_blank' rel='noopener noreferrer' data-tracking-type='Feedback'>
              {t('BANNER_FEEDBACK_LINK')} {t('OPENS_IN_NEW_TAB')}
            </Link>
            .
          </PhaseBanner.Text>
        </PhaseBanner.Root>
      </PageTemplate.Header>
    </>
  );
}
