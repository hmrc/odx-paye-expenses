import { createElement } from 'react';
import { useTranslation } from 'react-i18next';
import { GOVUKFooter, VisuallyHidden, PageTemplate } from 'hmrc-gds-react-components';

type FooterLink = {
  href: string;
  labelKey: string;
  newTabTextKey: string;
  lang?: string;
  hrefLang?: string;
};

const footerLinks: FooterLink[] = [
  {
    href: 'cookies',
    labelKey: 'COOKIES',
    newTabTextKey: 'OPENS_IN_NEW_TAB'
  },
  {
    href:
      'https://www.gov.uk/government/publications/data-protection-act-dpa-information-hm-revenue-and-customs-hold-about-you',
    labelKey: 'PRIVACY_POLICY',
    newTabTextKey: 'OPENS_IN_NEW_TAB'
  },
  {
    href: 'https://www.tax.service.gov.uk/help/terms-and-conditions',
    labelKey: 'TERMS_CONDITIONS',
    newTabTextKey: 'OPENS_IN_NEW_TAB'
  },
  {
    href: 'https://www.gov.uk/help',
    labelKey: 'HELP',
    newTabTextKey: 'OPENS_IN_NEW_TAB'
  },
  {
    href:
      'https://www.gov.uk/government/organisations/hm-revenue-customs/contact',
    labelKey: 'CONTACT',
    newTabTextKey: 'OPENS_IN_NEW_TAB'
  },
  {
    href: 'https://www.gov.uk/cymraeg',
    labelKey: 'CYMRAEG',
    newTabTextKey: 'OPENS_IN_NEW_TAB_WELSH',
    lang: 'cy',
    hrefLang: 'cy'
  }
];

export default function AppFooter() {
  const { t } = useTranslation();

  return (
    <PageTemplate.Footer>
      <GOVUKFooter.Root>
        <GOVUKFooter.WidthContainer>
          <GOVUKFooter.Crown />

          <GOVUKFooter.Meta>
            <GOVUKFooter.MetaItem grow>
              <GOVUKFooter.InlineListHeading>
                {t('SUPPORT_LINKS')}
              </GOVUKFooter.InlineListHeading>

              <GOVUKFooter.InlineList>
                {footerLinks.map(link => (
                  <GOVUKFooter.ListItem key={link.href} variant='inline'>
                    {createElement(
                      GOVUKFooter.Link,
                      {
                        href: link.href,
                        opensInNewTab: true,
                        lang: link.lang,
                        hrefLang: link.hrefLang
                      },
                      t(link.labelKey),
                      ' ',
                      createElement(
                        VisuallyHidden,
                        null,
                        t(link.newTabTextKey)
                      )
                    )}
                  </GOVUKFooter.ListItem>
                ))}
              </GOVUKFooter.InlineList>

              <GOVUKFooter.LicenceLogo />

              <GOVUKFooter.LicenceDescription>
                {t('FOOTER_LISCENSE_P1')}
                <GOVUKFooter.LicenceLink opensInNewTab={true}>
                  {t('FOOTER_LISCENSE_LINK')}
                  <VisuallyHidden>{t('OPENS_IN_NEW_TAB')}</VisuallyHidden>
                </GOVUKFooter.LicenceLink>
                {t('FOOTER_LISCENSE_P2')}
              </GOVUKFooter.LicenceDescription>
            </GOVUKFooter.MetaItem>

            <GOVUKFooter.MetaItem>
              <GOVUKFooter.CopyrightLink opensInNewTab={true}>
                {t('COPYRIGHT')}
                <VisuallyHidden>{t('OPENS_IN_NEW_TAB')}</VisuallyHidden>
              </GOVUKFooter.CopyrightLink>
            </GOVUKFooter.MetaItem>
          </GOVUKFooter.Meta>
        </GOVUKFooter.WidthContainer>
      </GOVUKFooter.Root>
    </PageTemplate.Footer>
  );
}
