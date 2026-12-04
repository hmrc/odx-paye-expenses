import { renderHook } from '@testing-library/react-hooks';
import useHMRCExternalLinks from './HMRCExternalLinks';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

describe('Given getSdkConfig returns expected config', () => {
  describe('When useHMRCExternalLinks is rendered', () => {
    it('Then it should set the URLs from the SDK config', async () => {
      (getSdkConfig as jest.Mock).mockResolvedValue({
        serverConfig: {
          sdkContentServerUrl: 'https://content.example',
          sdkHmrcURL: 'https://hmrc.example',
          sdkHmrcUrlMigrated: 'https://hmrc-migrated.example'
        },
        eligibilityConfig: {
          eligibilityCheckURL: 'https://eligibility.example'
        }
      });

      const { result, waitForNextUpdate } = renderHook(() => useHMRCExternalLinks());
      await waitForNextUpdate();

      expect(result.current.referrerURL).toBe('https://content.example');
      expect(result.current.hmrcURL).toBe('https://hmrc.example');
      expect(result.current.hmrcUrlMigrated).toBe('https://hmrc-migrated.example');
      expect(result.current.eligibilityCheckURL).toBe('https://eligibility.example');
    });
  });
});
