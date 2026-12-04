import type { ReactNode } from 'react';
import { PageTemplate } from 'hmrc-gds-react-components';
import PageNotWorkingProperly from '../../AppComponents/PageNotWorkingProperly';

interface MainWrapperProps {
  children: ReactNode;
  showPageNotWorkingLink?: boolean;
  title?: string;
  autoSpacing?: boolean;
  largeSpacing?: boolean;
}

export default function MainWrapper({ children, showPageNotWorkingLink = true, title, autoSpacing }: MainWrapperProps) {
  return (
    <PageTemplate.Main autoSpacing={autoSpacing} id='main-content'>
      <div className='govuk-grid-row'>
        <div className='govuk-grid-column-two-thirds'>
          {children}
          {showPageNotWorkingLink && <PageNotWorkingProperly title={title} />}
        </div>
      </div>
    </PageTemplate.Main>
  );
}
