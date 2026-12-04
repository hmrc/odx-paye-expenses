//@ts-nocheck
import React, { FC } from 'react';
import { FileUploadPatternProps } from './FileUploadPattern.types';
import { FileUpload } from '../FileUpload';
import { Link, SummaryList, Tag, Heading } from 'hmrc-gds-react-components';
import { makeErrorId, makeHintId } from '../../override-sdk/widget/helpers/attributeHelpers';
import { isNonEmptyArray, isNonEmptyString, toBoolean } from '../../override-sdk/widget/helpers/typeGuards';

const FileUploadPattern: FC<FileUploadPatternProps> = ({
  id,
  name,
  label,
  labelIsHeading = true,
  hintText,
  errorText = '',
  labelClasses = '',
  errorPrefix = 'Error',
  inputClasses = '',
  inputProps = {},
  removeLinkText = 'Remove',
  files = [],
  uploadProgressMessage,
  statusMessage = '',
  headingConfig = {},
  hintConfig = {}
}: FileUploadPatternProps) => {
  return (
    <>
      {toBoolean(headingConfig.show) && (
        <Heading headingLevel={1} className='govuk-heading-l' {...(headingConfig.props ?? {})}>
          {label}
        </Heading>
      )}

      {toBoolean(hintConfig.show) && (
        <div id={makeHintId(id)} className='govuk-hint' {...(hintConfig.props ?? {})}>
          {hintText}
        </div>
      )}

      {toBoolean(inputProps.multiple) && isNonEmptyArray(files) && (
        <p className='govuk-body' aria-live='polite'>
          {uploadProgressMessage}
        </p>
      )}

      {isNonEmptyString(statusMessage) && (
        <div className='govuk-visually-hidden' aria-live='polite' id='statusInformation'>
          {statusMessage}
        </div>
      )}

      {(toBoolean(inputProps.multiple) || !isNonEmptyArray(files)) && (
        <FileUpload
          id={id}
          name={name}
          label={label}
          labelIsHeading={labelIsHeading}
          labelClasses={labelClasses}
          hintText={!(hintConfig.show === true) ? hintText : undefined}
          inputProps={inputProps}
          errorText={errorText}
          inputClasses={inputClasses}
          errorPrefix={errorPrefix}
        />
      )}

      {isNonEmptyArray(files) && (
        <SummaryList.Root longKey>
          {files.map(file => (
            <SummaryList.Row key={file.fileId}>
              <SummaryList.Term>
                {isNonEmptyString(file.errorText) ? (
                  <div className='govuk-form-group govuk-form-group--error'>
                    {file.fileName}
                    <p id={makeErrorId(file.fileId)} className='govuk-error-message' tabIndex={-1}>
                      <span className='govuk-visually-hidden'>{`${errorPrefix}:`}</span> {file.errorText}
                    </p>
                  </div>
                ) : isNonEmptyString(file.statusTagText) && toBoolean(file.isFileUploading) ? (
                  file.fileName
                ) : (
                  <Link id={file.fileId} href={file.fileHref} onClick={file.handleDownloadFile} {...(file.downloadLinkProps ?? {})}>
                    {file.fileName}
                  </Link>
                )}
              </SummaryList.Term>
              <SummaryList.Value>
                {isNonEmptyString(file.statusTagText) ? <Tag colour={file.statusTagColor}>{file.statusTagText}</Tag> : null}
              </SummaryList.Value>
              <SummaryList.Actions>
                <SummaryList.ActionsList>
                  <SummaryList.ActionsListItem>
                    <SummaryList.ActionLink
                      href='#'
                      onClick={event => {
                        event.preventDefault();
                        file.handleRemoveFile?.(event);
                      }}
                      {...(file.removeLinkAttributes ?? {})}
                    >
                      {removeLinkText}
                      <span className='govuk-visually-hidden'>{file.fileName}</span>
                    </SummaryList.ActionLink>
                  </SummaryList.ActionsListItem>
                </SummaryList.ActionsList>
              </SummaryList.Actions>
            </SummaryList.Row>
          ))}
        </SummaryList.Root>
      )}
    </>
  );
};

export { FileUploadPattern };
