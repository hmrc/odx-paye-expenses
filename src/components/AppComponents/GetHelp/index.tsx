import { useTranslation } from 'react-i18next';

const GetHelp = ({ title }) => {
  const { t } = useTranslation();
  const requestURI = `https://www.gov.uk/government/organisations/hm-revenue-customs/contact/income-tax-enquiries-for-individuals-pensioners-and-employees`;
  return (
    <>
      <hr
        className='govuk-section-break govuk-section-break--l govuk-section-break--visible'
        role='presentation'
        aria-hidden='true'
        data-testid='gethelp-hr-element'
      />
      <h2 className='govuk-heading-m'>{t('GET_HELP')}</h2>
      <div className='govuk-body'>
        <a
          className='govuk-link'
          rel='noreferrer noopener'
          target='_blank'
          href={requestURI}
          data-tracking-type='Outbound'
          data-tracking-target={`Contact the Income Tax helpline <${title}> <${requestURI}>`}
        >
          {t('CONTACT_THE_INCOME_TAX_HELPLINE')}
        </a>
        {t('TO_GET_HELP_WITH_CLAIM')}
      </div>
    </>
  );
};

export default GetHelp;
