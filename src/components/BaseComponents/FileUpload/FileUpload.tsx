//@ts-nocheck
import React, { useRef } from 'react';
import FormGroup from '../FormGroup/FormGroup';
import { Button } from 'hmrc-gds-react-components';
import { ButtonVariant } from 'hmrc-gds-react-components';
import { classBuilder } from '../../override-sdk/widget/helpers/classBuilder';
import { isNonEmptyString } from '../../override-sdk/widget/helpers/typeGuards';
const FILE_INPUT_TYPE = 'file';

export const FileUpload = ({
  id,
  name,
  label,
  labelIsHeading = false,
  hintText,
  errorText = '',
  labelClasses = '',
  inputClasses = '',
  inputProps = {},
  buttonText,
  buttonProps = {}
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const hasError = isNonEmptyString(errorText);
  const hasCustomButtonText = buttonText !== undefined && buttonText !== '';

  const inputStyles = classBuilder([
    'govuk-file-upload',
    hasError ? 'govuk-file-upload--error' : '',
    hasCustomButtonText ? 'govuk-visually-hidden' : '',
    inputClasses
  ]);

  const openFilePicker = (): void => {
    inputRef.current?.click();
  };

  const ariaDescribedBy = [hintText ? `${id}-hint` : '', errorText ? `${id}-error` : ''].filter(Boolean).join(' ');

  return (
    <FormGroup
      fieldId={id}
      name={name}
      label={label}
      labelIsHeading={labelIsHeading}
      hintText={hintText}
      errorText={errorText}
      extraLabelClasses={labelClasses}
    >
      {hasCustomButtonText && (
        <Button
          {...buttonProps}
          text={buttonText}
          type='button'
          variant={buttonProps.variant ?? ButtonVariant.Secondary}
          onClick={openFilePicker}
          disabled={inputProps.disabled || buttonProps.disabled}
          aria-describedby={buttonProps['aria-describedby'] ?? ariaDescribedBy}
        />
      )}
      <input
        {...inputProps}
        ref={node => {
          inputRef.current = node;
          const forwardedRef = inputProps.ref;
          if (typeof forwardedRef === 'function') {
            forwardedRef(node);
          } else if (forwardedRef) {
            forwardedRef.current = node;
          }
        }}
        id={id}
        name={name}
        type={FILE_INPUT_TYPE}
        className={inputStyles}
        aria-describedby={ariaDescribedBy || undefined}
        aria-invalid={hasError ? 'true' : undefined}
        tabIndex={hasCustomButtonText ? -1 : inputProps.tabIndex}
        aria-hidden={hasCustomButtonText ? true : inputProps['aria-hidden']}
      />
    </FormGroup>
  );
};
