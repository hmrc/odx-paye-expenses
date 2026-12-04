import React, { ReactNode, useEffect, useState, useContext } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { isSingleEntity } from '../../../helpers/utils';
import C11nEnv from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';
import { PageListContext } from '../../../helpers/HMRCAppContext';
import { ReadOnlyDefaultFormContext } from '../../../helpers/HMRCAppContext';

export default function HmrcOdxGdsSummaryCard(props) {
  const { children, getPConnect, useType, label, cardTitle, title, configAlternateDesignSystem } = props;
  const { updatePageListContext } = useContext(PageListContext);
  const thePConn: C11nEnv = getPConnect();
  const containerItemID = thePConn.getContextName();
  const [pageReference, setPageReference] = useState('');
  const { t } = useTranslation();
  const [formElms, setFormElms] = useState<ReactNode[]>([]); // Initialize as an empty array of React Nodes
  const resolvedLabel = cardTitle ?? title ?? label ?? (thePConn.getInheritedProps() as any)?.label;
  const { hiddenText = '', shouldHideLinks = false } = configAlternateDesignSystem || {};

  useEffect(() => {
    const elms: string[] = [];
    let finalELms: string[] = [];
    const region = children[0] ? children[0].props.getPConnect() : null;
    setPageReference(region.getPageReference());
    if (region?.getChildren()) {
      region.getChildren().forEach(child => {
        child.getPConnect().setInheritedProp('readOnly', true);
        elms.push(child.getPConnect().getComponent());
        if (useType === 1) {
          finalELms = elms.slice(0, -1);
        } else {
          finalELms = elms.slice(0);
        }
      });
      setFormElms(finalELms);
    }
  }, [children[0]]);

  const handleOnClick = (action: 'remove' | 'change') => {
    if (updatePageListContext) {
      updatePageListContext(thePConn);
    }

    switch (action) {
      case 'remove':
        getPConnect().setValue('.UserActions', 'Remove');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      case 'change':
        getPConnect().setValue('.UserActions', 'Amend');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      default:
        break;
    }
  };

  return (
    <div className='govuk-summary-card'>
      <div className='govuk-summary-card__title-wrapper'>
        <h3 className='govuk-summary-card__title'>{resolvedLabel}</h3>
        <ul className='govuk-summary-card__actions'>
          {!shouldHideLinks && (
            <>
              {!isSingleEntity(pageReference, getPConnect) && (
                <li className='govuk-summary-card__action remove-link'>
                  {' '}
                  <a
                    className='govuk-link'
                    href='#'
                    onClick={event => {
                      event.preventDefault();
                      handleOnClick('remove');
                    }}
                  >
                    {t('GDS_ACTION_REMOVE')}
                    <span className='govuk-visually-hidden'>{hiddenText && `${hiddenText} ${t('FROM_THE_LIST')}`}</span>
                  </a>
                </li>
              )}
              <li className='govuk-summary-card__action'>
                {' '}
                <a
                  className='govuk-link'
                  href='#'
                  onClick={event => {
                    event.preventDefault();
                    handleOnClick('change');
                  }}
                >
                  {t('GDS_ACTION_CHANGE')}
                  <span className='govuk-visually-hidden'>{hiddenText}</span>
                </a>
              </li>
            </>
          )}
        </ul>
      </div>
      <div className='govuk-summary-card__content'>
        <ReadOnlyDefaultFormContext.Provider value={{ hasBeenWrapped: true }}>
          <dl className='govuk-summary-list'>
            {formElms.map(field => {
              return <React.Fragment key={(field as any).props.label}>{field}</React.Fragment>;
            })}
          </dl>
        </ReadOnlyDefaultFormContext.Provider>
      </div>
    </div>
  );
}

HmrcOdxGdsSummaryCard.propTypes = {
  getPConnect: PropTypes.func.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired
};
