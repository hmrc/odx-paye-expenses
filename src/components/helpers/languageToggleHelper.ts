import { i18n } from 'i18next';
import setPageTitle from './setPageTitleHelpers';
import dayjs from 'dayjs';
import C11nEnv from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';

const languageToggle = async (lang: string, i18nRef: i18n) => {
  const pCore = typeof window !== 'undefined' ? (window as any)?.PCore : undefined;
  if (pCore) {
    pCore.getEnvironmentInfo().setLocale(`${lang}_GB`);
  }
  sessionStorage.setItem('rsdk_locale', `${lang}_GB`);
  dayjs.locale(lang);
  i18nRef.changeLanguage(lang).then(() => {
    setPageTitle();
  });
};

const callLocalActionSilently = async (thePConn: C11nEnv, caseId?: string) => {
  const { invokeRestApi, invokeCustomRestApi, getCancelTokenSource, isRequestCanceled } = PCore.getRestClient();
  const cancelTokenSource = getCancelTokenSource();
  const currentLang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

  const LOCAL_ACTION_NAME = currentLang === 'en' ? 'SwitchLanguageToEnglish' : 'SwitchLanguageToWelsh';
  const caseID = caseId || thePConn?.getCaseInfo()?.getKey();
  const actionContext = thePConn.getContextName();

  try {
    const response = await invokeRestApi('caseWideActions', {
      queryPayload: {
        caseID,
        actionID: LOCAL_ACTION_NAME
      },
      // passing cancel token so that we can cancel the request using cancelTokenSource
      // @ts-ignore
      cancelTokenSource: cancelTokenSource.token
    });
    // get etag
    let updatedEtag = response.headers.etag;

    const response2 = await invokeCustomRestApi(
      `/api/application/v2/cases/${caseID}/actions/${LOCAL_ACTION_NAME}?excludeAdditionalActions=true&viewType=form`,
      {
        method: 'PATCH',
        headers: {
          'if-match': updatedEtag
        },
        withoutDefaultHeaders: false
      },
      actionContext
    );
    // get etag
    updatedEtag = (response2 as any).headers.etag;
    // update the etag in the case context
    PCore.getContainerUtils().updateCaseContextEtag(actionContext, updatedEtag);
  } catch (error) {
    // handle error
    if (isRequestCanceled(error)) {
      cancelTokenSource.cancel();
    }
  }
};

export default languageToggle;
export { callLocalActionSilently };
