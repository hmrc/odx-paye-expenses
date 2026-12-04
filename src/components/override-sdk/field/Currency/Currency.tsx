import React, { useState, useEffect, useContext } from 'react';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import { getCurrencyCharacters, getCurrencyOptions } from './currency-utils';
import GDSCheckAnswers from '../../../BaseComponents/CheckAnswer';
import { ReadOnlyDefaultFormContext } from '../../../helpers/HMRCAppContext';
import ReadOnlyDisplay from '../../../BaseComponents/ReadOnlyDisplay/ReadOnlyDisplay';
import { format } from '@pega/react-sdk-components/lib/components/helpers/formatters';
import maxLengthToInputWidthClass from '../../../helpers/MaxLengthToInputWidthClass';
import useIsOnlyField from '../../../helpers/hooks/QuestionDisplayHooks';
import { useTranslation } from 'react-i18next';
import { checkErrorMsgs } from '../../../helpers/utils';
import { ErrorMsgContext } from '../../../helpers/HMRCAppContext';
import { TextInput, VisuallyHidden } from 'hmrc-gds-react-components';

export default function Currency(props) {
  const {
    getPConnect,
    label,
    required,
    disabled,
    value = '',
    validatemessage,
    readOnly,
    helperText,
    currencyISOCode = 'USD',
    configAlternateDesignSystem,
    displayOrder
  } = props;
  const { additionalHelperText, ShowChangeLink, stepId, cyLabel, cyHelperText, cyAdditionalHelperText } = configAlternateDesignSystem || {};

  const { t } = useTranslation();
  const { hasBeenWrapped } = useContext(ReadOnlyDefaultFormContext);
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const pConn = getPConnect();
  const actions = pConn.getActionsApi();
  const propName = pConn.getStateProps().value;
  const fieldId = propName?.split('.')?.pop();
  const propertyContext = getPConnect().options.pageReference ? getPConnect().options.pageReference.split('.').pop() : '';
  const name = `${propertyContext}-${fieldId}`;
  const [errorMessage, setErrorMessage] = useState(validatemessage);
  const { errorMsgs } = useContext(ErrorMsgContext);

  useEffect(() => {
    const found = checkErrorMsgs(errorMsgs, fieldId, propName);
    if (!found) {
      setErrorMessage(validatemessage);
    } else {
      setErrorMessage(found.message.message);
    }
  }, [validatemessage, errorMsgs]);

  const [currValue, setCurrValue] = useState(value);
  const [displayHelperText, setDisplayHelperText] = useState(helperText);
  const [displayAdditionalHelperText, setDisplayAdditionalHelperText] = useState(additionalHelperText);
  const [theCurrSym, setCurrSym] = useState('£');
  const [, setCurrDec] = useState('.');
  const [, setCurrSep] = useState(',');
  const { isOnlyField } = useIsOnlyField(displayOrder);
  const theCurrencyOptions = getCurrencyOptions(currencyISOCode);
  const formattedValue = format(value, pConn.getComponentName().toLowerCase(), theCurrencyOptions);

  useEffect(() => {
    const theSymbols = getCurrencyCharacters(currencyISOCode);
    setCurrSym(theSymbols.theCurrencySymbol);
    setCurrDec(theSymbols.theDecimalIndicator);
    setCurrSep(theSymbols.theDigitGroupSeparator);
  }, [currencyISOCode]);

  useEffect(() => {
    setCurrValue(currValue);
  }, [value]);

  useEffect(() => {
    if (lang === 'cy') {
      if (cyHelperText) setDisplayHelperText(`${cyHelperText?.trim()}`);
      if (cyAdditionalHelperText) setDisplayAdditionalHelperText(`${cyAdditionalHelperText?.trim()}`);
    } else {
      setDisplayHelperText(helperText);
      setDisplayAdditionalHelperText(`${additionalHelperText ? additionalHelperText?.trim() : ''}`);
    }
  }, [lang]);

  const getFormattedValue = () => {
    let currencyValue = '0.00';

    if (Number.isNaN(value)) {
      currencyValue = value ? theCurrSym.concat(value) : theCurrSym.concat(currencyValue);
    } else {
      currencyValue = formattedValue || theCurrSym.concat(currencyValue);
    }
    return currencyValue;
  };

  if (hasBeenWrapped && ShowChangeLink) {
    const currencyValue = getFormattedValue();

    return (
      <GDSCheckAnswers
        label={lang === 'cy' && cyLabel ? cyLabel : label}
        value={currencyValue}
        name={currencyValue !== '£0.00' ? name : fieldId}
        stepId={stepId}
        getPConnect={getPConnect}
        required={false}
        disabled={false}
        validatemessage=''
        onChange={undefined}
        readOnly={false}
        testId=''
        hiddenText={configAlternateDesignSystem.hiddenText}
        helperText={displayHelperText}
        hideLabel={false}
      />
    );
  }

  if (readOnly) {
    const currencyValue = getFormattedValue();
    return <ReadOnlyDisplay label={lang === 'cy' && cyLabel ? cyLabel : label} value={currencyValue} name={name} />;
  }

  function currOnChange(event) {
    handleEvent(actions, 'change', propName, event?.target?.value);
  }

  function currOnBlur(event) {
    setCurrValue(event?.target?.value);
    handleEvent(actions, 'changeNblur', propName, event?.target?.value);
  }

  const combinedHelperText = `
    ${displayHelperText?.trim() !== '' ? displayHelperText : ''}
    ${displayAdditionalHelperText?.trim() !== '' ? displayAdditionalHelperText : ''}
  `.trim();

  const isComplexQuestionPage = PCore.getStoreValue('isComplexQuestionPage', '', 'app');
  const labelClassName = isComplexQuestionPage ? 'govuk-label--m' : '';
  const displayLabel = lang === 'cy' && cyLabel ? cyLabel : label;

  return (
    <TextInput.Root id={fieldId}>
      {isOnlyField ? (
        <TextInput.LabelWrapper>
          <TextInput.Label className={labelClassName} isPageHeading={!isComplexQuestionPage}>
            {displayLabel}
          </TextInput.Label>
        </TextInput.LabelWrapper>
      ) : (
        <TextInput.Label className={labelClassName}>
          {displayLabel}
        </TextInput.Label>
      )}
      {combinedHelperText && <TextInput.Hint>{combinedHelperText}</TextInput.Hint>}
      {errorMessage && (
        <TextInput.Error>
          <VisuallyHidden>{t('ERROR')}:</VisuallyHidden>{' '}
          {errorMessage}
        </TextInput.Error>
      )}
      <TextInput.InputWrapper>
        <TextInput.Prefix>{theCurrSym}</TextInput.Prefix>
        <TextInput.Input
          name={name}
          value={value}
          type='text'
          spellCheck={false}
          required={required}
          disabled={disabled}
          onChange={currOnChange}
          onBlur={currOnBlur}
          className={maxLengthToInputWidthClass(configAlternateDesignSystem?.expectedLength ? configAlternateDesignSystem.expectedLength : 10)}
          onKeyDown={evt => {
            if (evt.key === 'Enter') {
              evt.preventDefault();
            }
          }}
        />
      </TextInput.InputWrapper>
    </TextInput.Root>
  );
}
