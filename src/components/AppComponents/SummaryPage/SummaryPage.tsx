import { useEffect, forwardRef } from 'react';
import MainWrapper from '../../BaseComponents/MainWrapper';
import ParsedHTML from '../../helpers/formatters/ParsedHtml';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import GetHelp from '../GetHelp';

const SummaryPage = forwardRef<HTMLDivElement, any>((props, ref) => {
  const { summaryTitle, summaryContent, summaryBanner } = props;

  useEffect(() => {
    setPageTitle();
  }, [summaryTitle, summaryBanner]);

  return (
    <MainWrapper title={summaryTitle}>
      <div ref={ref}>
        {summaryBanner && summaryBanner !== '' ? <ParsedHTML htmlString={summaryBanner} /> : <h1 className='govuk-heading-l'>{summaryTitle}</h1>}
        <div>
          <ParsedHTML htmlString={summaryContent} />
        </div>
        <GetHelp title={summaryTitle} />
      </div>
    </MainWrapper>
  );
});

export default SummaryPage;
