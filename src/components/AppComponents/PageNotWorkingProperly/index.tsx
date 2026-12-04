import { Link } from 'hmrc-gds-react-components';
import { useTranslation } from 'react-i18next';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';

interface PageNotWorkingProperlyProps {
  title?: string;
}

export default function PageNotWorkingProperly({
  title,
}: PageNotWorkingProperlyProps) {
  const { t } = useTranslation();
  const { hmrcURL, referrerURL } = useHMRCExternalLinks();

  const helpURL = `contact/report-technical-problem?service=paye-expenses&referrerUrl=${referrerURL}`;
  const pageNotWorkingURL = `${hmrcURL}${helpURL}`;

  const trackingTarget =
    `Page not working properly <${title ?? ''}> </${helpURL}>`;

  const linkProps = {
    href: pageNotWorkingURL,
    target: '_blank',
    rel: 'noreferrer noopener',
    'data-tracking-type': 'Outbound',
    'data-tracking-target': trackingTarget,
  };

  return (
    <p className='govuk-body'>
      <Link {...linkProps}>
        {t('PAGE_NOT_WORKING_PROPERLY')}{' '}
        {t('OPENS_IN_NEW_TAB')}
      </Link>
    </p>
  );
}
