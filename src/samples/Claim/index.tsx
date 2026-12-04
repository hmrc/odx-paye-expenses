// @ts-nocheck - TypeScript type checking to be added soon
import React, { FunctionComponent, useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { AnalyticsConfigProvider, AnalyticsPayload } from 'hmrc-odx-features-and-functions';
import AppHeader from '../../components/AppComponents/AppHeader';
import AppFooter from '../../components/AppComponents/AppFooter';
import { initTimeout, staySignedIn } from 'hmrc-dxapi-components-package';
import setPageTitle, { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';
import ShutterServicePage from '../../components/AppComponents/ShutterServicePage';
import useHMRCExternalLinks from '../../components/helpers/hooks/HMRCExternalLinks';
import { getCaseId, getInitialCaseType, CaseTypeConfig, getLocalizedValue, checkStatus } from '../../components/helpers/utils';
import RegistrationAgeRestrictionInfo from './RegistrationAgeRestrictionInfo';
import AfterAuthorizationScreen from '../../components/AppComponents/AfterAuthorizatonStatus';
import ApiServiceNotAvailable from '../../components/AppComponents/ApiErrorServiceNotAvailable';
import { setJourneyName } from '../../components/helpers/journeyRegistry';
import SummaryPage from '../../components/AppComponents/SummaryPage';
import { callClientActionDataPage } from '../eventTrackingConfig';
import ChooseClaimService from '../Claim/ChooseClaimService';
import NoSavedClaimPageTemplate from './NoSavedClaimPageTemplate';
import { getScreenConfigs } from './ScreenConfig';
import onAppLogout from '../../components/helpers/onAppLogout';
import { NotificationBanner, NotificationBannerTypes, PageTemplate } from 'hmrc-gds-react-components';
import { useStartMashup } from '../../reuseables/PegaSetup';

interface PSubClaimData {
  pyStatusWork: string;
  pyDocumentTitle: string;
  pyNote: string;
  NextStep: string;
}

interface InProgressPSubResponse {
  resultCount: number;
  data: PSubClaimData[];
}

interface ExperimentValueResponse {
  Result?: boolean;
}

const enum PSubNextStep {
  TAX_YEAR_CHANGE = 'NEW CLAIM - TAX Year Change',
  NO_ACTION_SLA = 'ELIGIBILITY CHECK- NO ACTION SLA',
  NO_DOCUMENTS = 'ELIGIBILITY CHECK- NO DOCUMENTS',
  NO_ACTIVE = 'ELIGIBILITY CHECK- NO ACTIVE',
  NO_CLAIM_FOUND = 'ELIGIBILITY CHECK- NO CLAIM FOUND',
  EXPIRED_CLAIM = 'ELIGIBILITY ALREADY CHECKED- EXPIRED CLAIM',
  EXPIRED_EVIDENCE_UPLOAD = 'ELIGIBILITY ALREADY CHECKED- EXPIRED EVIDENCE UPLOAD'
}

const Claim: FunctionComponent<any> = () => {
  const { journey } = useParams<{ journey: string }>();
  const [bShowResolutionScreen, setShowResolutionScreen] = useState(false);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [showPortalBanner, setShowPortalBanner] = useState(false);
  const [showAgeRestrictionInfo, setshowAgeRestrictionInfo] = useState(false);
  const [showPsubInProgressClaimScreen, setShowPsubInProgressClaimScreen] = useState(false);
  const [showPsubInProgressTaxYearChangeScreen, setShowPsubInProgressTaxYearChangeScreen] = useState(false);
  const [showPsub30DaySLAClaimExpiredScreen, setShowPsub30DaySLAClaimExpiredScreen] = useState(false);
  const [showPsub30DaySLANoUploadScreen, setShowPsub30DaySLANoUploadScreen] = useState(false);
  const [showPsub30DaySLANotStartedClaimScreen, setShowPsub30DaySLANotStartedClaimScreen] = useState(false);
  const [showCLaimAlreadyCheckedScreen, setShowCLaimAlreadyCheckedScreen] = useState(false);
  const [showExpiredEvidenceUploadScreen, setShowExpiredEvidenceUploadScreen] = useState(false);
  const [noClaimFound, setNoClaimFound] = useState(false);
  const [pSubInprogressClaimData, setPSubInprogressClaimData] = useState({});
  const [caseConfig, setCaseConfig] = useState<CaseTypeConfig>(() => getInitialCaseType(journey));
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [labelText, setLabelText] = useState<string | null>(null);
  const [hasMainContent, setHasMainContent] = useState(false);
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const urlSkipContent = `${window.location.pathname}#main-content`;
  const { t } = useTranslation();
  const serviceName = t('CLAIM_TAX_RELIEF_FOR_EXPENSES');
  const {
    showPega: bShowPega,
    setShowPega,
    serviceNotAvailable,
    setServiceNotAvailable,
    shutterServicePage,
    caseId: mashupCaseId,
    showResolutionPage: mashupShowResolutionPage,
    assignmentCancelled,
    setAssignmentCancelled,
    assignmentPConnect,
    rootProps,
    authorizationStatus,
    pCoreReady
  } = useStartMashup({ appBacklinkProps: {}, serviceName, appNameHeader: serviceName });
  const [pConn, setPConn] = useState<any>(null);
  const resolutionRequests = useRef(new Set<string>());

  useEffect(() => {
    if (assignmentPConnect) {
      setPConn(assignmentPConnect);
    }
  }, [assignmentPConnect]);

  const { eligibilityCheckURL } = useHMRCExternalLinks();
  // Set `caseType` based on the `journey` route param
  useEffect(() => {
    setCaseConfig(getInitialCaseType(journey));
  }, [journey]);

  // If the user has an assignmentID in sessionStorage, but the case type is not FRE, remove the assignmentID from sessionStorage
  useEffect(() => {
    const assignmentID = sessionStorage.getItem('assignmentID');

    if (assignmentID && caseConfig.id !== 'FRE') {
      sessionStorage.removeItem('assignmentID');
      sessionStorage.removeItem('completedCaseId');
    }
  }, [caseConfig.id]);

  let startingFields = {};
  startingFields = {
    NotificationLanguage: lang
  };

  function resetAppDisplay() {
    setShowPortalBanner(false);
    setShowResolutionScreen(false);
    setShowPega(false);
    setshowAgeRestrictionInfo(false);
  }

  function displayPega() {
    resetAppDisplay();
    setShowPega(true);
  }

  function displayUserPortal() {
    resetAppDisplay();
  }

  function displayServiceNotAvailable() {
    setServiceNotAvailable(true);
  }

  function getResolutionContent(caseIdParam?: string) {
    const caseId = caseIdParam || getCaseId();
    if (!caseId) {
      console.error('No caseId available for summary page');
      return;
    }
    if (resolutionRequests.current.has(caseId)) return;
    resolutionRequests.current.add(caseId);

    getSdkConfig().then(config => {
      PCore.getRestClient()
        .invokeCustomRestApi(
          `${config.serverConfig.infinityRestServerUrl}/api/application/v2/cases/${caseId}?pageName=SubmissionSummary`,
          {
            method: 'GET',
            body: undefined,
            headers: undefined,
            withoutDefaultHeaders: false
          },
          ''
        )
        .then(response => {
          PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'summarypageLanguageChange');

          const summaryData: any[] = (response as any).data.data.caseInfo.content.ScreenContent.LocalisedContent;
          const currentLang = sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toUpperCase() || 'EN';

          setSummaryPageContent(summaryData.find(data => data.Language === currentLang));

          PCore.getPubSubUtils().subscribe(
            'languageToggleTriggered',
            payload => {
              const language = payload?.language || sessionStorage.getItem('rsdk_locale')?.slice(0, 2) || 'en';
              setSummaryPageContent(summaryData.find(data => data.Language === language.toUpperCase()));
            },
            'summarypageLanguageChange'
          );
          resetAppDisplay();
          setShowResolutionScreen(true);
        })
        .catch(() => {
          return false;
        });
    });
  }

  function assignmentFinished() {
    const completedCaseId = getCaseId() || mashupCaseId;
    if (completedCaseId) {
      sessionStorage.setItem('completedCaseId', completedCaseId);
    }
    setSummaryPageContent({
      content: null,
      title: null,
      banner: null
    });

    setShowPega(false);

    getResolutionContent(completedCaseId);
  }

  useEffect(() => {
    if (!mashupShowResolutionPage || !mashupCaseId) return;
    getResolutionContent(mashupCaseId);
  }, [mashupShowResolutionPage, mashupCaseId]);

  registerServiceName(serviceName);
  setJourneyName(journey);

  useEffect(() => {
    setPageTitle();
    setHasMainContent(!!document.querySelector('#main-content'));
  }, [showPortalBanner, bShowPega, bShowResolutionScreen, serviceName, t]);

  function closeContainer() {
    displayUserPortal();
  }

  const fetchInProgressCases = async () => {
    const ExpenseType = caseConfig.id === 'PSUB' ? 'PSub' : 'Mileage';
    const userId = PCore.getEnvironmentInfo().getOperatorIdentifier();
    const options = { invalidateCache: true };
    const resp = await PCore.getDataPageUtils()
      // @ts-ignore
      .getDataAsync('D_InProgressExpensesByCitizen', 'root', { UserID: userId, ExpenseType: ExpenseType }, {}, {}, options);
    return resp;
  };

  function returnToPortal() {
    setShowPega(false);
    setShowPortalBanner(true);
    setShowPsubInProgressClaimScreen(true);
  }

  const handleStartReg = async (isStartNewClaim?: boolean = false) => {
    const pyAssignmentID = sessionStorage.getItem('assignmentID');
    const completedCaseId = sessionStorage.getItem('completedCaseId');

    if (caseConfig.id === 'FRE' && completedCaseId && !pyAssignmentID) {
      getResolutionContent(completedCaseId);
      return;
    }
    if (bShowPega === true && !isStartNewClaim) {
      return;
    }
    if (caseConfig.id === 'PSUB' || caseConfig.id === 'MILEAGE') {
      const inProgressPSubData = (await fetchInProgressCases()) as InProgressPSubResponse;
      if (inProgressPSubData.resultCount !== 0 && inProgressPSubData.data?.[0]?.NextStep !== PSubNextStep.NO_CLAIM_FOUND && !isStartNewClaim) {
        setNoClaimFound(false);
        setPSubInprogressClaimData(inProgressPSubData);
        const nextStep = inProgressPSubData?.data?.[0]?.NextStep;
        switch (nextStep) {
          case PSubNextStep.TAX_YEAR_CHANGE:
            setShowPsubInProgressTaxYearChangeScreen(true);
            break;
          case PSubNextStep.NO_ACTION_SLA:
            setShowPsub30DaySLAClaimExpiredScreen(true);
            break;
          case PSubNextStep.NO_DOCUMENTS:
            setShowPsub30DaySLANoUploadScreen(true);
            break;
          case PSubNextStep.NO_ACTIVE:
            setShowPsub30DaySLANotStartedClaimScreen(true);
            break;
          case PSubNextStep.EXPIRED_CLAIM:
            setShowCLaimAlreadyCheckedScreen(true);
            break;
          case PSubNextStep.EXPIRED_EVIDENCE_UPLOAD:
            setShowExpiredEvidenceUploadScreen(true);
            break;
          default:
            setShowPsubInProgressClaimScreen(true);
            setShowPortalBanner(true);
        }
        return;
      } else {
        setNoClaimFound(true);
      }
    }

    const hasAssignmentId = pyAssignmentID?.trim() && !['undefined', 'null'].includes(pyAssignmentID.trim());
    if (caseConfig.id === 'FRE' && hasAssignmentId) {
      try {
        await PCore.getMashupApi().openAssignment(pyAssignmentID);

        sessionStorage.removeItem('completedCaseId');

        scrollToTop();
      } catch (err) {
        console.error('Error opening assignment:', err);
      } finally {
        // Clear stored assignment ID regardless of recovery outcome
        sessionStorage.removeItem('assignmentID');
      }
    } else {
      await PCore.getMashupApi().createCase(caseConfig.caseType, PCore.getConstants().APP.APP, {
        startingFields
      });
    }
    // Show Pega only after recovery/create completes
    setShowPega(true);
  };

  useEffect(() => {
    if (!assignmentCancelled) return;

    cancelAssignment();
    setAssignmentCancelled(false);
  }, [assignmentCancelled]);

  function cancelAssignment() {
    const containerid = PCore.getContainerUtils().getActiveContainerItemContext('app/primary');
    if (caseConfig.id === 'PSUB' || caseConfig.id === 'MILEAGE') {
      handleStartReg();
      setShowPega(true);
      setShowPortalBanner(true);
    }
    if (containerid) PCore.getContainerUtils().closeContainerItem(containerid, { skipDirtyCheck: true });
  }

  async function customAssignmentFinished() {
    try {
      const sdkConfig = await getSdkConfig();
      if (sdkConfig.showResolutionStatuses?.includes(checkStatus())) {
        assignmentFinished();
      }
    } catch (error) {
      console.error('Error in customAssignmentFinished:', error);
    }
  }

  function establishPCoreSubscriptions() {
    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING,
      () => {
        assignmentFinished();
      },
      'assignmentFinished'
    );
    PCore.getPubSubUtils().subscribe(
      'assignmentFinished',
      () => {
        const assignmentFinishedFlag = sessionStorage.getItem('assignmentFinishedFlag');
        if (assignmentFinishedFlag !== 'true') {
          setShowPortalBanner(false);
          setShowPega(false);
          const containername = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
          const context = PCore.getContainerUtils().getActiveContainerItemName(`${containername}/workarea`);
          const status = PCore.getStoreValue('.pyStatusWork', 'caseInfo.content', context);

          if (status === 'Resolved-Discarded') {
            displayServiceNotAvailable();
            PCore.getContainerUtils().closeContainerItem(context);
            sessionStorage.setItem('assignmentFinishedFlag', 'true');
            PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING, 'assignmentFinished');
          }
        }
      },
      'assignmentFinished'
    );
    // Removed: EVENT_CANCEL and CREATE_STAGE_SAVED subscriptions are moved to useStartMashup hook
    // cancelAssignment() is now triggered via assignmentCancelled useEffect

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
      () => {
        closeContainer();
      },
      'closeContainer'
    );

    PCore?.getPubSubUtils().subscribe(
      'CUSTOM_EVENT_BACK',
      () => {
        returnToPortal();
      },
      'CUSTOM_EVENT_BACK'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_OPENED,
      () => {
        displayPega();
        setTimeout(() => {
          PCore.getPubSubUtils().publish('callLocalActionSilently', {});
        }, 1000);
      },
      'continueAssignment'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_CREATED,
      () => {
        displayPega();
      },
      'continueCase'
    );
    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_OPENED,
      () => {
        displayPega();
      },
      'continueCase'
    );

    PCore.getPubSubUtils().subscribe('CustomAssignmentFinished', customAssignmentFinished);
  }

  const publishAnalyticsEventToPega = useCallback(async (payload: AnalyticsPayload) => {
    callClientActionDataPage(payload);
  }, []);

  useEffect(() => {
    if (!pCoreReady || !Object.keys(rootProps).length) return;
    //Authorization check handles in Pegasetup
    if (authorizationStatus) return;
    const initializeClaim = async () => {
      if (caseConfig.id === 'PSUB') {
        const sdkConfig = await getSdkConfig();
        try {
          const redirectToPsubs: ExperimentValueResponse = await PCore.getDataPageUtils().getPageDataAsync('D_ExperimentValue', 'root', {
            Experiment: 'PAYE_Expenses_PSUBs'
          });
          if (!redirectToPsubs?.Result) {
            window.location.href = sdkConfig.routingConfig.iFormURL;
            return;
          }
        } catch {
          setServiceNotAvailable(true);
          return;
        }
      }

      establishPCoreSubscriptions();
      // Announce a localized loading title during startup so screen readers receive
      // a Welsh loading-state update before the final page heading is rendered.
      const loadingTitle = `${t('LOADING')} - ${t('CLAIM_TAX_RELIEF_FOR_EXPENSES')} - GOV.UK`;

      document.title = loadingTitle;

      const titleAlert = document.getElementById('titleAlert');
      if (titleAlert) {
        titleAlert.textContent = loadingTitle;
      }

      const sdkConfig = await getSdkConfig();
      PCore.getStore().subscribe(() => {
        staySignedIn(setShowTimeoutModal);
      });
      initTimeout(sdkConfig.timeoutConfig.secondsTilWarning, sdkConfig.timeoutConfig.secondsTilLogout, setShowTimeoutModal, () =>
        onAppLogout('logout')
      );
      await handleStartReg();
      PCore.getPubSubUtils().publish('CustomAssignmentFinished');
    };

    initializeClaim().catch(() => setServiceNotAvailable(true));
  }, [pCoreReady, rootProps, caseConfig.id, authorizationStatus]);

  // One time (initialization) subscriptions and related unsubscribe
  useEffect(() => {
    // Subscriptions can't be done until onPCoreReady.
    // So we subscribe there. But unsubscribe when this
    // component is unmounted (in function returned from this effect)
    return function cleanupSubscriptions() {
      PCore?.getPubSubUtils().unsubscribe('CUSTOM_EVENT_BACK', 'CUSTOM_EVENT_BACK');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL, 'cancelAssignment');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.ASSIGNMENT_OPENED, 'continueAssignment');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_OPENED, 'continueCase');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED, 'savedCase');
      PCore?.getPubSubUtils().unsubscribe('closeContainer');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING, 'assignmentFinished');
      PCore?.getPubSubUtils().unsubscribe('CustomAssignmentFinished');
    };
  }, []);

  useEffect(() => {
    if (Object.keys(rootProps).length && pSubInprogressClaimData?.data?.[0]) {
      const claimData = pSubInprogressClaimData.data[0];
      setBannerText(getLocalizedValue(claimData.pyNote));
      setLabelText(getLocalizedValue(claimData.pyLabel));
    }
  }, [rootProps, pSubInprogressClaimData, lang]);

  function handleSignout(e?) {
    e.preventDefault();
    onAppLogout('feedback');
  }

  const handleStartEligibilityCheck = () => {
    // Navigate to eligibility checker screen
    window.location.href = eligibilityCheckURL;
  };

  const continueJourneyPageTitle = pSubInprogressClaimData?.data?.[0]?.pyDocumentTitle;

  const activeScreen = getScreenConfigs({
    showPsubInProgressTaxYearChangeScreen,
    showPsub30DaySLAClaimExpiredScreen,
    showPsub30DaySLANoUploadScreen,
    showPsub30DaySLANotStartedClaimScreen,
    showCLaimAlreadyCheckedScreen,
    showExpiredEvidenceUploadScreen
  }).find(screen => screen.show);
  // Show Header and Footer only when the app is ready:
  // - pConn: Pega is active and an assignment is open
  // - bShowResolutionScreen: assignment completed and pConn is null and summary page is showing
  const showHeaderFooter = Boolean(pConn || bShowResolutionScreen);

  const renderContent = () => {
    if (serviceNotAvailable) {
      return <ApiServiceNotAvailable />;
    } else if (shutterServicePage) {
      return <ShutterServicePage />;
    } else if (authorizationStatus) {
      return <AfterAuthorizationScreen authStatus={authorizationStatus} />;
    } else if (showAgeRestrictionInfo) {
      return <RegistrationAgeRestrictionInfo />;
    } else if (bShowResolutionScreen) {
      return (
        <SummaryPage
          summaryContent={summaryPageContent?.Content}
          summaryTitle={summaryPageContent?.Title}
          summaryBanner={summaryPageContent?.Banner}
        />
      );
    } else {
      return (
        <>
          <div id='pega-part-of-page'>
            <div id='pega-root' style={{ display: bShowPega ? 'block' : 'none' }}></div>
          </div>
          <AnalyticsConfigProvider apiCallback={publishAnalyticsEventToPega}>
            <div className='govuk-main-wrapper'>
              {showPortalBanner && !noClaimFound && (
                <>
                  {showPsubInProgressClaimScreen && pConn && pSubInprogressClaimData?.data?.[0] && (
                    <>
                      <NotificationBanner type={NotificationBannerTypes.neutral} header={t('NOTIFICATION_BANNER_HEADER')}>
                        <p className='govuk-notification-banner__heading'>{bannerText}</p>
                      </NotificationBanner>
                      <ChooseClaimService
                        setShowPega={setShowPega}
                        setShowPsubInProgressClaimScreen={setShowPsubInProgressClaimScreen}
                        thePConn={pConn}
                        claimData={pSubInprogressClaimData}
                        pageName={continueJourneyPageTitle}
                        labelText={labelText}
                        handleStartReg={handleStartReg}
                      />
                    </>
                  )}
                </>
              )}
              <>
                {activeScreen && (
                  <NoSavedClaimPageTemplate
                    {...activeScreen}
                    noClaimButtonOnClick={() => {
                      if (activeScreen.startNewClaim) {
                        setShowCLaimAlreadyCheckedScreen(false);
                        setShowExpiredEvidenceUploadScreen(false);
                        handleStartReg(true);
                      } else {
                        handleStartEligibilityCheck();
                      }
                    }}
                    pageName={continueJourneyPageTitle}
                  />
                )}
              </>
            </div>
          </AnalyticsConfigProvider>
        </>
      );
    }
  };
  return (
    <PageTemplate.Root>
      {hasMainContent && <PageTemplate.SkipLink href={urlSkipContent}>{t('SKIP_TO_MAIN')}</PageTemplate.SkipLink>}
      <TimeoutPopup
        isOpen={showTimeoutModal}
        staySignedinHandler={() => {
          setShowTimeoutModal(false);
          staySignedIn(setShowTimeoutModal);
        }}
        signoutHandler={() => onAppLogout('feedback')}
        autoSignoutHandler={() => onAppLogout('logout')}
      />
      {showHeaderFooter && (
        <AppHeader handleSignout={handleSignout} appname={t('CLAIM_TAX_RELIEF_FOR_EXPENSES')} hasLanguageToggle isPegaApp={bShowPega} />
      )}
      <PageTemplate.WidthContainer>{renderContent()}</PageTemplate.WidthContainer>
      {showHeaderFooter && <AppFooter />}
    </PageTemplate.Root>
  );
};

export default Claim;
