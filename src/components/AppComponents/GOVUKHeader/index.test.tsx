import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { renderHook } from '@testing-library/react';

import GOVUKHeader from '.';

describe('GOVUKHeader', () => {
  const renderWithI18n = async (language = 'en', props = {}) => {
    const { result } = renderHook(() => useTranslation());

    await result.current.i18n.changeLanguage(language);

    return render(
      <I18nextProvider i18n={result.current.i18n}>
        <GOVUKHeader {...props} />
      </I18nextProvider>
    );
  };

  it('renders GOV.UK header and sign out in English', async () => {
    await renderWithI18n('en', {
      handleSignout: jest.fn()
    });

    expect(
      screen.getByRole('link', { name: /gov\.uk/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /sign out/i })
    ).toBeInTheDocument();
  });

  it('renders Welsh sign out label', async () => {
    await renderWithI18n('cy', {
      handleSignout: jest.fn()
    });

    expect(
      screen.getByRole('link', { name: /gov\.uk/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /allgofnodi/i })
    ).toBeInTheDocument();
  });

  it('renders the GOV.UK homepage link', async () => {
    await renderWithI18n('en');

    expect(
      screen.getByRole('link', { name: /gov\.uk/i })
    ).toHaveAttribute('href', 'https://www.gov.uk/');
  });

  it('renders sign out link when handleSignout is provided', async () => {
    await renderWithI18n('en', {
      handleSignout: jest.fn()
    });

    expect(
      screen.getByRole('link', { name: /sign out/i })
    ).toHaveAttribute('href', '#');
  });

  it('does not render sign out link when handleSignout is not provided', async () => {
    await renderWithI18n('en');

    expect(
      screen.queryByRole('link', { name: /sign out/i })
    ).not.toBeInTheDocument();
  });

  it('calls handleSignout when sign out is clicked', async () => {
    const handleSignout = jest.fn();

    await renderWithI18n('en', {
      handleSignout
    });

    fireEvent.click(
      screen.getByRole('link', { name: /sign out/i })
    );

    expect(handleSignout).toHaveBeenCalledTimes(1);
  });

  it('renders Welsh sign out label', async () => {
    await renderWithI18n('cy', {
      handleSignout: jest.fn()
    });

    expect(
      screen.getByRole('link', { name: /allgofnodi/i })
    ).toBeInTheDocument();
  });

  it('renders sign out link in Welsh when handleSignout is provided', async () => {
    await renderWithI18n('cy', {
      handleSignout: jest.fn()
    });

    expect(
      screen.getByRole('link', { name: /allgofnodi/i })
    ).toHaveAttribute('href', '#');
  });

  it('does not render Welsh sign out link when handleSignout is not provided', async () => {
    await renderWithI18n('cy');

    expect(
      screen.queryByRole('link', { name: /allgofnodi/i })
    ).not.toBeInTheDocument();
  });

});
