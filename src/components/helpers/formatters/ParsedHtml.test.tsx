import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DOMPurify from 'dompurify';
import ParsedHTML from './ParsedHtml';

jest.mock('html-react-parser', () => ({
  __esModule: true,
  default: (html: string) => (
    <div data-testid="parsed-html" dangerouslySetInnerHTML={{ __html: html }} />
  ),
}));

describe('ParsedHTML', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Given plain text content', () => {
    describe('When the component is rendered', () => {
      it('Then it should render the plain text', () => {
        render(<ParsedHTML htmlString="Hello World" />);

        expect(screen.getByText('Hello World')).toBeInTheDocument();
      });
    });
  });

  describe('Given valid HTML content', () => {
    describe('When the component is rendered', () => {
      it('Then it should render the HTML content', () => {
        render(<ParsedHTML htmlString="<p>Hello HTML</p>" />);

        expect(screen.getByText('Hello HTML')).toBeInTheDocument();
      });
    });
  });

  describe('Given custom sanitisation hooks', () => {
    describe('When the component is rendered', () => {
      it('Then it should register the custom sanitisation hooks', () => {
        const customHook = jest.fn();
        const addHookSpy = jest.spyOn(DOMPurify, 'addHook');

        render(
          <ParsedHTML
            htmlString="<p>Test</p>"
            DOMSanitiseHooks={[customHook]}
          />
        );

        expect(addHookSpy).toHaveBeenCalledWith(
          'beforeSanitizeAttributes',
          customHook
        );
      });
    });
  });

  describe('Given invalid HTML that causes a parser error', () => {
    describe('When the component is rendered', () => {
      it('Then it should render the raw HTML string', async () => {
        const parseFromStringSpy = jest.spyOn(
          DOMParser.prototype,
          'parseFromString'
        );

        parseFromStringSpy.mockReturnValue({
          querySelector: jest
            .fn()
            .mockReturnValue(document.createElement('parsererror')),
        } as any);

        render(<ParsedHTML htmlString="<invalid html>" />);

        await waitFor(() => {
          expect(screen.getByText('<invalid html>')).toBeInTheDocument();
        });
      });
    });
  });
});