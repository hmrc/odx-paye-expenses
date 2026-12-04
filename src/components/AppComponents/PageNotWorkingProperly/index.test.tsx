import type {
  AnchorHTMLAttributes,
  ReactNode,
} from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import PageNotWorkingProperly from './index';

jest.mock('../../helpers/hooks/HMRCExternalLinks');

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock('hmrc-gds-react-components', () => ({
  Link: ({
    children,
    className,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    children: ReactNode;
  }) => (
    <a
      {...props}
      className={
        className
          ? `govuk-link ${className}`
          : 'govuk-link'
      }
    >
      {children}
    </a>
  ),
}));

const mockedUseHMRCExternalLinks =
  useHMRCExternalLinks as jest.MockedFunction<
    typeof useHMRCExternalLinks
  >;

describe('PageNotWorkingProperly', () => {
  const hmrcURL = '/hmrc/';
  const referrerURL = '/previous-page';
  const hmrcUrlMigrated = '/hmrc-migrated/';
  const eligibilityCheckURL = '/check-eligibility';

  const helpURL =
    'contact/report-technical-problem' +
    '?service=paye-expenses' +
    `&referrerUrl=${referrerURL}`;

  const openingBracket = String.fromCharCode(60);
  const closingBracket = String.fromCharCode(62);

  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseHMRCExternalLinks.mockReturnValue({
      hmrcURL,
      referrerURL,
      hmrcUrlMigrated,
      eligibilityCheckURL,
    });
  });

  it('renders the translated page-not-working link', () => {
    render(
      <PageNotWorkingProperly title='Test page' />,
    );

    expect(
      screen.getByRole('link', {
        name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
      }),
    ).toBeInTheDocument();
  });

  it('renders the link inside a GOV.UK body paragraph', () => {
    const { container } = render(
      <PageNotWorkingProperly title='Test page' />,
    );

    const paragraph = container.querySelector('p.govuk-body');
    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    expect(paragraph).toBeInTheDocument();
    expect(paragraph).toContainElement(link);
  });

  it('uses the GDS Link component styling once', () => {
    render(
      <PageNotWorkingProperly title='Test page' />,
    );

    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    expect(link).toHaveAttribute('class', 'govuk-link');
  });

  it('uses the technical-problem URL', () => {
    render(
      <PageNotWorkingProperly title='Test page' />,
    );

    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    expect(link).toHaveAttribute(
      'href',
      `${hmrcURL}${helpURL}`,
    );
  });

  it('opens the link in a new tab', () => {
    render(
      <PageNotWorkingProperly title='Test page' />,
    );

    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute(
      'rel',
      'noreferrer noopener',
    );
  });

  it('adds the outbound tracking type', () => {
    render(
      <PageNotWorkingProperly title='Test page' />,
    );

    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    expect(link).toHaveAttribute(
      'data-tracking-type',
      'Outbound',
    );
  });

  it('adds the title and help URL to the tracking target', () => {
    render(
      <PageNotWorkingProperly title='Test page' />,
    );

    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    const expectedTrackingTarget =
      'Page not working properly ' +
      `${openingBracket}Test page${closingBracket} ` +
      `${openingBracket}/${helpURL}${closingBracket}`;

    expect(link).toHaveAttribute(
      'data-tracking-target',
      expectedTrackingTarget,
    );
  });

  it('uses an empty title in tracking when title is omitted', () => {
    render(<PageNotWorkingProperly />);

    const link = screen.getByRole('link', {
      name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB',
    });

    const expectedTrackingTarget =
      'Page not working properly ' +
      `${openingBracket}${closingBracket} ` +
      `${openingBracket}/${helpURL}${closingBracket}`;

    expect(link).toHaveAttribute(
      'data-tracking-target',
      expectedTrackingTarget,
    );
  });
});
