import { useTranslation } from 'react-i18next';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import GetHelp from '../../../components/AppComponents/GetHelp';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import { BackLink, Button, ButtonVariant, RadioButtonGroup } from 'hmrc-gds-react-components';
import { withPageTracking } from 'hmrc-odx-features-and-functions';
import { scrollToTop } from '../../../components/helpers/utils';
import GDSErrorSummary from '../../../components/AppComponents/ErrorSummary';

declare const PCore: any;

interface DeleteClaimProps {
  caseKey: string;
  setShowDelete: Dispatch<SetStateAction<boolean>>;
  handleStartReg: (IsDeletedClaim: boolean) => {};
}

const DeleteClaim = ({ caseKey, setShowDelete, handleStartReg }: DeleteClaimProps): React.JSX.Element => {
  const { t } = useTranslation();
  const [hasError, setHasError] = useState(false);
  const [selectedValue, setSelectedValue] = useState('');
  const [errorDetails, setErrorDetails] = useState<{ message: string; targetFieldId: string; }[]>([]);
  const validationError = t('SELECT_YES_IF_YOU_WANT_TO_DELETE_YOUR_CLAIM');
  const targetFieldId = 'deleteClaim';
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

  const radioOptions = [
    {
      value: 'yes',
      label: `${t('YES')}`
    },
    {
      value: 'no',
      label: `${t('NO')}`
    }
  ];

  useEffect(() => {
    if (hasError) {
      setTimeout(() => {
        setPageTitle(true);
      }, 500);
      setErrorDetails([{ message: validationError, targetFieldId }]);
    }
  }, [hasError, lang]);

  useEffect(() => {
    scrollToTop();
  }, [lang]);

  async function handleClick(e) {
    e.preventDefault();

    if (selectedValue) {
      if (selectedValue === 'yes') {
        try {
          await PCore.getDataPageUtils().getPageDataAsync('D_DeleteClaim', 'root', { CaseKey: caseKey }, { invalidateCache: true });
          await handleStartReg(true);
        } catch (error) {
          console.log('Delete Claim Error: ', error);
        }
      } else {
        setShowDelete(false);
      }
    } else {
      setHasError(true);
      setErrorDetails([{ message: validationError, targetFieldId }]);
    }
  }

  return (
    <MainWrapper title={t('ARE_YOU_SURE_YOU_WANT_TO_DELETE_YOUR_CLAIM', { lng: 'en' })}>
      {hasError && errorDetails.length > 0 && (
        <GDSErrorSummary
          id="delete-claim-error-summary"
          heading={t('THERE_IS_A_PROBLEM')}
          errors={errorDetails}
        />
      )}
      <div className='govuk-!-margin-bottom-6'>
        <BackLink
          text={t('BACK')}
          handleBackLink={e => {
            e.preventDefault();
            setShowDelete(false);
          }}
        />
      </div>
      <RadioButtonGroup
        name={targetFieldId}
        id={targetFieldId}
        label={t('ARE_YOU_SURE_YOU_WANT_TO_DELETE_YOUR_CLAIM')}
        legendIsHeading
        options={radioOptions}
        errorPrefix={t('ERROR')}
        errorText={errorDetails.length > 0 ? errorDetails[0].message : ''}
        value={selectedValue}
        onChange={e => {
          setSelectedValue(e.target.value);
        }}
      />
      <Button
        text={t('SAVE_AND_CONTINUE')}
        variant={ButtonVariant.Default}
        onClick={e => {
          handleClick(e);
        }}
      />
      <GetHelp title={t('ARE_YOU_SURE_YOU_WANT_TO_DELETE_YOUR_CLAIM')} />
    </MainWrapper>
  );
};

export default withPageTracking(DeleteClaim);
