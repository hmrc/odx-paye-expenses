import { useTranslation } from 'react-i18next';
import GetHelp from '../../../components/AppComponents/GetHelp';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import { withPageTracking } from 'hmrc-odx-features-and-functions';
import { Button } from 'hmrc-gds-react-components';

type NoSavedClaimProps = {
  noClaimReason: string;
  noClaimButtonText: string;
  startClaim: string;
  noClaimButtonOnClick: () => void;
};

function NoSavedClaimPageTemplate({ noClaimReason, noClaimButtonText, startClaim = 'TO_CLAIM_TAX', noClaimButtonOnClick }: NoSavedClaimProps) {
  const { t } = useTranslation();

  return (
    <MainWrapper title={t('NO_SAVED_CLAIM')}>
      <h1 className='govuk-heading-l'>{t('NO_SAVED_CLAIM')}</h1>
      <p className='govuk-body'>{t(noClaimReason)}</p>
      <p className='govuk-body'>{t(startClaim)}</p>
      <p className='govuk-body'>{t('CLAIMS_NOT_AFFECTED')}</p>
      <div className='govuk-button-group govuk-!-padding-top-4'>
        <Button
          text={t(noClaimButtonText)}
          onClick={() => {
            noClaimButtonOnClick();
          }}
        />
      </div>
      <GetHelp title={t('CLAIM_TAX_RELIEF_FOR_EXPENSES')} />
    </MainWrapper>
  );
}

export default withPageTracking(NoSavedClaimPageTemplate);
