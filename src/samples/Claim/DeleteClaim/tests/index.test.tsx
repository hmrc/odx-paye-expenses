import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { useTranslation } from 'react-i18next';
import DeleteClaim from '..';

expect.extend(toHaveNoViolations);

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn().mockResolvedValue({
    serverConfig: {
      sdkContentServerUrl: 'http://localhost:3502/',
      sdkHmrcURL: 'http://localhost:3502/hmrc',
      sdkHmrcUrlMigrated: 'http://localhost:3502/hmrc-migrated'
    },
    eligibilityConfig: {
      eligibilityCheckURL: 'https://www.tax.service.gov.uk/claim-tax-relief-expenses/what-claiming-for'
    }
  })
}));

jest.mock('hmrc-odx-features-and-functions', () => ({
  withPageTracking: (component: any) => component
}));

let currentLang = 'en';

jest.mock('react-i18next', () => ({
  ...jest.requireActual('react-i18next'),
  useTranslation: () => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        BACK: 'Back',
        ARE_YOU_SURE_YOU_WANT_TO_DELETE_YOUR_CLAIM: 'Are you sure you want to delete your claim?',
        YES: 'Yes',
        NO: 'No',
        SAVE_AND_CONTINUE: 'Save and continue',
        ERROR: 'Error',
        GET_HELP: 'Get help',
        THERE_IS_A_PROBLEM: 'There is a problem',
        SELECT_YES_IF_YOU_WANT_TO_DELETE_YOUR_CLAIM: 'Select yes if you want to delete your claim'
      },
      cy: {
        ARE_YOU_SURE_YOU_WANT_TO_DELETE_YOUR_CLAIM: 'A ydych yn siŵr eich bod am ddileu eich hawliad?'
      }
    };

    return {
      t: (key: string) => translations[currentLang][key] || key,
      i18n: {
        changeLanguage: (lng: string) => {
          currentLang = lng;
          return Promise.resolve();
        }
      }
    };
  }
}));

const renderDeleteClaim = (setShowDelete = () => {}, handleStartReg = jest.fn()) => {
  return render(<DeleteClaim caseKey='123' setShowDelete={setShowDelete} handleStartReg={handleStartReg} />);
};

/** **************
 * SNAPHOTS AND AXE
 *************** */

