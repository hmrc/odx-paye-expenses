import { useContext, useEffect, useState } from 'react';
import { TextInput as GDSTextInput, VisuallyHidden } from 'hmrc-gds-react-components';
import useIsOnlyField from '../../../helpers/hooks/QuestionDisplayHooks';
import ReadOnlyDisplay from '../../../BaseComponents/ReadOnlyDisplay/ReadOnlyDisplay';
import { registerNonEditableField } from '../../../helpers/hooks/QuestionDisplayHooks';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import GDSCheckAnswers from '../../../BaseComponents/CheckAnswer/index';
import { ErrorMsgContext } from '../../../helpers/HMRCAppContext';
import { checkErrorMsgs } from '../../../helpers/utils';
import maxLengthToInputWidthClass from '../../../helpers/MaxLengthToInputWidthClass';
import { useTranslation } from 'react-i18next';

export default function TextInput(props) {
  const {
    getPConnect,
    value = '',
    placeholder,
    validatemessage,
    onChange,
    helperText,
    fieldMetadata,
    readOnly,
    disabled,
    name,
    testId,
    configAlternateDesignSystem
  } = props;

  const { t } = useTranslation();

  const thePConn = getPConnect();
  const actionsApi = thePConn.getActionsApi();
  const propName = thePConn.getStateProps().value;
  const fieldId = propName?.split('.')?.pop();
  const formattedPropertyName = name || fieldId;

  const isComplexQuestionPage = PCore.getStoreValue('isComplexQuestionPage', '', 'app');

  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  // @ts-ignore
  const [errorMessage, setErrorMessage] = useState(localizedVal(validatemessage));
  const { errorMsgs } = useContext(ErrorMsgContext);

  useEffect(() => {
    const found = checkErrorMsgs(errorMsgs, fieldId, formattedPropertyName);
    if (!found) {
      setErrorMessage(validatemessage);
    } else {
      setErrorMessage(found.message.message);
    }
  }, [validatemessage, errorMsgs]);

  registerNonEditableField(!!disabled);

  const handleChange = evt => {
    if (name === 'content-pyPostalCode') {
      const selectedValue = evt.target.value === placeholder ? '' : evt.target.value;
      handleEvent(actionsApi, 'changeNblur', propName, selectedValue);
    }
  };

  let label = props.label;
  const { isOnlyField, overrideLabel } = useIsOnlyField(props.displayOrder);
  if (isOnlyField && !readOnly) label = overrideLabel.trim() ? overrideLabel : label;

  const maxLength = fieldMetadata?.maxLength;

  if (readOnly && configAlternateDesignSystem?.ShowChangeLink) {
    return (
      <GDSCheckAnswers
        label={props.label}
        value={value}
        name={formattedPropertyName}
        stepId={configAlternateDesignSystem.stepId}
        hiddenText={configAlternateDesignSystem.hiddenText}
        getPConnect={getPConnect}
        required={false}
        disabled={false}
        validatemessage=''
        onChange={undefined}
        readOnly={false}
        testId=''
        helperText={helperText}
        hideLabel={false}
        placeholder={placeholder}
      />
    );
  }

  if (readOnly) {
    return <ReadOnlyDisplay label={label} value={value} name={name} />;
  }

  const extraInputProps: React.HTMLProps<HTMLInputElement> = {
    onChange,
    value,
    onKeyDown: evt => {
      if (evt.key === 'Enter') {
        evt.preventDefault();
      }
    }
  };

  // TODO Investigate more robust way to check if we should display as password
  if (fieldMetadata?.displayAs === 'pxPassword') {
    extraInputProps.type = 'password';
  }

  if (fieldMetadata?.displayAs === 'pxEmail') {
    // @ts-ignore
    extraInputProps.type = 'email';
  }

  if (fieldMetadata?.displayAs === 'pxPhone') {
    // @ts-ignore
    extraInputProps.type = 'tel';
  }

  if (fieldMetadata?.displayAs === 'Decimal') {
    extraInputProps.inputMode = 'decimal';
    extraInputProps.spellCheck = false;
  }

  // Sets autocomplete only when explicitly configured for the design system.
  if (configAlternateDesignSystem?.autocomplete !== undefined) {
    extraInputProps.autoComplete ??= configAlternateDesignSystem.autocomplete;
  }

  const labelClassName = isComplexQuestionPage ? 'govuk-label--m' : '';
  const inputName = name || fieldId;
  const input = (
    <GDSTextInput.Input
      {...extraInputProps}
      name={inputName}
      placeholder={placeholder}
      disabled={disabled || false}
      className={maxLengthToInputWidthClass(maxLength)}
      data-test-id={testId}
      onBlur={e => handleChange(e)}
    />
  );

  const { prefix, suffix } = configAlternateDesignSystem ?? {};
  const wrappedInput =
    prefix || suffix ? (
      <GDSTextInput.InputWrapper>
        {prefix && <GDSTextInput.Prefix>{prefix}</GDSTextInput.Prefix>}
        {input}
        {suffix && <GDSTextInput.Suffix>{suffix}</GDSTextInput.Suffix>}
      </GDSTextInput.InputWrapper>
    ) : (
      input
    );

  return (
    <GDSTextInput.Root id={fieldId}>
      {isOnlyField ? (
        <GDSTextInput.LabelWrapper>
          <GDSTextInput.Label className={labelClassName} isPageHeading>
            {label}
          </GDSTextInput.Label>
        </GDSTextInput.LabelWrapper>
      ) : (
        <GDSTextInput.Label className={labelClassName}>
          {label}
        </GDSTextInput.Label>
      )}
      {helperText && <GDSTextInput.Hint>{helperText}</GDSTextInput.Hint>}
      {errorMessage && (
        <GDSTextInput.Error>
          <VisuallyHidden>{t('ERROR')}:</VisuallyHidden>{' '}
          {errorMessage}
        </GDSTextInput.Error>
      )}
      {wrappedInput}
    </GDSTextInput.Root>
  );
}
