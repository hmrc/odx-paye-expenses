import React, { useContext } from 'react';
import { FileUploadPattern } from '../../../BaseComponents/FileUploadPattern';
import { useAttachment } from './useAttachment';
import { SummaryRowHelper } from '../utility';

const isString = (input: any): input is string => typeof input === 'string' || input instanceof String;
const isNonEmptyString = (input: any): input is string => isString(input) && Boolean(input);

function Attachment(props: any) {
  const {
    chosenLabel,
    formattedPropertyName,
    fieldId,
    inputProps,
    errorPrefix,
    removeLinkText,
    files,
    errorMessage,
    headingConfig,
    hintConfig,
    statusMessage,
    uploadProgressMessage
  } = useAttachment(props);

  const { translator, keys } = props.translationConfig;
  const pConn = props.getPConnect();

  const { hasBeenWrapped } = useContext<{ hasBeenWrapped?: boolean }>(props.readOnlyDefaultFormContext);
  if (hasBeenWrapped !== undefined && hasBeenWrapped) {
    let fileDisplayText: string;

    if (files.length === 0) {
      fileDisplayText = translator(keys.NO_DOCUMENT_UPLOADED);
    } else if (files.length === 1) {
      fileDisplayText = files[0].fileName ?? '';
    } else {
      fileDisplayText = files
        .map(f => f.fileName)
        .filter(isNonEmptyString)
        .join(', ');
    }

    return (
      <SummaryRowHelper
        label={props.label}
        value={fileDisplayText}
        stepId={props.configAlternateDesignSystem?.stepId}
        pConnectObject={pConn}
        changeButtonText={translator(keys.CHANGE)}
        changeButtonHiddenText={props.configAlternateDesignSystem?.hiddenText ?? props.label}
        missingValueText={props.placeholder ?? props.helperText}
        isCSV
        onChangeAction={props.onChangeAction}
      />
    );
  }

  return (
    <FileUploadPattern
      label={chosenLabel}
      name={formattedPropertyName}
      id={fieldId}
      hintText={props.helperText}
      labelIsHeading={false}
      labelClasses='govuk-visually-hidden'
      inputProps={inputProps}
      errorPrefix={errorPrefix}
      removeLinkText={removeLinkText}
      files={files}
      errorText={errorMessage}
      headingConfig={headingConfig}
      hintConfig={hintConfig}
      statusMessage={statusMessage}
      uploadProgressMessage={uploadProgressMessage}
    />
  );
}

/**
 * Higher order component to pass through props
 * TODO: consider replacing with context
 */
const AttachmentWrapper = (wrapperProps: any) => (props: any) => <Attachment {...props} {...wrapperProps} />;

export { Attachment, AttachmentWrapper };
export default Attachment;
