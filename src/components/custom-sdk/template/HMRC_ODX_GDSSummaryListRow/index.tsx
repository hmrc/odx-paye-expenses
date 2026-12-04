import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { isSingleEntity } from '../../../helpers/utils';

export default function HmrcOdxGdsSummaryListRow(props) {
  const { children, getPConnect, useType, configAlternateDesignSystem } = props;

  const [formElms, setFormElms] = useState([]); // Initialize as an empty array of React Nodes

  const pConn = getPConnect();
  const containerItemID = pConn.getContextName();
  const { t } = useTranslation();
  const [pageReference, setPageReference] = useState('');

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

  const handleOnClick = (event, action: string) => {
    event.preventDefault();
    switch (action) {
      case t('remove'):
        getPConnect().setValue('.UserActions', 'Remove');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      case t('change'):
        getPConnect().setValue('.UserActions', 'Amend');
        getPConnect().getActionsApi().finishAssignment(containerItemID);
        break;
      default:
        break;
    }
  };

  const hiddenText = configAlternateDesignSystem?.hiddenText;
  const formFieldProps = formElms[0]?.props;

  return (
    formFieldProps?.visibility && (
      <div className='govuk-summary-list__row'>
        <dt className='govuk-summary-list__key govuk-!-font-weight-regular'>{formFieldProps?.value}</dt>
        <dd className='govuk-summary-list__actions'>
          {isSingleEntity(pageReference, getPConnect) ? (
            <a className='govuk-link' href='#' onClick={e => handleOnClick(e, 'change')}>
              {t('GDS_ACTION_CHANGE')}
              <span className='govuk-visually-hidden'>{hiddenText}</span>
            </a>
          ) : (
            <ul className='govuk-summary-list__actions-list'>
              <li className='govuk-summary-list__actions-list-item'>
                <a className='govuk-link' href='#' onClick={e => handleOnClick(e, 'change')}>
                  {t('GDS_ACTION_CHANGE')}
                  <span className='govuk-visually-hidden'>{hiddenText}</span>
                </a>
              </li>
              <li className='govuk-summary-list__actions-list-item'>
                <a className='govuk-link' href='#' onClick={e => handleOnClick(e, 'remove')}>
                  {t('GDS_ACTION_REMOVE')}
                  <span className='govuk-visually-hidden'>
                    {hiddenText} {t('FROM_THE_LIST')}
                  </span>
                </a>
              </li>
            </ul>
          )}
        </dd>
      </div>
    )
  );
}

HmrcOdxGdsSummaryListRow.propTypes = {
  getPConnect: PropTypes.func.isRequired,
  children: PropTypes.arrayOf(PropTypes.node).isRequired
};
