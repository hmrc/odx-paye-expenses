import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import MainWrapper from './index';

jest.mock('../../AppComponents/PageNotWorkingProperly', () => ({
  __esModule: true,
  default: ({ title }: { title?: string }) => (
    <p>
      Page not working properly
      {title ? `: ${title}` : ''}
    </p>
  )
}));

jest.mock('hmrc-gds-react-components', () => ({
  PageTemplate: {
    Main: ({ children, autoSpacing }: { children: ReactNode; autoSpacing?: boolean }) => (
      <main id='main-content' className={'govuk-main-wrapper'} data-auto-spacing={String(autoSpacing)}>
        {children}
      </main>
    )
  }
}));

describe('MainWrapper', () => {
  it('renders PageTemplate.Main', () => {
    render(
      <MainWrapper title='Test page'>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    const main = screen.getByRole('main');

    expect(main).toBeInTheDocument();
    expect(main).toHaveAttribute('id', 'main-content');
    expect(main).toHaveClass('govuk-main-wrapper');
  });

  it('renders the supplied children', () => {
    render(
      <MainWrapper title='Test page'>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Test page content'
      })
    ).toBeInTheDocument();
  });

  it('renders children inside the two-thirds grid layout', () => {
    render(
      <MainWrapper title='Test page'>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Test page content'
    });

    const gridColumn = heading.closest('.govuk-grid-column-two-thirds');

    const gridRow = heading.closest('.govuk-grid-row');

    expect(gridColumn).toBeInstanceOf(HTMLElement);
    expect(gridRow).toBeInstanceOf(HTMLElement);

    if (gridColumn instanceof HTMLElement && gridRow instanceof HTMLElement) {
      expect(gridRow).toContainElement(gridColumn);
    }
  });

  it('passes autoSpacing to PageTemplate.Main', () => {
    render(
      <MainWrapper title='Test page' autoSpacing>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(screen.getByRole('main')).toHaveAttribute('data-auto-spacing', 'true');
  });

  it('passes false autoSpacing to PageTemplate.Main', () => {
    render(
      <MainWrapper title='Test page' autoSpacing={false}>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(screen.getByRole('main')).toHaveAttribute('data-auto-spacing', 'false');
  });

  it('renders PageNotWorkingProperly by default', () => {
    render(
      <MainWrapper title='Test page'>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(screen.getByText('Page not working properly: Test page')).toBeInTheDocument();
  });

  it('passes the title to PageNotWorkingProperly', () => {
    render(
      <MainWrapper title='Claim details'>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(screen.getByText('Page not working properly: Claim details')).toBeInTheDocument();
  });

  it('renders PageNotWorkingProperly when title is omitted', () => {
    render(
      <MainWrapper>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(screen.getByText('Page not working properly')).toBeInTheDocument();
  });

  it('does not render PageNotWorkingProperly when disabled', () => {
    render(
      <MainWrapper title='Test page' showPageNotWorkingLink={false}>
        <h1>Test page content</h1>
      </MainWrapper>
    );

    expect(screen.queryByText('Page not working properly: Test page')).not.toBeInTheDocument();
  });
});
