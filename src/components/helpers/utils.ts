import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { getJourneyName } from './journeyRegistry';
import DOMPurify from 'dompurify';
import parse from 'html-react-parser';
import { CaseTypeConfig, DEFAULT_CASE_TYPE, JOURNEY_CONFIG } from './journeyConfig';

export const scrollToTop = () => {
  const position = document.getElementById('#main-content')?.offsetTop || 0;
  document.body.scrollTop = position;
  document.documentElement.scrollTop = position;
  document.body.focus();
};

export const GBdate = date => {
  const d = String(date).split('-');
  return d.length > 1 ? `${d[2]}/${d[1]}/${d[0]}` : date;
};

export const sanitizeAndParse = htmlString => {
  const cleanHTML = DOMPurify.sanitize(htmlString, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target']
  });
  return parse(cleanHTML);
};

export const checkErrorMsgs = (errorMsgs = [], fieldIdentity = '', fieldElement = '') => {
  return errorMsgs.find(element => element.message.fieldId === fieldIdentity || element.message.fieldId.startsWith(fieldElement));
};

export const getLocalizedValue = (value: string, ruleKey = 'GENERIC') => {
  return PCore.getLocaleUtils().getLocaleValue(value, ruleKey);
};

export const getServiceShutteredStatus = async (): Promise<boolean> => {
  interface ResponseType {
    data: { Shuttered: boolean };
  }
  try {
    const sdkConfig = await getSdkConfig();
    const urlConfig = new URL(
      `${sdkConfig.serverConfig.infinityRestServerUrl}/app/${sdkConfig.serverConfig.appAlias}/api/application/v2/data_views/D_ShutterLookup`
    ).href;

    const featureID = JOURNEY_CONFIG[getJourneyName()]?.shuttering?.featureID ?? 'Expense';

    const featureType = 'Service';

    const parameters = new URLSearchParams(`{FeatureID: ${featureID}, FeatureType: ${featureType}}`);

    const url = `${urlConfig}?dataViewParameters=${parameters}`;
    const { invokeCustomRestApi } = PCore.getRestClient();
    /* eslint-disable */
    return invokeCustomRestApi(
      url,
      {
        method: 'GET',
        body: undefined,
        headers: undefined,
        withoutDefaultHeaders: false
      },
      ''
    )
      .then((response: object) => {
        return (response as ResponseType).data.Shuttered;
      })
      .catch((error: Error) => {
        console.log(error);
        return false;
      });
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const getAskHmrcSubLink = () => {
  return JOURNEY_CONFIG[getJourneyName()]?.askHmrcSubLink;
};

export const isSingleEntity = (propReference: string, getPConnect) => {
  const containerName = getPConnect().getContainerName();
  const context = PCore.getContainerUtils().getActiveContainerItemContext(`${PCore.getConstants().APP.APP}/${containerName}`);

  const count = PCore.getStoreValue(propReference.split('[')[0], 'caseInfo.content', context)?.length;

  if (typeof count !== 'undefined' && count === 1) return true;
};

// This method will remove redundant string separated by seperatorexport
export const removeRedundantString = (redundantString: string, separator: string = '.') => {
  const list = redundantString.split(separator);
  const newList = [];
  let uniqueString = '';
  const emailPattern = new RegExp(/\S+@\S+\.\S+/);
  const checkEmail = emailPattern.test(redundantString);
  if (list.length > 0) {
    list.forEach(item => {
      if (!newList.includes(item.trim())) {
        newList.push(item);
      }
    });
    if (newList.length > 0) {
      newList.forEach(element => {
        uniqueString = uniqueString + (uniqueString.length > 0 ? '.' : '') + (element?.trim().match(/^[A-Za-z]/) ? ' ' : '') + element?.trim();
      });
    }
  }
  return uniqueString;
};

export const checkStatus = () => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
  const context = PCore.getContainerUtils().getActiveContainerItemName(`${containername}/workarea`);
  const status = PCore.getStoreValue('.pyStatusWork', 'caseInfo.content', context);
  return status;
};

export const getWorkareaContainerName = () => {
  const primaryContainer = PCore.getContainerUtils().getActiveContainerItemContext(`${PCore.getConstants().APP.APP}/primary`);
  const containerName = PCore.getContainerUtils().getActiveContainerItemName(`${primaryContainer}/workarea`);
  return containerName;
};

export const getCaseId = () => {
  const context = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
  return PCore.getStoreValue('.ID', 'caseInfo', context);
};

// formatDecimal is so that 1.05 becomes 1.05 and any numbers with zeros such as 1.00 become 1.
export const formatDecimal = (decimalAmount: string) => Number(decimalAmount) * 1;

export const getCurrentLanguage = () => sessionStorage.getItem('rsdk_locale').slice(0, 2).toLowerCase() || 'en';

export const getOrdinalSuffix = (num: number): string => {
  if (num <= 0) return `${num}`;

  const lastTwoDigits = num % 100; // Handle special cases like 11, 12, 13
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
    return 'TH';
  }

  const lastDigit = num % 10;
  switch (lastDigit) {
    case 1:
      return 'ST';
    case 2:
      return 'ND';
    case 3:
      return 'RD';
    default:
      return 'TH';
  }
};

export const getInitialCaseType = (journey?: string): CaseTypeConfig => {
  try {
    if (!journey) return DEFAULT_CASE_TYPE;

    const normalizedJourney = decodeURIComponent(journey).trim().toLowerCase();
    const journeyConfig = JOURNEY_CONFIG[normalizedJourney];

    return journeyConfig ?? DEFAULT_CASE_TYPE;
  } catch (error) {
    console.error(error);
    return DEFAULT_CASE_TYPE;
  }
};

export function focusOnElement(event: React.MouseEvent<HTMLAnchorElement>, selector: string) {
  event.preventDefault();

  const element = document.querySelector(selector);

  if (element instanceof HTMLElement) {
    element.setAttribute('tabindex', '-1');
    element.focus();
  }
}

export const handleErrorSummaryClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const hash = new URL(e.currentTarget.href).hash.slice(1);
  const target = hash ? document.getElementById(hash) : null;
  if (target) {
    const focusable = target.querySelector<HTMLElement>('input, select, textarea');
    if (focusable) {
      focusable.focus();
    } else {
      target.focus();
    }
  }
};
