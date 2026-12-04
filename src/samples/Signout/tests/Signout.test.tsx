import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Signout from '../Signout';

const mockNavigate = jest.fn();
const mockT = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: mockT
  })
}));

jest.mock('hmrc-gds-react-components', () => ({
  SignoutComponent: ({ heading, signInHandler, buttonText }: any) => (
    <div>
      <h1>{heading}</h1>
      <button type='button' onClick={signInHandler}>
        {buttonText}
      </button>
    </div>
  )
}));

describe('Signout Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockT.mockImplementation((key: string) => key);
    render(<Signout />);
  });

  test('WHEN translations are applied THEN it should display correct heading text', () => {
    expect(mockT).toHaveBeenCalledWith('FOR_YOUR_SECURITY_WE_SIGNED_YOU_OUT');

    expect(
      screen.getByRole('heading', {
        name: 'FOR_YOUR_SECURITY_WE_SIGNED_YOU_OUT'
      })
    ).toBeInTheDocument();
  });

  test('WHEN translations are applied THEN it should display correct button text', () => {
    expect(mockT).toHaveBeenCalledWith('SIGN_IN');

    expect(screen.getByRole('button', { name: 'SIGN_IN' })).toBeInTheDocument();
  });

  test('WHEN the user clicks the Sign In button THEN it should navigate back to previous page', () => {
    fireEvent.click(screen.getByRole('button', { name: 'SIGN_IN' }));

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});