describe('DeleteClaim - Snapshots and axe tests', () => {
  it('Snapshot', async () => {
    let component;
    await React.act(async () => {
      component = renderDeleteClaim();
    });
    const { container } = component!;

    expect(container).toMatchSnapshot();
  });

  it('Axe Pass', async () => {
    let component;
    await React.act(async () => {
      component = renderDeleteClaim();
    });
    const { container } = component!;

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/** **************
 * ASSERTIONS
 *************** */

describe('DeleteClaim - Unit tests', () => {
  const setShowDelete = jest.fn();

  const renderComponent = async (showDelete?, handleStartReg = jest.fn()) => {
    await React.act(async () => {
      renderDeleteClaim(showDelete, handleStartReg);
    });
  };

  beforeEach(() => {
    const { i18n } = useTranslation();
    i18n.changeLanguage('en');
  });

  describe('Given Delete Claim component with props', () => {
    describe('When the component is rendered', () => {
      it('Then it should render BackLink with BACK text', async () => {
        await renderComponent(setShowDelete);

        const backLink = await screen.findByText('Back');
        expect(backLink).toBeInTheDocument();
      });

      it('Then it should render with correct title', async () => {
        await renderComponent();

        const heading = await screen.findByRole('heading', {
          name: /Are you sure you want to delete your claim/i
        });
        expect(heading).toBeInTheDocument();
      });

      it('Then it should render RadioButtonGroup with label', async () => {
        await renderComponent();

        const radioGroupLabel = await screen.findByText('Are you sure you want to delete your claim?');
        expect(radioGroupLabel).toBeInTheDocument();
      });

      it('Then it should render correct number of radio buttons', async () => {
        await renderComponent();

        const radios = screen.getAllByRole('radio');
        expect(radios).toHaveLength(2);
      });

      it('Then its should render Save and Continue button', async () => {
        await renderComponent();

        const button = await screen.findByRole('button', { name: /Save and continue/i });
        expect(button).toBeInTheDocument();
      });

      it('Then it should render GetHelp component', async () => {
        await renderComponent();

        const helpTitle = await screen.findByText('Get help');
        expect(helpTitle).toBeInTheDocument();
      });
    });

    describe('When user switches between languages', () => {
      it('Then it should render English text by default', async () => {
        await renderComponent();

        await waitFor(() => {
          expect(screen.getByRole('heading', { name: /Are you sure you want to delete your claim/i })).toBeInTheDocument();
        });
      });

      it('Then it should render Welsh translation when locale is cy', async () => {
        const { i18n } = useTranslation();
        await i18n.changeLanguage('cy');

        await renderComponent();

        await waitFor(() => {
          expect(screen.getByRole('heading', { name: /A ydych yn siŵr eich bod am ddileu eich hawliad/i })).toBeInTheDocument();
        });
      });
    });
  });

  describe('Given user interacts with the component', () => {
    const mockGetPageDataAsync = jest.fn();

    const PCoreMock = {
      getDataPageUtils: () => ({
        getPageDataAsync: mockGetPageDataAsync
      })
    };

    beforeEach(() => {
      jest.clearAllMocks();

      (global as any).PCore = PCoreMock;
      Object.defineProperty(window, 'location', {
        writable: true,
        value: { assign: jest.fn() }
      });
    });

    describe('When the BackLink is clicked', () => {
      it('Then it should call setShowDelete(false)', async () => {
        await renderComponent(setShowDelete);

        const backLink = await screen.findByRole('link', { name: /Back/i });
        fireEvent.click(backLink);

        await waitFor(() => {
          expect(setShowDelete).toHaveBeenCalledTimes(1);
        });
        await waitFor(() => {
          expect(setShowDelete).toHaveBeenCalledWith(false);
        });
      });
    });

    describe('When radio button options are selected', () => {
      it('Then it should select "Yes" option', async () => {
        await renderComponent();

        const yesRadioOption = screen.getByRole('radio', { name: /Yes/i });
        fireEvent.click(yesRadioOption);

        expect(yesRadioOption).toBeChecked();
      });

      it('Then it should select "No" option', async () => {
        await renderComponent();

        const noRadioOption = screen.getByRole('radio', { name: /No/i });
        fireEvent.click(noRadioOption);

        expect(noRadioOption).toBeChecked();
      });
    });

    describe('When "Yes" is selected', () => {
      describe('And Save and Continue button is clicked', () => {
        it('Then it should delete the claim and call handleStartReg(true)', async () => {
          const handleStartReg = jest.fn().mockResolvedValue({});
          mockGetPageDataAsync.mockResolvedValue({});

          await renderComponent(undefined, handleStartReg);

          await React.act(async () => {
            fireEvent.click(screen.getByRole('radio', { name: /Yes/i }));
            fireEvent.click(screen.getByRole('button', { name: /Save and continue/i }));
          });

          expect(PCore.getDataPageUtils().getPageDataAsync).toHaveBeenCalledWith(
            'D_DeleteClaim',
            'root',
            { CaseKey: '123' },
            { invalidateCache: true }
          );

          await waitFor(() => {
            expect(handleStartReg).toHaveBeenCalledWith(true);
          });
        });
      });
    });

    describe('When "No" is selected', () => {
      describe('And Save and Continue button is clicked', () => {
        it('Then it should call setShowDelete(false)', async () => {
          await renderComponent(setShowDelete);

          fireEvent.click(screen.getByRole('radio', { name: /No/i }));
          fireEvent.click(screen.getByRole('button', { name: /Save and continue/i }));

          await waitFor(() => {
            expect(setShowDelete).toHaveBeenCalledWith(false);
          });
          await waitFor(() => {
            expect(window.location.assign).not.toHaveBeenCalled();
          });
        });
      });
    });

    describe('When no radio button is selected', () => {
      describe('And Save and Continue button is clicked', () => {
        it('Then it should show a validation error and not proceed', async () => {
          await renderComponent(setShowDelete);

          fireEvent.click(screen.getByRole('button', { name: /Save and continue/i }));

          await waitFor(() => {
            const errorSummary = screen.getByRole('alert');
            expect(errorSummary).toHaveTextContent(/SELECT_YES_IF_YOU_WANT_TO_DELETE_YOUR_CLAIM|Select yes if you want to delete your claim/i);
          });

          await waitFor(() => {
            expect(setShowDelete).not.toHaveBeenCalled();
          });

          await waitFor(() => {
            expect(mockGetPageDataAsync).not.toHaveBeenCalled();
          });

          await waitFor(() => {
            expect(window.location.assign).not.toHaveBeenCalled();
          });
        });
      });
    });
  });
});
