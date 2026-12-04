import React from 'react';
import { render, screen } from '@testing-library/react';
import GetHelp from './index';

// Mock i18next translation
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: key => {
      const translations = {
        GET_HELP: 'Get Help',
        CONTACT_THE_INCOME_TAX_HELPLINE: 'Contact the Income Tax helpline',
        TO_GET_HELP_WITH_CLAIM: 'to get help with claim'
      };
      return translations[key] || key;
    }
  })
}));

describe('GetHelp Component', () => {
  const title = 'Income Tax Page';
  const requestURI =
    'https://www.gov.uk/government/organisations/hm-revenue-customs/contact/income-tax-enquiries-for-individuals-pensioners-and-employees';

  test('renders heading with translated text', () => {
    render(<GetHelp title={title} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Get Help');
  });

  test('renders link with correct text and href', () => {
    render(<GetHelp title={title} />);
    const link = screen.getByRole('link', { name: /Contact the Income Tax helpline/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', requestURI);
  });

  test('link has correct target and rel attributes', () => {
    render(<GetHelp title={title} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer noopener');
  });

  test('data-tracking-target contains title and requestURI', () => {
    render(<GetHelp title={title} />);
    const link = screen.getByRole('link');
    const trackingAttr = link.getAttribute('data-tracking-target');
    expect(trackingAttr).toContain('Contact the Income Tax helpline');
    expect(trackingAttr).toContain(title);
    expect(trackingAttr).toContain(requestURI);
  });

  test('renders hr element to be omitted by Screen Readers', () => {
    const { container } = render(<GetHelp title={title} />);
    const gethelpHrElement = container.querySelector('[data-testid="gethelp-hr-element"]');
    expect(gethelpHrElement).toBeInTheDocument();
    expect(gethelpHrElement).toHaveAttribute('aria-hidden', 'true');
    expect(gethelpHrElement).toHaveAttribute('role', 'presentation');
  });

  test('renders additional translated text after link', () => {
    render(<GetHelp title={title} />);
    expect(screen.getByText(/to get help with claim/i)).toBeInTheDocument();
  });

});
