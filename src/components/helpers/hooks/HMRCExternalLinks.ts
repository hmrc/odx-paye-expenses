import { useEffect, useState } from 'react';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';

export default function useHMRCExternalLinks() {
  const [referrerURL, setReferrerURL] = useState<string>(null);
  const [hmrcURL, setHmrcURL] = useState<string>(null);
  const [hmrcUrlMigrated, setHmrcUrlMigrated] = useState<string>(null);
  const [eligibilityCheckURL, setEligibilityCheckURL] = useState<string>(null);
  useEffect(() => {
    const getReferrerURL = async () => {
      try {
        const sdkConfig = await getSdkConfig();
        const { serverConfig = {}, eligibilityConfig = {} } = sdkConfig || {};
        const { sdkContentServerUrl, sdkHmrcURL, sdkHmrcUrlMigrated } = serverConfig || {};
        const { eligibilityCheckURL } = eligibilityConfig || {};

        setReferrerURL(sdkContentServerUrl ?? null);
        setHmrcURL(sdkHmrcURL ?? null);
        setHmrcUrlMigrated(sdkHmrcUrlMigrated ?? null);
        setEligibilityCheckURL(eligibilityCheckURL ?? null);
      } catch (err) {
        console.error('Error fetching SDK config:', err);
      }
    };
    getReferrerURL();
  }, []);

  return { referrerURL, hmrcURL, hmrcUrlMigrated, eligibilityCheckURL };
}
