import { t } from 'i18next';

/*
  Sets page title as: <<pageHeading>> - <<serviceName>> - GOV.UK
  Handles multiple H1 polling during page transitions
  Uses aria-live for navigation, browser auto-announcement for initial load
*/

let serviceName = '';
let previousTitle = '';
let isFirstLoad = true;
const useLiveRegion = true; // use aria-live after initial load to announce SPA navigations

export default function setPageTitle(errorProperty = false, skipInterval = false) {
  // Poll for single valid H1 during page transitions (max 2 seconds)
  if (
    !skipInterval &&
    (document.getElementsByTagName('h1').length > 1 ||
      document.getElementsByTagName('h1')[0] === undefined ||
      !document.getElementsByTagName('h1')[0]?.innerText?.trim())
  ) {
    let attempts = 0;
    const maxAttempts = 10;
    const setPageTitleInterval = setInterval(() => {
      attempts += 1;
      const h1Elements = document.getElementsByTagName('h1');
      const hasValidH1 = h1Elements.length === 1 && h1Elements[0]?.innerText?.trim();

      if (hasValidH1 || attempts >= maxAttempts) {
        clearInterval(setPageTitleInterval);
        setPageTitle(errorProperty, true);
      }
    }, 200);
    return;
  }

  const h1Elements = document.getElementsByTagName('h1');
  const pageHeading = h1Elements[0]?.innerText?.trim() || '';

  const errorPrefix = errorProperty ? `${t('ERROR')}: ` : '';
  const title = pageHeading
    ? `${errorPrefix}${pageHeading} - ${serviceName} - GOV.UK`
    : `${errorPrefix}${serviceName} - GOV.UK`;

  // If we do not yet have a real page heading, wait; avoids double announcement from interim titles
  if (!pageHeading) {
    return;
  }

  const titleChanged = previousTitle !== title;

  if (!titleChanged) {
    return;
  }

  document.title = title;
  previousTitle = title;

  // Skip aria-live if disabled
  if (!useLiveRegion) {
    return;
  }

  // Use aria-live for all page changes (first load uses polite + longer delay to avoid double-read)
  let announcer = document.getElementById('page-change-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'page-change-announcer';
    announcer.className = 'govuk-visually-hidden';
    announcer.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcer);
  }

  const liveMode = isFirstLoad ? 'polite' : 'assertive';
  const delay = isFirstLoad ? 300 : 150;
  announcer.setAttribute('aria-live', liveMode);

  if (isFirstLoad) {
    isFirstLoad = false;
  }

  announcer.textContent = '';
  setTimeout(() => {
    announcer.textContent = title;
  }, delay);
}

function registerServiceName(name) {
  serviceName = name;
}
export { registerServiceName };
