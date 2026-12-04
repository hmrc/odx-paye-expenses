import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Table } from 'hmrc-gds-react-components';
import { scrollToTop } from '../../../components/helpers/utils';
import GenericCookieJson from '../../../data/cookies/genericCookies.json';
import setPageTitle, { registerServiceName } from '../../../components/helpers/setPageTitleHelpers';

export default function Cookies() {
  const { t } = useTranslation();

  const FIND_OUT_MORE_URL = 'https://www.tax.service.gov.uk/help/cookie-details';

    const serviceName = t('CLAIM_TAX_RELIEF_FOR_EXPENSES');
    const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

    useEffect(() => {
      registerServiceName(serviceName);
      setPageTitle();
      scrollToTop();
    }, [lang, t]);

    return (
      <>
        <h1 className="govuk-heading-l">{t('COOKIES')}</h1>
        <p className="govuk-body">{t('COOKIES_PAGE_P1')}</p>
        <p className="govuk-body">{t('COOKIES_PAGE_P2')}</p>
        <div
          className="govuk-table__wrapper"
          role="region"
          aria-label={t('ESSENTIAL_COOKIES')}
          tabIndex={0}
        >
          <Table
            caption={t('ESSENTIAL_COOKIES')}
            captionClasses="govuk-table__caption--m"
            columns={[
              { headText: t('COOKIE_NAME') },
              { headText: t('COOKIE_PURPOSE') },
              { headText: t('COOKIE_EXPIRES') }
            ]}
            rows={GenericCookieJson.map(cookie => [
              { content: cookie.Name },
              { content: t(cookie.Purpose) },
              { content: t(cookie.Expires) }
            ])}
            FirstCellIsHeader={false}
          />
        </div>
        <p className='govuk-body'>
          {t('ESSENTIAL_COOKIES_P1')}
        </p>
        <p className='govuk-body'>
          <a href={FIND_OUT_MORE_URL} className='govuk-link govuk-link--no-visited-state'>
            {t('COOKIE_FIND_OUT_MORE')}
          </a>
        </p>
      </>
    );
  }
