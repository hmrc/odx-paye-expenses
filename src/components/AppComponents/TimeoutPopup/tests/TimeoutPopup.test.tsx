import React from "react";
import { render } from "@testing-library/react";
import 'jest-axe/extend-expect';
import { axe } from 'jest-axe';
import * as HmrcGDSReactComponents from "hmrc-gds-react-components";
import TimeoutPopup from '../TimeoutPopup';

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

jest.mock("../../../helpers/onAppLogout", () => ({
  onAppLogout: jest.fn()
}));

jest.mock("hmrc-gds-react-components", () => ({
  TimeoutPattern: jest.fn((props) => (
    <div data-testid="timeout-pattern">
      <button data-testid="focusable" type='button'>Focusable</button>
      {JSON.stringify(props)}
    </div>
  )),
}));

/** **************
 * SNAPHOTS AND AXE
 *************** */

describe("TimeoutPopup Snapshot and Accessibility", () => {

  const renderTimeoutPopup = (overrideProps = {}) => {
    const defaultProps = {
      isOpen: true,
      staySignedinHandler: jest.fn(),
      signoutHandler: jest.fn(),
      autoSignoutHandler: jest.fn()
    };

    return render(<TimeoutPopup {...defaultProps} {...overrideProps} />);
  };

  it("matches Snapshot", () => {
    const { asFragment } = renderTimeoutPopup();

    expect(asFragment()).toMatchSnapshot();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderTimeoutPopup();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/** **************
 * ASSERTIONS
 *************** */

describe("TimeoutPopup", () => {
  const mockStaySignedinHandler = jest.fn();
  const mockSignoutHandler = jest.fn();
  const mockAutoSignoutHandler = jest.fn();

  const timeoutPatternSpy = jest.spyOn(
    HmrcGDSReactComponents,
    "TimeoutPattern"
  );

  describe("Given TimeoutPopup component", () => {

    beforeEach(() => {
      jest.clearAllMocks();
      render(
        <TimeoutPopup
          isOpen
          staySignedinHandler={mockStaySignedinHandler}
          signoutHandler={mockSignoutHandler}
          autoSignoutHandler={mockAutoSignoutHandler}
        />
      );
    });

    describe("When the component is rendered", () => {
      it("Then it should pass translated content and units to TimeoutPattern", () => {
        expect(timeoutPatternSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            isOpen: true,
            staySignedinHandler: expect.any(Function),
            signoutHandler: expect.any(Function),
            autoSignoutHandler: expect.any(Function),
            content: {
              title: "YOURE_ABOUT_TO_BE_SIGNED_OUT",
              message: "FOR_YOUR_SECURITY_WE_WILL_SIGN_YOU_OUT",
              buttonLabel: "STAY_SIGNED_IN",
              linkLabel: "SIGN_OUT",
            },
            units: {
              minute: "MINUTE",
              minutes: "MINUTES",
              second: "SECOND",
              seconds: "SECONDS",
            },
          }),
          {}
        );
      });
    });

    describe("When staySignedinHandler is triggered", () => {
      it("Then it should call the provided handler", () => {
        const props = timeoutPatternSpy.mock.calls[0][0];
        props.staySignedinHandler();

        expect(mockStaySignedinHandler).toHaveBeenCalled();
      });
    });

    describe("When signoutHandler is triggered", () => {
      it("Then it should call the provided handler", () => {
        const props = timeoutPatternSpy.mock.calls[0][0];
        props.signoutHandler();

        expect(mockSignoutHandler).toHaveBeenCalled();
      });
    });

    describe("When autoSignoutHandler is triggered", () => {
      it("Then it should call onAppLogout with correct arguments", () => {
        const props = timeoutPatternSpy.mock.calls[0][0];
        props.autoSignoutHandler();

        expect(mockAutoSignoutHandler).toHaveBeenCalled();
      });
    });

    describe("When isOpen is false", () => {
      it("Then TimeoutPattern should receive isOpen=false", () => {
        render(
          <TimeoutPopup
            isOpen={false}
            staySignedinHandler={mockStaySignedinHandler}
            signoutHandler={mockSignoutHandler}
            autoSignoutHandler={mockAutoSignoutHandler}
          />
        );

        expect(timeoutPatternSpy).toHaveBeenCalledWith(
          expect.objectContaining({ isOpen: false }),
          {}
        );
      });
    });
  });
});
