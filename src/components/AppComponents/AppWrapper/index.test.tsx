import React from 'react';
import {
  render,
  screen,
  waitFor
} from '@testing-library/react';
import '@testing-library/jest-dom';

import AppWrapper from '.';
import setPageTitle, {
  registerServiceName
} from '../../helpers/setPageTitleHelpers';

const translations: Record<string, string> = {
  CLAIM_TAX_RELIEF_FOR_EXPENSES:
    'Claim tax relief for expenses',
  SKIP_TO_MAIN: 'Skip to main content'
};

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (
      key: string,
      options?: {
        lng?: string;
      }
    ) => {
      if (
        key === 'Claim tax relief for expenses' &&
        options?.lng === 'en'
      ) {
        return 'Claim tax relief for expenses';
      }

      return translations[key] ?? key;
    }
  })
}));

jest.mock('../AppHeader', () => ({
  __esModule: true,
  default: ({
    appname,
    hasLanguageToggle,
    isPegaApp
  }: {
    appname: string;
    hasLanguageToggle?: boolean;
    isPegaApp?: boolean;
  }) => (
    <header
      data-has-language-toggle={String(
        hasLanguageToggle
      )}
      data-is-pega-app={String(isPegaApp)}
    >
      <span>{appname}</span>
    </header>
  )
}));

jest.mock('../../BaseComponents/MainWrapper', () => ({
  __esModule: true,
  default: ({
    children,
    title
  }: {
    children: React.ReactNode;
    title?: string;
  }) => (
    <main
      id='main-content'
      data-title={title}
    >
      {children}
    </main>
  )
}));

jest.mock('../AppFooter', () => ({
  __esModule: true,
  default: () => <footer>Footer</footer>
}));

jest.mock(
  '../../helpers/setPageTitleHelpers',
  () => ({
    __esModule: true,
    default: jest.fn(),
    registerServiceName: jest.fn()
  })
);

const mockedSetPageTitle = jest.mocked(
  setPageTitle
);

const mockedRegisterServiceName = jest.mocked(
  registerServiceName
);

describe('AppWrapper', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <AppWrapper>
        <h1>Test page content</h1>
      </AppWrapper>
    );

  it(
    'renders the skip link with the correct text and target',
    () => {
      renderComponent();

      const skipLink = screen.getByRole('link', {
        name: 'Skip to main content'
      });

      expect(skipLink).toBeInTheDocument();

      expect(skipLink).toHaveAttribute(
        'href',
        `${window.location.pathname}#main-content`
      );

      expect(skipLink).toHaveClass(
        'govuk-skip-link'
      );
    }
  );

  it(
    'renders a matching main-content target',
    () => {
      renderComponent();

      expect(
        screen.getByRole('main')
      ).toHaveAttribute('id', 'main-content');
    }
  );

  it(
    'renders the skip link before the header and main content',
    () => {
      renderComponent();

      const skipLink = screen.getByRole('link', {
        name: 'Skip to main content'
      });

      const header = screen.getByRole('banner');
      const main = screen.getByRole('main');

      expect(
        skipLink.compareDocumentPosition(header) &
        Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();

      expect(
        skipLink.compareDocumentPosition(main) &
        Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    }
  );

  it(
    'renders AppHeader with the expected properties',
    () => {
      renderComponent();

      const header = screen.getByRole('banner');

      expect(header).toBeInTheDocument();

      expect(
        screen.getByText(
          'Claim tax relief for expenses'
        )
      ).toBeInTheDocument();

      expect(header).toHaveAttribute(
        'data-has-language-toggle',
        'true'
      );

      expect(header).toHaveAttribute(
        'data-is-pega-app',
        'false'
      );
    }
  );

  it(
    'renders its children inside the main content',
    () => {
      renderComponent();

      const main = screen.getByRole('main');

      expect(main).toContainElement(
        screen.getByRole('heading', {
          name: 'Test page content'
        })
      );
    }
  );

  it(
    'passes the English service name to MainWrapper as the title',
    () => {
      renderComponent();

      expect(
        screen.getByRole('main')
      ).toHaveAttribute(
        'data-title',
        'Claim tax relief for expenses'
      );
    }
  );

  it('renders the footer', () => {
    renderComponent();

    expect(
      screen.getByRole('contentinfo')
    ).toHaveTextContent('Footer');
  });

  it(
    'registers the translated service name',
    () => {
      renderComponent();

      expect(
        mockedRegisterServiceName
      ).toHaveBeenCalledTimes(1);

      expect(
        mockedRegisterServiceName
      ).toHaveBeenCalledWith(
        'Claim tax relief for expenses'
      );
    }
  );

  it(
    'sets the page title after mounting',
    async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          mockedSetPageTitle
        ).toHaveBeenCalledTimes(1);
      });
    }
  );
});
