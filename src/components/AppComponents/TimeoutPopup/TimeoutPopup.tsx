import { TimeoutPattern } from "hmrc-gds-react-components";
import { useTranslation } from "react-i18next";

interface TimeoutPopupPropTypes {
  isOpen: boolean;
  staySignedinHandler: () => void;
  signoutHandler: () => void;
  autoSignoutHandler: () => void;
}

const TimeoutPopup = ({
  isOpen,
  staySignedinHandler,
  signoutHandler,
  autoSignoutHandler
}: TimeoutPopupPropTypes) => {
  const { t } = useTranslation();

  return (
    <TimeoutPattern
      isOpen={isOpen}
      staySignedinHandler={staySignedinHandler}
      signoutHandler={signoutHandler}
      autoSignoutHandler={autoSignoutHandler}
      content={{
        title: t("YOURE_ABOUT_TO_BE_SIGNED_OUT"),
        message: t("FOR_YOUR_SECURITY_WE_WILL_SIGN_YOU_OUT"),
        buttonLabel: t("STAY_SIGNED_IN"),
        linkLabel: t("SIGN_OUT"),
      }}
      units={{
        minute: t("MINUTE"),
        minutes: t("MINUTES"),
        second: t("SECOND"),
        seconds: t("SECONDS"),
      }}
    />
  );
};

export default TimeoutPopup;
