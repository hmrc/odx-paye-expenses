import { useContext, useEffect, useState } from 'react';
import useIsOnlyField from '../../../helpers/hooks/QuestionDisplayHooks';
import Utils from '@pega/react-sdk-components/lib/components/helpers/utils';
import { checkStatus } from '../../../helpers/utils';
import handleEvent from '@pega/react-sdk-components/lib/components/helpers/event-utils';
import ReadOnlyDisplay from '../../../BaseComponents/ReadOnlyDisplay/ReadOnlyDisplay';
import GDSCheckAnswers from '../../../BaseComponents/CheckAnswer/index';
import { ReadOnlyDefaultFormContext, ErrorMsgContext } from '../../../helpers/HMRCAppContext';
import { RadioButtonGroup } from 'hmrc-gds-react-components';
import { t } from 'i18next';
import { checkErrorMsgs } from '../../../helpers/utils';

export default function RadioButtons(props) {
  const {
    getPConnect,
    validatemessage,
    helperText,
    readOnly,
    value,
    name,
    configAlternateDesignSystem,
    fieldMetadata,
    placeholder
  } = props;

  const { hasBeenWrapped } = useContext(ReadOnlyDefaultFormContext);
  let label = props.label;
  const { isOnlyField, overrideLabel } = useIsOnlyField(props.displayOrder);
  if (isOnlyField && !readOnly) label = overrideLabel.trim() ? overrideLabel : label;

  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  // @ts-ignore
  const [errorMessage, setErrorMessage] = useState(localizedVal(validatemessage));
  useEffect(() => {
    // @ts-ignore
    setErrorMessage(localizedVal(validatemessage));
  }, [validatemessage]);

  const thePConn = getPConnect();
  const theConfigProps = thePConn.getConfigProps();
  const className = thePConn.getCaseInfo().getClassName();
  // theOptions will be an array of JSON objects that are literally key/value pairs.
  //  Ex: [ {key: "Basic", value: "Basic"} ]
  const theOptions = Utils.getOptionList(theConfigProps, thePConn.getDataObject());
  const selectedOption = theOptions.find(option => option.key === value);

  const { errorMsgs } = useContext(ErrorMsgContext);
  const actionsApi = thePConn.getActionsApi();
  const propName = thePConn.getStateProps().value;
  const fieldId = propName?.split('.')?.pop();
  useEffect(() => {
    const found = checkErrorMsgs(errorMsgs, fieldId);

    if (found?.message?.message) {
      setErrorMessage(found.message.message);
    } else {
      setErrorMessage(localizedVal(validatemessage));
    }
  }, [errorMsgs, validatemessage, fieldId]);

  let configProperty = thePConn.getRawMetadata()?.config?.value || '';
  configProperty = configProperty.startsWith('@P') ? configProperty.substring(3) : configProperty;
  configProperty = configProperty.startsWith('.') ? configProperty.substring(1) : configProperty;

  const metaData = Array.isArray(fieldMetadata) ? fieldMetadata.filter(field => field?.classID === className)[0] : fieldMetadata;
  let displayName = metaData?.datasource?.propertyForDisplayText;
  displayName = displayName?.slice(displayName.lastIndexOf('.') + 1);
  const localeContext = metaData?.datasource?.tableType === 'DataPage' ? 'datapage' : 'associated';
  const localeClass = localeContext === 'datapage' ? '@baseclass' : className;
  const localeName = localeContext === 'datapage' ? metaData?.datasource?.name : configProperty;
  const localePath = localeContext === 'datapage' ? displayName : localeName;

  let displayValue = null;
  if (selectedOption && selectedOption.value) {
    displayValue = selectedOption.value;
  }
  const inprogressStatus = checkStatus();

  if (hasBeenWrapped && configAlternateDesignSystem?.ShowChangeLink && inprogressStatus === 'Open-InProgress') {
    return (
      <GDSCheckAnswers
        label={props.label}
        value={thePConn.getLocalizedValue(displayValue, localePath, thePConn.getLocaleRuleNameFromKeys(localeClass, localeContext, localeName))}
        name={name}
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
        placeholder={placeholder}
        hideLabel={false}
      />
    );
  }
  if (readOnly) {
    return (
      <ReadOnlyDisplay
        label={label}
        value={thePConn.getLocalizedValue(displayValue, localePath, thePConn.getLocaleRuleNameFromKeys(localeClass, localeContext, localeName))}
      />
    );
  }

  const handleChange = event => {
    handleEvent(actionsApi, 'changeNblur', propName, event.target.value);
  };

  const exclusiveOptions = [t('ANOTHER_EMPLOYMENT'), t('OTHER_EMPLOYMENT')];

  const radioOptions = theOptions.flatMap(option => {
    const localizedLabel = thePConn.getLocalizedValue(
      option.value,
      localePath,
      thePConn.getLocaleRuleNameFromKeys(
        localeClass,
        localeContext,
        localeName
      )
    );

    let labelText = localizedLabel;
    let hintText;

    if (localizedLabel?.includes('!!hint!!')) {
      const [mainLabel, optionHint] = localizedLabel.split('!!hint!!');
      labelText = mainLabel;
      hintText = optionHint;
    }

    const radioOption = {
      value: option.key,
      label: labelText,
      hintText
    };

    if (exclusiveOptions.includes(labelText)) {
      return [
        { divider: t('EXCLUSIVEOPTION_OR') },
        radioOption
      ];
    }

    return [radioOption];
  });

  return (
    <RadioButtonGroup
      {...props}
      id={fieldId}
      name={name}
      label={label}
      options={radioOptions}
      value={value}
      onChange={handleChange}
      inline={theConfigProps.inline}
      legendIsHeading={isOnlyField}
      legendClassOverrides={!isOnlyField ? 'govuk-fieldset__legend--m' : undefined}
      errorText={errorMessage}
      errorPrefix={t('ERROR')}
      hintText={helperText}
    />
  );
}
