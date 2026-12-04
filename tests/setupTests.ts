import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import 'jest-fetch-mock';
import { TextDecoder, TextEncoder } from 'util';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEN from '../assets/i18n/en.json';
import translationCY from '../assets/i18n/cy.json';

i18n.use(initReactI18next).init({
  lng: 'en',
  resources: {
    en: {
      translation: translationEN
    },
    cy: {
      translation: translationCY
    }
  },
  fallbackLng: 'en',
  debug: false
});

export default i18n;

global.TextDecoder = TextDecoder;
global.TextEncoder = TextEncoder;

configure({ testIdAttribute: 'data-test-id' });

// Provide a global fetch mock for node environment tests so packages that
// fetch `sdk-config.json` (e.g. hmrc-dxapi-components-package) don't fail
// with "Only absolute URLs are supported" when they use relative URLs.
(global as any).fetch = (input: RequestInfo) => {
  const url = typeof input === 'string' ? input : (input as any).url || '';
  if (url.includes('sdk-config.json')) {
    return Promise.resolve({
      ok: true,
      json: async () => ({
        serverConfig: { infinityRestServerUrl: 'http://localhost', appAlias: 'app' }
      })
    } as Response);
  }

  // Default mock response for other fetch calls
  return Promise.resolve({ ok: true, json: async () => ({}) } as Response);
};
