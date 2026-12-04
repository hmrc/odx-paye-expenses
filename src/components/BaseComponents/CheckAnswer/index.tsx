import React, { useContext } from 'react';
import { PageListContext } from '../../helpers/HMRCAppContext';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import { useTranslation } from 'react-i18next';

interface HmrcOdxTestProps extends PConnFieldProps {
  // If any, enter additional props that only exist on this componentName
  name?: string;
  stepId?: any;
  hiddenText?: string;
}

// Duplicated runtime code from React SDK

// props passed in combination of props from property panel (config.json) and run time props from Constellation
// any default values in config.pros should be set in defaultProps at bottom of this file
export default function GDSCheckAnswers(props: HmrcOdxTestProps) {
  const COMMA_DELIMITED_FIELD = 'CSV';
  const { label, value, name, stepId, getPConnect, hiddenText, placeholder, helperText } = props;
  const { updatePageListContext } = useContext(PageListContext);
  const pConn = getPConnect();
  const containerItemID = pConn.getContextName();
  const { t } = useTranslation();
  let isCSV = false;

  if (name && name.includes(COMMA_DELIMITED_FIELD) && value.includes(',')) {
    isCSV = true;
  }

  const formattedValue = name && name.includes(COMMA_DELIMITED_FIELD) && value?.includes(',') 
    ? value.split(',').map((item: string) => item.trim())
    : value;

  const handleOnClick = event => {
    event.preventDefault();

    if (updatePageListContext) {
      updatePageListContext(pConn);
    }

    // Directly imitating PCore update value. Would prefer to use provided methods, like:
    // getPConnect().getActionsApi().updateFieldValue('caseInfo.content.NextStep', stepId);
    // but as these items may be part of a list, this attempts to set value on the list item also,
    // which is not expected.

    PCore.getStore().dispatch({
      type: 'SET_PROPERTY',
      payload: {
        reference: `caseInfo.content.NextStep`,
        value: stepId,
        initialValue: null,
        isImplicit: false,
        context: pConn.getContextName()
      }
    });
    pConn.getActionsApi().finishAssignment(containerItemID);
  };

  const isValueNotBlank = !!value && value !== ' ' && formattedValue !== 'Invalid Date' && value?.length > 0 && !value?.includes(',,');

  const placeholderOrHelperText = placeholder || helperText;

  const renderCYAValue = () => (!isValueNotBlank ? placeholderOrHelperText : formattedValue);

  return (
    <div className='govuk-summary-list__row'>
      <dt className='govuk-summary-list__key'>{label}</dt>
      <dd className='govuk-summary-list__value' data-is-csv={isCSV}>
        {isValueNotBlank && Array.isArray(formattedValue) ? (
          <>
            {formattedValue.map(item => (
              <React.Fragment key={item}>
                {item}
                <br />
              </React.Fragment>
            ))}
          </>
        ) : (
          renderCYAValue()
        )}
      </dd>
      <dd className='govuk-summary-list__actions'>
        <a href='#' className='govuk-link' onClick={handleOnClick} data-step-id={stepId}>
          {isValueNotBlank ? t('GDS_ACTION_CHANGE') : t('GDS_ACTION_ADD')}
          <span className='govuk-visually-hidden'> {hiddenText || label}</span>
        </a>
      </dd>
    </div>
  );
}
