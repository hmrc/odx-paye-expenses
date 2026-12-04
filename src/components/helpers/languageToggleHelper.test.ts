import { callLocalActionSilently } from './languageToggleHelper';
import C11nEnv from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';

describe('Given the callLocalActionSilently function is used', () => {
  let mockThePConn: Partial<C11nEnv>;
  let invokeRestApiMock: jest.Mock;
  let invokeCustomRestApiMock: jest.Mock;
  let getCancelTokenSourceMock: jest.Mock;
  let isRequestCanceledMock: jest.Mock;
  let mockCancelTokenSource: { token: string; cancel: jest.Mock };
  let updateCaseContextEtagMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup mock cancel token source
    mockCancelTokenSource = {
      token: 'mock-cancel-token',
      cancel: jest.fn()
    };

    // Setup mock rest client
    invokeRestApiMock = jest.fn();
    invokeCustomRestApiMock = jest.fn();
    getCancelTokenSourceMock = jest.fn().mockReturnValue(mockCancelTokenSource);
    isRequestCanceledMock = jest.fn().mockReturnValue(false);
    updateCaseContextEtagMock = jest.fn();

    // Setup mock PConn
    mockThePConn = {
      getCaseInfo: jest.fn().mockReturnValue({
        getKey: jest.fn().mockReturnValue('case-123')
      }),
      getContextName: jest.fn().mockReturnValue('context-name')
    };

    // Setup global PCore mock
    (global as any).PCore = {
      getRestClient: jest.fn(() => ({
        invokeRestApi: invokeRestApiMock,
        invokeCustomRestApi: invokeCustomRestApiMock,
        getCancelTokenSource: getCancelTokenSourceMock,
        isRequestCanceled: isRequestCanceledMock
      })),
      getContainerUtils: jest.fn(() => ({
        updateCaseContextEtag: updateCaseContextEtagMock
      }))
    };

    // Setup sessionStorage mock
    Object.defineProperty(window, 'sessionStorage', {
      value: {
        getItem: jest.fn().mockReturnValue('en_GB'),
        setItem: jest.fn(),
        clear: jest.fn(),
        removeItem: jest.fn(),
        length: 0,
        key: jest.fn()
      },
      writable: true
    });
  });

  describe('When the API calls are successful with English language', () => {
    beforeEach(() => {
      sessionStorage.getItem = jest.fn().mockReturnValue('en_GB');

      invokeRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-1'
        }
      });

      invokeCustomRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-2'
        }
      });
    });

    it('Then it should call invokeRestApi with correct parameters', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(invokeRestApiMock).toHaveBeenCalledWith('caseWideActions', {
        queryPayload: {
          caseID: 'case-123',
          actionID: 'SwitchLanguageToEnglish'
        },
        cancelTokenSource: 'mock-cancel-token'
      });
    });

    it('Then it should call invokeCustomRestApi with correct parameters', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');


      expect(invokeCustomRestApiMock).toHaveBeenCalledWith(
        '/api/application/v2/cases/case-123/actions/SwitchLanguageToEnglish?excludeAdditionalActions=true&viewType=form',
        {
          method: 'PATCH',
          headers: {
            'if-match': 'etag-version-1'
          },
          withoutDefaultHeaders: false
        },
        'context-name'
      );

    });

    it('Then it should update the case context etag', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(updateCaseContextEtagMock).toHaveBeenCalledWith('context-name', 'etag-version-2');
    });
  });

  describe('When the API calls are successful with Welsh language', () => {
    beforeEach(() => {
      sessionStorage.getItem = jest.fn().mockReturnValue('cy_GB');

      invokeRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-1'
        }
      });

      invokeCustomRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-2'
        }
      });
    });

    it('Then it should call invokeRestApi with Welsh language action', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(invokeRestApiMock).toHaveBeenCalledWith('caseWideActions', {
        queryPayload: {
          caseID: 'case-123',
          actionID: 'SwitchLanguageToWelsh'
        },
        cancelTokenSource: 'mock-cancel-token'
      });
    });

    it('Then it should call invokeCustomRestApi with Welsh language action', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(invokeCustomRestApiMock).toHaveBeenCalledWith(
        '/api/application/v2/cases/case-123/actions/SwitchLanguageToWelsh?excludeAdditionalActions=true&viewType=form',
        {
          method: 'PATCH',
          "withoutDefaultHeaders": false,
          headers: {
            'if-match': 'etag-version-1'
          }
        },
        'context-name'
      );
    });
  });

  describe('When caseId is not provided', () => {
    beforeEach(() => {
      invokeRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-1'
        }
      });

      invokeCustomRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-2'
        }
      });
    });

    it('Then it should use caseId from thePConn.getCaseInfo()', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv);

      expect(invokeRestApiMock).toHaveBeenCalledWith('caseWideActions', {
        queryPayload: {
          caseID: 'case-123',
          actionID: 'SwitchLanguageToEnglish'
        },
        cancelTokenSource: 'mock-cancel-token'
      });
    });
  });

  describe('When invokeRestApi throws an error', () => {
    beforeEach(() => {
      invokeRestApiMock.mockRejectedValue(new Error('API Error'));
      isRequestCanceledMock.mockReturnValue(false);
    });

    it('Then it should not throw and error should be caught', async () => {
      await expect(callLocalActionSilently(mockThePConn as C11nEnv, 'case-123')).resolves.not.toThrow();
    });

    it('Then it should not call invokeCustomRestApi', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(invokeCustomRestApiMock).not.toHaveBeenCalled();
    });
  });

  describe('When the request is canceled', () => {
    beforeEach(() => {
      const cancelError = new Error('Request canceled');
      invokeRestApiMock.mockRejectedValue(cancelError);
      isRequestCanceledMock.mockReturnValue(true);
    });

    it('Then it should call isRequestCanceled to check if error is a cancellation', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(isRequestCanceledMock).toHaveBeenCalled();
    });

    it('Then it should cancel the token source', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(mockCancelTokenSource.cancel).toHaveBeenCalled();
    });
  });

  describe('When sessionStorage locale is not set', () => {
    beforeEach(() => {
      sessionStorage.getItem = jest.fn().mockReturnValue(null);

      invokeRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-1'
        }
      });

      invokeCustomRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-2'
        }
      });
    });

    it('Then it should default to English language', async () => {
      invokeRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-version-1'
        }
      });

      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(invokeRestApiMock).toHaveBeenCalledWith('caseWideActions', {
        queryPayload: {
          caseID: 'case-123',
          actionID: 'SwitchLanguageToEnglish'
        },
        cancelTokenSource: 'mock-cancel-token'
      });
    });
  });

  describe('When API calls succeed sequentially', () => {
    beforeEach(() => {
      invokeRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-v1'
        }
      });

      invokeCustomRestApiMock.mockResolvedValue({
        headers: {
          etag: 'etag-v2'
        }
      });
    });

    it('Then invokeRestApi should be called before invokeCustomRestApi', async () => {
      const callOrder: string[] = [];

      invokeRestApiMock.mockImplementation(() => {
        callOrder.push('invokeRestApi');
        return Promise.resolve({
          headers: { etag: 'etag-v1' }
        });
      });

      invokeCustomRestApiMock.mockImplementation(() => {
        callOrder.push('invokeCustomRestApi');
        return Promise.resolve({
          headers: { etag: 'etag-v2' }
        });
      });

      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(callOrder).toEqual(['invokeRestApi', 'invokeCustomRestApi']);
    });

    it('Then updateCaseContextEtag should be called with the final etag', async () => {
      await callLocalActionSilently(mockThePConn as C11nEnv, 'case-123');

      expect(updateCaseContextEtagMock).toHaveBeenCalledWith('context-name', 'etag-v2');
    });
  });
});
