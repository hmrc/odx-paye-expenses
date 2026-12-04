import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import { StartButton } from 'hmrc-gds-react-components';
import useHMRCExternalLinks from '../../../components/helpers/hooks/HMRCExternalLinks';

export default function AssistantNoAccessPage() {
  const { t } = useTranslation();
  const { referrerURL } = useHMRCExternalLinks();

  useEffect(() => {
    setPageTitle();
  }, []);

  return (
    <>
      <h1 className='govuk-heading-l'>{t('SIGN_IN_WITH_YOUR_PERSONAL_DETAILS_TO_USE_THIS_SERVICE')}</h1>
      <p className='govuk-body'>{t('YOU_SIGNED_IN_WITH_YOUR_ORGANISATION_DETAILS_WHICH_CANNOT_BE_USED')}</p>
      <p className='govuk-body'>{t('TO_CONTINUE_SIGN_IN_WITH_YOUR_PERSONAL_SIGN_IN_DETAILS')}</p>
      <p className='govuk-body'>{t('IF_YOU_DO_NOT_HAVE_SIGN_IN_DETAILS_YOU_CAN_CREATE_THEM')}</p>
      <StartButton href={referrerURL} text={t('SIGN_IN')} />
    </>
  );
}
