import React from 'react';
import { render, screen } from '@testing-library/react';
import Cookies from './index';

// Mock translation
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: key => key
  })
}));

// Mock CookiesPage
jest.mock('hmrc-gds-react-components', () => ({
  Table: jest.fn(() => <div>Mock Table</div>)
}));

// Mock JSON data
jest.mock('../../../data/cookies/genericCookies.json', () => [
  { Name: 'PEGA_COOKIE', Purpose: 'PEGA_DESCRIPTION', Expires: 'PEGA_EXPIRES' },
  { Name: 'SESSION_COOKIE', Purpose: 'SESSION_DESCRIPTION', Expires: 'SESSION_EXPIRES' }
]);


describe('Given the Cookies component is rendered', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    render(<Cookies />);
  });

  describe('When the page loads', () => {
    test('Then the cookies page heading is displayed', () => {
      expect(screen.getByText('COOKIES')).toBeInTheDocument();
    });
  });

  describe('Given the Cookie table is present', () => {
    describe('When cookies are loaded from the JSON', () => {
      test('Then the table is displayed', () => {
        expect(screen.getByText('Mock Table')).toBeInTheDocument();
      });
    });

    describe('When translations are applied', () => {
      test('Then headings and labels are localized correctly', () => {
        expect(
          screen.getByRole('heading', { name: 'COOKIES' })
        ).toBeInTheDocument();

        expect(
          screen.getByRole('region')
        ).toHaveAttribute('aria-label', 'ESSENTIAL_COOKIES');
      });
    });
  });


  describe('Given the cookie configuration section', () => {
    describe('When essential cookies are defined', () => {
      test('Then the essential cookies section is displayed', () => {
        expect(
          screen.getByRole('region')
        ).toHaveAttribute('aria-label', 'ESSENTIAL_COOKIES');

        expect(
          screen.getByText('ESSENTIAL_COOKIES_P1')
        ).toBeInTheDocument();
      });
    });
  });

  test('Then the essential cookies region is accessible', () => {
    expect(
      screen.getByRole('region')
    ).toHaveAttribute('aria-label', 'ESSENTIAL_COOKIES');
  });

  describe('Given the "Find out more" link is displayed', () => {
    describe('When the user views the link', () => {
      test('Then it should have the correct URL and label', () => {
        const link = screen.getByRole('link', {
          name: 'COOKIE_FIND_OUT_MORE'
        });

        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute('href', 'https://www.tax.service.gov.uk/help/cookie-details');
      });
    });
  });

  test('Then the cookies page is displayed', () => {
    expect(
      screen.getByRole('heading', { name: 'COOKIES' })
    ).toBeInTheDocument();
  });
});
