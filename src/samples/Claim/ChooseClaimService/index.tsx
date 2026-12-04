import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import setPageTitle from '../../../components/helpers/setPageTitleHelpers';
import GetHelp from '../../../components/AppComponents/GetHelp';
import { scrollToTop } from '../../../components/helpers/utils';
import DateFormatter from '@pega/react-sdk-components/lib/components/helpers/formatters/Date';
import DeleteClaim from '../DeleteClaim';
import MainWrapper from '../../../components/BaseComponents/MainWrapper';
import { withPageTracking } from 'hmrc-odx-features-and-functions';
import { callLocalActionSilently } from '../../../components/helpers/languageToggleHelper';
import { Button, ButtonVariant, SummaryList } from 'hmrc-gds-react-components';

function ChooseClaimService({ thePConn, setShowPsubInProgressClaimScreen, setShowPega, claimData, labelText, handleStartReg }) {
  const { t } = useTranslation();
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    setPageTitle();
  }, [showDelete]);

  const containerManger = thePConn.getContainerManager();
  const resetContainer = () => {
    const context = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
    containerManger.resetContainers({
      context: 'app',
      name: 'primary',
      containerItems: [context]
    });
  };

  async function _rowClick() {
    resetContainer();
    const container = thePConn.getContainerName();
    const target = `${PCore.getConstants().APP.APP}/${container}`;
    await callLocalActionSilently(thePConn, claimData.data[0].pzInsKey);
    PCore.getMashupApi()
      .openAssignment(claimData.data[0].pyAssignmentID, target)
      .then(() => {
        scrollToTop();
      })
      .catch((err: Error) => console.log('Error : ', err));

    setShowPega(true);
    setShowPsubInProgressClaimScreen(false);
  }

  return (
    <>
      {showDelete ? (
        <DeleteClaim caseKey={claimData.data[0].pzInsKey} setShowDelete={setShowDelete} pageName='Confirm claim deletion' handleStartReg={handleStartReg} />
      ) : (
        <MainWrapper title={t('CLAIM')}>
          <h1 className='govuk-heading-l'>{t('CLAIM')}</h1>
          <SummaryList.Root>
            <SummaryList.Row>
              <SummaryList.Term> {t('CLAIMED_FOR')} </SummaryList.Term>
              <SummaryList.Value> {labelText} </SummaryList.Value>
            </SummaryList.Row>
            <SummaryList.Row>
              <SummaryList.Term> {t('CREATED_DATE')}</SummaryList.Term>
              <SummaryList.Value> {DateFormatter.Date(claimData.data[0].pxCreateDateTime, { format: 'DD MMMM YYYY' })}</SummaryList.Value>
            </SummaryList.Row>
          </SummaryList.Root>
          <div className='govuk-button-group govuk-!-padding-top-4'>
            <Button
              text={t('CONTINUE_CLAIM')}
              onClick={() => {
                _rowClick();
              }}
            />
            <Button
              text={t('DELETE_CLAIM')}
              variant={ButtonVariant.Secondary}
              onClick={e => {
                e.preventDefault();
                setShowDelete(true);
              }}
            />
          </div>
          <GetHelp title={t('CLAIM_TAX_RELIEF_FOR_EXPENSES')} />
        </MainWrapper>
      )}
    </>
  );
}

export default withPageTracking(ChooseClaimService);
