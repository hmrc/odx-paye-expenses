import { formatDecimal, getLocalizedValue, getOrdinalSuffix, getServiceShutteredStatus, getInitialCaseType, focusOnElement, handleErrorSummaryClick } from './utils';
import { DEFAULT_CASE_TYPE, JOURNEY_CONFIG } from './journeyConfig';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { getJourneyName } from './journeyRegistry';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('./journeyRegistry', () => ({
  getJourneyName: jest.fn()
}));

describe('utils tests', () => {
  describe('formatDecimal method test', () => {
    test('formatDecimal returns 1.05 when we pass "1.05"', () => {
      expect(formatDecimal('1.05')).toBe(1.05);
    });

    test('formatDecimal returns 1 when we pass "1.00"', () => {
      expect(formatDecimal('1.00')).toBe(1);
    });
  });

  describe('Given getLocalizedValue method test', () => {
    beforeEach(() => {
      (global as any).PCore = {
        getLocaleUtils: jest.fn(() => ({
          getLocaleValue: jest.fn((value, ruleKey) => `localized-${value}-${ruleKey}`)
        }))
      };
    });

    describe('When getLocalizedValue is called with a value and ruleKey', () => {
      it('Then it should return the transformed locale value', () => {
        const result = getLocalizedValue('pyNote', 'GENERIC');
        expect(result).toBe('localized-pyNote-GENERIC');
      });
    });
  });

  describe('getOrdinalSuffix method test', () => {
    test('getOrdinalSuffix returns "0" when we pass 0', () => {
      expect(getOrdinalSuffix(0)).toBe('0');
    });

    test('getOrdinalSuffix returns ST when we pass 1', () => {
      expect(getOrdinalSuffix(1)).toBe('ST');
    });

    test('getOrdinalSuffix returns ND when we pass 2', () => {
      expect(getOrdinalSuffix(2)).toBe('ND');
    });

    test('getOrdinalSuffix returns RD when we pass 3', () => {
      expect(getOrdinalSuffix(3)).toBe('RD');
    });

    test('getOrdinalSuffix returns TH when we pass 4', () => {
      expect(getOrdinalSuffix(4)).toBe('TH');
    });

    test('getOrdinalSuffix returns TH when we pass 11', () => {
      expect(getOrdinalSuffix(11)).toBe('TH');
    });

    test('getOrdinalSuffix returns TH when we pass 12', () => {
      expect(getOrdinalSuffix(12)).toBe('TH');
    });

    test('getOrdinalSuffix returns TH when we pass 13', () => {
      expect(getOrdinalSuffix(13)).toBe('TH');
    });
  });

  describe('Given the getServiceShutteredStatus function is used', () => {
    let mockSdkConfig: { serverConfig: { infinityRestServerUrl: string; appAlias: string; }; };
    let mockRestClient: { invokeCustomRestApi: jest.Mock; };
    let invokeCustomRestApiMock: jest.Mock;

    beforeEach(() => {
      jest.clearAllMocks();
      mockSdkConfig = {
        serverConfig: {
          infinityRestServerUrl: 'http://localhost:8080',
          appAlias: 'expenses-app'
        }
      };

      invokeCustomRestApiMock = jest.fn();
      mockRestClient = {
        invokeCustomRestApi: invokeCustomRestApiMock
      };

      (global as any).PCore = {
        getRestClient: jest.fn(() => mockRestClient),
        getConstants: jest.fn(() => ({
          APP: {
            APP: 'app'
          }
        }))
      };

      (getSdkConfig as jest.Mock).mockResolvedValue(mockSdkConfig);
    });

    describe('When the service is shuttered', () => {
      beforeEach(() => {
        (getJourneyName as jest.Mock).mockReturnValue('flat-rate-expenses');
        invokeCustomRestApiMock.mockResolvedValue({
          data: { Shuttered: true }
        });
      });

      it('Then it should return true', async () => {
        const result = await getServiceShutteredStatus();

        expect(result).toBe(true);
      });

      it('Then it should invoke the API call', async () => {
        await getServiceShutteredStatus();

        expect(invokeCustomRestApiMock).toHaveBeenCalled();
      });
    });

    describe('When the service is not shuttered', () => {
      beforeEach(() => {
        (getJourneyName as jest.Mock).mockReturnValue('flat-rate-expenses');
        invokeCustomRestApiMock.mockResolvedValue({
          data: { Shuttered: false }
        });
      });

      it('Then it should return false', async () => {
        const result = await getServiceShutteredStatus();

        expect(result).toBe(false);
      });

      it('Then it should invoke the API call', async () => {
        await getServiceShutteredStatus();

        expect(invokeCustomRestApiMock).toHaveBeenCalled();
      });
    });

    describe('When the journey is fees-subscriptions', () => {
      beforeEach(() => {
        (getJourneyName as jest.Mock).mockReturnValue('fees-subscriptions');
        invokeCustomRestApiMock.mockResolvedValue({
          data: { Shuttered: false }
        });
      });

      it('Then it should use the correct featureID from JOURNEY_CONFIG', async () => {
        await getServiceShutteredStatus();

        const callArgs = invokeCustomRestApiMock.mock.calls[0];
        expect(callArgs[0]).toMatch(/PSUB/);
      });
    });

    describe('When the journey is not found in JOURNEY_CONFIG', () => {
      beforeEach(() => {
        (getJourneyName as jest.Mock).mockReturnValue('unknown-journey');
        invokeCustomRestApiMock.mockResolvedValue({
          data: { Shuttered: false }
        });
      });

      it('Then it should use the default featureID "Expense"', async () => {
        await getServiceShutteredStatus();

        const callArgs = invokeCustomRestApiMock.mock.calls[0];
        expect(callArgs[0]).toContain('Expense');
      });
    });

    describe('When the API call is successful', () => {
      beforeEach(() => {
        (getJourneyName as jest.Mock).mockReturnValue('flat-rate-expenses');
        invokeCustomRestApiMock.mockResolvedValue({
          data: { Shuttered: false }
        });
      });

      it('Then it should construct the correct API URL with parameters', async () => {
        await getServiceShutteredStatus();

        const callArgs = invokeCustomRestApiMock.mock.calls[0];
        const url = callArgs[0];

        expect(url).toContain('D_ShutterLookup');
        expect(url).toContain('dataViewParameters');
        expect(url).toContain('FeatureID');
        expect(url).toContain('FeatureType');
        expect(url).toContain('Service');
      });

      it('Then it should pass the correct parameters to invokeCustomRestApi', async () => {
        await getServiceShutteredStatus();

        const callArgs = invokeCustomRestApiMock.mock.calls[0];
        expect(callArgs[1]).toEqual({
          method: 'GET',
          body: undefined,
          headers: undefined,
          withoutDefaultHeaders: false
        });
        expect(callArgs[2]).toBe('');
      });
    });

    describe('When the API call rejects', () => {
      const mockError = new Error('API Error');

      beforeEach(() => {
        (getJourneyName as jest.Mock).mockReturnValue('flat-rate-expenses');
        invokeCustomRestApiMock.mockRejectedValue(mockError);
        jest.spyOn(console, 'log').mockImplementation();
      });

      it('Then it should return false', async () => {
        const result = await getServiceShutteredStatus();

        expect(result).toBe(false);
      });
    });

    describe('When getSdkConfig throws an error', () => {
      const mockError = new Error('SDK Config Error');

      beforeEach(() => {
        (getSdkConfig as jest.Mock).mockRejectedValue(mockError);
        jest.spyOn(console, 'log').mockImplementation();
      });

      it('Then it should return false', async () => {
        const result = await getServiceShutteredStatus();

        expect(result).toBe(false);
      });

      it('Then it should log the error to console', async () => {
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

        await getServiceShutteredStatus();

        expect(consoleLogSpy).toHaveBeenCalledWith(mockError);
        consoleLogSpy.mockRestore();
      });
    });

    describe('When an error occurs in the try block', () => {
      const mockError = new Error('Network Error');

      beforeEach(() => {
        (getSdkConfig as jest.Mock).mockRejectedValue(mockError);
        jest.spyOn(console, 'log').mockImplementation();
      });

      it('Then it should log the error to console', async () => {
        const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

        await getServiceShutteredStatus();

        expect(consoleLogSpy).toHaveBeenCalledWith(mockError);
        consoleLogSpy.mockRestore();
      });
    });

    describe('When getInitialCaseType is called', () => {
      const DEFAULT_CASE = {
        caseType: 'HMRC-Expense-Work-Claim',
        id: 'FRE'
      };

      describe('When journey is undefined', () => {
        it('Then it should return the default case type', () => {
          const result = getInitialCaseType();

          expect(result).toEqual(DEFAULT_CASE);
        });
      });

      describe('When journey is an empty string', () => {
        it('Then it should return the default case type', () => {
          const result = getInitialCaseType('');

          expect(result).toEqual(DEFAULT_CASE);
        });
      });

      describe('When journey is fees-subscriptions', () => {
        it('Then it should return the PSUB case type', () => {
          const result = getInitialCaseType('fees-subscriptions');

          expect(result).toMatchObject({
            caseType: 'HMRC-Expense-Work-ExpenseType-PSubs',
            id: 'PSUB'
          });
        });
      });

      describe('When journey is flat-rate-expenses', () => {
        it('Then it should return the FRE case type', () => {
          const result = getInitialCaseType('flat-rate-expenses');

          expect(result).toMatchObject({
            caseType: 'HMRC-Expense-Work-Claim',
            id: 'FRE'
          });
        });
      });

      describe('When journey is mileage', () => {
        it('Then it should return the Mileage case type', () => {
          const result = getInitialCaseType('mileage');

          expect(result).toMatchObject({
            caseType: 'HMRC-Expense-Work-ExpenseType-Mileage',
            id: 'MILEAGE'
          });
        });
      });

      describe('When journey is URL encoded', () => {
        it('Then it should decode and return the PSUB case type', () => {
          const result = getInitialCaseType('fees%2Dsubscriptions');

          expect(result).toMatchObject({
            caseType: 'HMRC-Expense-Work-ExpenseType-PSubs',
            id: 'PSUB'
          });
        });
      });

      describe('When journey contains extra spaces and uppercase letters', () => {
        it('Then it should normalize and return the PSUB case type', () => {
          const result = getInitialCaseType('  FEES-SUBSCRIPTIONS  ');

          expect(result).toMatchObject({
            caseType: 'HMRC-Expense-Work-ExpenseType-PSubs',
            id: 'PSUB'
          });
        });
      });

      describe('When journey is unknown', () => {
        it('Then it should return the default case type', () => {
          const result = getInitialCaseType('unknown-journey');

          expect(result).toEqual(DEFAULT_CASE);
          expect(Object.keys(result)).toEqual(['caseType', 'id']);
        });
      });

      describe('When journey configuration is missing a known journey entry', () => {
        it('Then it should still return the default case type', () => {
          expect(JOURNEY_CONFIG['unknown-journey']).toBeUndefined();
          const result = getInitialCaseType('unknown-journey');

          expect(result).toEqual(DEFAULT_CASE);
        });
      });

      describe('When decodeURIComponent throws an error', () => {
        beforeEach(() => {
          jest.spyOn(global, 'decodeURIComponent').mockImplementation(() => {
            throw new Error('URI malformed');
          });
        });

        afterEach(() => {
          jest.restoreAllMocks();
        });

        it('Then it should return the default case type', () => {
          const result = getInitialCaseType('%E0%A4%A');

          expect(result).toEqual(DEFAULT_CASE);
        });
      });
    });

    describe('Given the shared journey config exports function correctly', () => {
      it('Then DEFAULT_CASE_TYPE should be the expected default', () => {
        expect(DEFAULT_CASE_TYPE).toEqual({
          caseType: 'HMRC-Expense-Work-Claim',
          id: 'FRE'
        });
      });

      it('Then JOURNEY_CONFIG should contain the expected keys', () => {
        expect(Object.keys(JOURNEY_CONFIG)).toEqual(['fees-subscriptions', 'flat-rate-expenses', 'mileage']);
      });
    });

    describe('Given the focusOnElement function is used', () => {
      beforeEach(() => {
        jest.clearAllMocks();
        document.body.innerHTML = '';
      });

      describe('When the target element exists in the DOM', () => {
        beforeEach(() => {
          document.body.innerHTML = '<div id="target">content</div>';
        });

        it('Then it should set tabindex to -1 and call focus', () => {
          const el = document.getElementById('target') as HTMLElement;
          const focusSpy = jest.spyOn(el, 'focus');
          const event = { preventDefault: jest.fn() } as unknown as React.MouseEvent<HTMLAnchorElement>;

          focusOnElement(event, '#target');

          expect(event.preventDefault).toHaveBeenCalled();
          expect(el.getAttribute('tabindex')).toBe('-1');
          expect(focusSpy).toHaveBeenCalled();
          focusSpy.mockRestore();
        });
      });

      describe('When the target element does not exist in the DOM', () => {
        it('Then it should not throw and should still call preventDefault', () => {
          const event = { preventDefault: jest.fn() } as unknown as React.MouseEvent<HTMLAnchorElement>;

          expect(() => focusOnElement(event, '#nope')).not.toThrow();
          expect(event.preventDefault).toHaveBeenCalled();
        });
      });
    });
  });

  describe('Given the handleErrorSummaryClick function is used', () => {
    beforeEach(() => {
      jest.clearAllMocks();
      document.body.innerHTML = '';
    });

    describe('When the target element contains an input element', () => {
      it('Then it should prevent the default action and focus the input element', () => {
        document.body.innerHTML = `
        <div id="username">
          <input />
        </div>
      `;

        const input = document.querySelector('input') as HTMLInputElement;
        const focusSpy = jest.spyOn(input, 'focus');

        const event = {
          preventDefault: jest.fn(),
          currentTarget: {
            href: 'http://localhost#username'
          }
        } as unknown as React.MouseEvent<HTMLAnchorElement>;

        handleErrorSummaryClick(event);

        expect(event.preventDefault).toHaveBeenCalled();
        expect(focusSpy).toHaveBeenCalled();

        focusSpy.mockRestore();
      });
    });

    describe('When the target element does not contain an input element', () => {
      it('Then it should focus the target element', () => {
        document.body.innerHTML = `
        <div id="error" tabindex="-1"></div>
      `;

        const target = document.getElementById('error') as HTMLElement;
        const focusSpy = jest.spyOn(target, 'focus');

        const event = {
          preventDefault: jest.fn(),
          currentTarget: {
            href: 'http://localhost#error'
          }
        } as unknown as React.MouseEvent<HTMLAnchorElement>;

        handleErrorSummaryClick(event);

        expect(event.preventDefault).toHaveBeenCalled();
        expect(focusSpy).toHaveBeenCalled();

        focusSpy.mockRestore();
      });
    });

    describe('When the target element does not exist in the DOM', () => {
      it('Then it should not throw an error and should still call preventDefault', () => {
        const event = {
          preventDefault: jest.fn(),
          currentTarget: {
            href: 'http://localhost#missing'
          }
        } as unknown as React.MouseEvent<HTMLAnchorElement>;

        expect(() => handleErrorSummaryClick(event)).not.toThrow();
        expect(event.preventDefault).toHaveBeenCalled();
      });
    });
  });
});
