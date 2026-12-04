export interface ScreenConfig {
  show: boolean;
  noClaimReason: string;
  noClaimButtonText: string;
  startClaim?: string;
  startNewClaim?: boolean;
}

interface ScreenConfigParams {
  showPsubInProgressTaxYearChangeScreen: boolean;
  showPsub30DaySLAClaimExpiredScreen: boolean;
  showPsub30DaySLANoUploadScreen: boolean;
  showPsub30DaySLANotStartedClaimScreen: boolean;
  showCLaimAlreadyCheckedScreen: boolean;
  showExpiredEvidenceUploadScreen: boolean;
}

export const getScreenConfigs = ({
  showPsubInProgressTaxYearChangeScreen,
  showPsub30DaySLAClaimExpiredScreen,
  showPsub30DaySLANoUploadScreen,
  showPsub30DaySLANotStartedClaimScreen,
  showCLaimAlreadyCheckedScreen,
  showExpiredEvidenceUploadScreen
}: ScreenConfigParams): ScreenConfig[] => [
  {
    show: showPsubInProgressTaxYearChangeScreen,
    noClaimReason: 'CLAIM_DELETED_YEAR_CHANGE',
    noClaimButtonText: 'START_NEW_CLAIM'
  },
  {
    show: showPsub30DaySLAClaimExpiredScreen,
    noClaimReason: 'CLAIM_DELETED_NOT_COMPLETED',
    noClaimButtonText: 'CHECK_IF_ELIGIBLE'
  },
  {
    show: showPsub30DaySLANoUploadScreen,
    noClaimReason: 'CLAIM_DELETED_NO_SUPPORTING_DOCS',
    noClaimButtonText: 'CHECK_IF_ELIGIBLE'
  },
  {
    show: showPsub30DaySLANotStartedClaimScreen,
    noClaimReason: 'CLAIM_DELETED_NOT_STARTED',
    noClaimButtonText: 'CHECK_IF_ELIGIBLE'
  },
  {
    show: showCLaimAlreadyCheckedScreen,
    noClaimReason: 'CLAIM_DELETED_NOT_COMPLETED',
    noClaimButtonText: 'START_NOW',
    startClaim: 'YOU_NEED_TO_START_A_NEW_CLAIM',
    startNewClaim:true
  },
  {
    show: showExpiredEvidenceUploadScreen,
    noClaimReason: 'CLAIM_DELETED_NO_SUPPORTING_DOCS',
    noClaimButtonText: 'START_NOW',
    startClaim: 'YOU_NEED_TO_START_A_NEW_CLAIM',
    startNewClaim:true
  }
];
