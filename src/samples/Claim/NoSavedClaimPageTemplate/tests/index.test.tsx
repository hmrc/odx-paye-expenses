import React from 'react';
import { act } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { useTranslation } from 'react-i18next';
import NoSavedClaimPageTemplate from '..';

expect.extend(toHaveNoViolations);

jest.mock('hmrc-odx-features-and-functions', () => ({
  withPageTracking: (component: any) => component
}));

let currentLang = 'en';

jest.mock('react-i18next', () => ({
  ...jest.requireActual('react-i18next'),
  useTranslation: () => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        NO_SAVED_CLAIM: 'No saved claim',
        CLAIM_DELETED_YEAR_CHANGE: 'Your claim has been deleted',
        START_NEW_CLAIM: 'Start new claim',
        TO_CLAIM_TAX: 'Check if you are eligible first',
        CLAIMS_NOT_AFFECTED: 'Your other claims will not be affected',
        GET_HELP: 'Get help',
        CLAIM_TAX_RELIEF_FOR_EXPENSES: 'Claim tax relief for expenses'
      },
      cy: {
        NO_SAVED_CLAIM: "Dim hawliad wedi'i gadw",
        CLAIM_DELETED_YEAR_CHANGE: 'Mae eich hawliad wedi cael ei ddileu',
        START_NEW_CLAIM: 'Dechrau hawliad newydd',
        TO_CLAIM_TAX: "Gwiria os ydych chi'n gymwys yn gyntaf",
        CLAIMS_NOT_AFFECTED: 'Ni fydd eich hawliadau eraill yn cael eu heffeithio',
        GET_HELP: 'Cael help',
        CLAIM_TAX_RELIEF_FOR_EXPENSES: 'Hawlio rhyddhad treth ar gyfer treuliau'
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

const defaultProps = {
  noClaimReason: 'CLAIM_DELETED_YEAR_CHANGE',
  noClaimButtonText: 'START_NEW_CLAIM',
  startClaim: 'TO_CLAIM_TAX',
  noClaimButtonOnClick: jest.fn()
};

const renderNoSavedClaimPageTemplate = (props = defaultProps) => {
  return render(<NoSavedClaimPageTemplate {...props} />);
};

/** **************
 * SNAPSHOTS AND AXE
 *************** */

describe('NoSavedClaimPageTemplate - Snapshots and axe tests', () => {
  it('Snapshot', async () => {
    let component;
    await React.act(async () => {
      component = renderNoSavedClaimPageTemplate();
    });
    const { container } = component!;

    expect(container).toMatchSnapshot();
  });

  it('Axe Pass', async () => {
    let component;
    await React.act(async () => {
      component = renderNoSavedClaimPageTemplate();
    });
    const { container } = component!;

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/** **************
 * RENDERING TESTS
 *************** */

describe('NoSavedClaimPageTemplate - Rendering', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { i18n } = useTranslation();
    i18n.changeLanguage('en');
  });

  describe('Given NoSavedClaimPageTemplate component with valid props', () => {
    describe('When the component is rendered', () => {
      it('Then it should render the main heading with NO_SAVED_CLAIM text', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const heading = await screen.findByRole('heading', {
          name: /No saved claim/i
        });
        expect(heading).toBeInTheDocument();
        expect(heading).toHaveClass('govuk-heading-l');
      });

      it('Then it should render the reason paragraph with provided noClaimReason prop', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const reasonText = await screen.findByText('Your claim has been deleted');
        expect(reasonText).toBeInTheDocument();
      });

      it('Then it should render the eligibility check paragraph', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const eligibilityText = await screen.findByText('Check if you are eligible first');
        expect(eligibilityText).toBeInTheDocument();
      });

      it('Then it should render the claims not affected paragraph', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const claimsText = await screen.findByText('Your other claims will not be affected');
        expect(claimsText).toBeInTheDocument();
      });

      it('Then it should render three body paragraphs', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const paragraphs = screen.getAllByText((content, element) => {
          return element?.className.includes('govuk-body') ?? false;
        });
        expect(paragraphs.length).toBeGreaterThanOrEqual(3);
      });

      it('Then it should render a button with provided noClaimButtonText', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const button = await screen.findByRole('button', {
          name: /Start new claim/i
        });
        expect(button).toBeInTheDocument();
      });

      it('Then it should render GetHelp component', async () => {
        await React.act(async () => {
          renderNoSavedClaimPageTemplate();
        });

        const helpElement = await screen.findByText('Get help');
        expect(helpElement).toBeInTheDocument();
      });
    });
  });
});

/** **************
 * PROPS HANDLING TESTS
 *************** */

