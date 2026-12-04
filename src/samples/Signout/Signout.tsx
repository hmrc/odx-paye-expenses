import { SignoutComponent } from 'hmrc-gds-react-components';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { scrollToTop } from '../../components/helpers/utils';

const Signout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';

  useEffect(() => {
    scrollToTop();
  }, [lang]);

  function returnToLandingPage() {
    navigate(-1);
  }

  return <SignoutComponent heading={t('FOR_YOUR_SECURITY_WE_SIGNED_YOU_OUT')} signInHandler={returnToLandingPage} buttonText={t('SIGN_IN')} />;
};

export default Signout;
