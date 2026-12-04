import { useTranslation } from 'react-i18next';
import { HMRCHeader } from 'hmrc-gds-react-components';

interface GOVUKHeaderProps {
  handleSignout?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

const GOVUKHeader = ({ handleSignout }: GOVUKHeaderProps) => {
  const { t } = useTranslation();

  return (
    <HMRCHeader.Root>
      <HMRCHeader.WidthContainer>
        <HMRCHeader.LogoContainer>
          <HMRCHeader.LogoLink href="https://www.gov.uk/">
            <HMRCHeader.LogoImage />
          </HMRCHeader.LogoLink>
        </HMRCHeader.LogoContainer>

        {handleSignout && (
          <HMRCHeader.SignoutNav>
            <HMRCHeader.SignoutLink onClick={handleSignout} href="#">
              {t('SIGN_OUT')}
            </HMRCHeader.SignoutLink>
          </HMRCHeader.SignoutNav>
        )}
      </HMRCHeader.WidthContainer>
    </HMRCHeader.Root>
  );
};

export default GOVUKHeader;