describe('NoSavedClaimPageTemplate - Props Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Given different prop values are provided', () => {
    describe('When noClaimReason prop is changed', () => {
      it('Then it should render the custom reason text', async () => {
        const customProps = {
          ...defaultProps,
          noClaimReason: 'CUSTOM_REASON'
        };

        await React.act(async () => {
          renderNoSavedClaimPageTemplate(customProps);
        });

        const customText = await screen.findByText('CUSTOM_REASON');
        expect(customText).toBeInTheDocument();
      });
    });

    describe('When noClaimButtonText prop is changed', () => {
      it('Then it should render button with custom text', async () => {
        const customProps = {
          ...defaultProps,
          noClaimButtonText: 'CUSTOM_BUTTON_TEXT'
        };

        await React.act(async () => {
          renderNoSavedClaimPageTemplate(customProps);
        });

        const button = await screen.findByRole('button', {
          name: /CUSTOM_BUTTON_TEXT/i
        });
        expect(button).toBeInTheDocument();
      });
    });
  });
});

/** **************
 * USER INTERACTION TESTS
 *************** */

describe('NoSavedClaimPageTemplate - User Interactions', () => {
  let mockOnClick: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockOnClick = jest.fn();
  });

  describe('Given the NoSavedClaimPageTemplate is rendered', () => {
    describe('When the user clicks the action button', () => {
      it('Then it should call the noClaimButtonOnClick callback', async () => {
        const customProps = {
          ...defaultProps,
          noClaimButtonOnClick: mockOnClick
        };

        await React.act(async () => {
          renderNoSavedClaimPageTemplate(customProps);
        });

        const button = await screen.findByRole('button', {
          name: /Start new claim/i
        });

        await React.act(async () => {
          fireEvent.click(button);
        });

        await waitFor(() => {
          expect(mockOnClick).toHaveBeenCalledTimes(1);
        });
      });

      it('Then it should call the callback with no arguments', async () => {
        const customProps = {
          ...defaultProps,
          noClaimButtonOnClick: mockOnClick
        };

        await React.act(async () => {
          renderNoSavedClaimPageTemplate(customProps);
        });

        const button = await screen.findByRole('button');
        await React.act(async () => {
          fireEvent.click(button);
        });

        await waitFor(() => {
          expect(mockOnClick).toHaveBeenCalledWith();
        });
      });
    });
  });
});

/** **************
 * TRANSLATION TESTS
 *************** */

describe('NoSavedClaimPageTemplate - Translations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('When component is rendered in English language', () => {
    beforeEach(async () => {
      const { i18n } = useTranslation();
      await i18n.changeLanguage('en');
    });

    it('Then it should display English heading text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const heading = await screen.findByRole('heading', {
        name: /No saved claim/i
      });
      expect(heading).toBeInTheDocument();
    });

    it('Then it should display English button text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const button = await screen.findByRole('button', {
        name: /Start new claim/i
      });
      expect(button).toBeInTheDocument();
    });

    it('Then it should display English reason text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const reasonText = await screen.findByText('Your claim has been deleted');
      expect(reasonText).toBeInTheDocument();
    });

    it('Then it should display English eligibility check text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const eligibilityText = await screen.findByText('Check if you are eligible first');
      expect(eligibilityText).toBeInTheDocument();
    });

    it('Then it should display English claims not affected text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const claimsText = await screen.findByText('Your other claims will not be affected');
      expect(claimsText).toBeInTheDocument();
    });
  });

  describe('When component is rendered in Welsh language', () => {
    beforeEach(async () => {
      const { i18n } = useTranslation();
      await i18n.changeLanguage('cy');
    });

    it('Then it should display Welsh heading text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const heading = await screen.findByRole('heading', {
        name: /Dim hawliad wedi'i gadw/i
      });
      expect(heading).toBeInTheDocument();
    });

    it('Then it should display Welsh button text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const button = await screen.findByRole('button', {
        name: /Dechrau hawliad newydd/i
      });
      expect(button).toBeInTheDocument();
    });

    it('Then it should display Welsh reason text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const reasonText = await screen.findByText(/Mae eich hawliad wedi cael ei ddileu/i);
      expect(reasonText).toBeInTheDocument();
    });

    it('Then it should display Welsh eligibility check text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const eligibilityText = await screen.findByText(/Gwiria os ydych chi'n gymwys yn gyntaf/i);
      expect(eligibilityText).toBeInTheDocument();
    });

    it('Then it should display Welsh claims not affected text', async () => {
      await React.act(async () => {
        renderNoSavedClaimPageTemplate();
      });

      const claimsText = await screen.findByText(/Ni fydd eich hawliadau eraill yn cael eu heffeithio/i);
      expect(claimsText).toBeInTheDocument();
    });
  });

  describe('When language is switched from English to Welsh', () => {
    it('Then it should update all text elements to Welsh', async () => {
      let i18nInstance;

      await React.act(async () => {
        const { i18n } = useTranslation();
        i18nInstance = i18n;
        await i18n.changeLanguage('en');
        renderNoSavedClaimPageTemplate();
      });

      await React.act(async () => {
        await i18nInstance!.changeLanguage('cy');
      });

      // Re-render with Welsh language
      render(<NoSavedClaimPageTemplate {...defaultProps} />);

      const heading = await screen.findByRole('heading', {
        name: /Dim hawliad wedi'i gadw/i
      });
      expect(heading).toBeInTheDocument();
    });
  });
});
