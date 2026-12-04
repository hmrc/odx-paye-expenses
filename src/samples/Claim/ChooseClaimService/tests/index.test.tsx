import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ChooseClaimService from '..';
import React from 'react';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn().mockResolvedValue({
    serverConfig: {
      sdkContentServerUrl: 'http://localhost:3502/',
      sdkHmrcURL: 'http://localhost:3502/hmrc',
      sdkHmrcUrlMigrated: 'http://localhost:3502/hmrc-migrated'
    }
  })
}));

jest.mock('../../../../components/helpers/utils', () => ({
  scrollToTop: jest.fn()
}));

jest.mock('hmrc-odx-features-and-functions', () => ({
  withPageTracking: (component: any) => component
}));

describe('ChooseClaimService - Unit tests', () => {
  describe('Delete Claim and start a new one', () => {
    const mockSetShowPsubInProgressCl = jest.fn();
    const mockSetShowPega = jest.fn();
    const mockClaimData = { data: [{ pzInsKey: 'CLAIM123' }] };
    const mockContainerManager = { getContainers: jest.fn().mockReturnValue(['c1']) };
    const mockThePConn = { getContainerManager: jest.fn(() => mockContainerManager) };

    const renderComponent = async () => {
      await React.act(async () => {
        render(
          <ChooseClaimService
            thePConn={mockThePConn}
            setShowPsubInProgressClaimScreen={mockSetShowPsubInProgressCl}
            setShowPega={mockSetShowPega}
            claimData={mockClaimData}
            labelText='PSUB'
            handleStartReg={jest.fn()}
          />
        );
      });
    };

    describe('Given component is provided with props', () => {
      describe('When the component is rendered', () => {
        it('Then its should render "Delete claim and start a new one" button', async () => {
          await renderComponent();

          const button = await screen.findByRole('button', { name: /Delete claim and start a new one/i });
          expect(button).toBeInTheDocument();
        });
      });
    });

    describe('Given user interacts with the component', () => {
      describe('When the Delete Claim button is clicked', () => {
        it('Then it should not render "Delete claim and start a new one" button', async () => {
          await renderComponent();

          const button = await screen.findByRole('button', { name: /Delete claim and start a new one/i });

          await React.act(async () => {
            fireEvent.click(button);
          });

          expect(button).not.toBeInTheDocument();
        });

        it('Then it should render DeleteClaim component', async () => {
          await renderComponent();

          const button = await screen.findByRole('button', { name: /Delete claim and start a new one/i });

          await React.act(async () => {
            fireEvent.click(button);
          });

          await waitFor(() => {
            expect(screen.getByRole('heading', { name: /Are you sure you want to delete your claim/i })).toBeInTheDocument();
          });
        });
      });
    });
  });
});
