import { Attachment } from '@pega/pcore-pconnect-typedefs/attachment/types';
import { ErrorsContextType } from '../contexts/ErrorsContext';
import { ReadOnlyDefaultFormContextType } from '../contexts/ReadOnlyDefaultFormContext';
import { UseIsOnlyField } from '../hooks/useIsOnlyField';
import { OverridenComponent } from '../types/OverridenComponent.types';

export type TranslatorFn = (key: string, params?: Record<string, any>) => string;

export interface UploadProgressMessages {
  SINGLE: string;
  MULTIPLE: string;
}

export interface UploadStatuses {
  UPLOADED: string;
  UPLOADING: string;
}

export interface TranslationKeys {
  REMOVE: string;
  CHANGE: string;
  ERROR: string;
  STATUSES: UploadStatuses;
  UPLOAD_PROGRESS_MESSAGE: UploadProgressMessages;
  REMOVE_STATUS_MESSAGE: string;
  NO_DOCUMENT_UPLOADED: string;
}

export interface TranslationConfig {
  translator: TranslatorFn;
  keys: TranslationKeys;
}

export interface ConfigAlternateDesignSystem {
  ShowChangeLink?: boolean;
  stepId?: string;
  hiddenText?: string;
  autocomplete?: string;
}

export interface AttachmentProps extends OverridenComponent {
  value: any;
  name: string;
  allowMultiple: string;
  extensions: string;
  label: string;
  displayOrder?: string;
  status?: string;
  disabled?: boolean;
  required?: boolean;
  displayMode?: string;
  helperText?: string;
  readOnly?: boolean;
  testId?: string;
  hideLabel?: boolean;
  placeholder?: string;
  onBlur?: Function;
  configAlternateDesignSystem?: ConfigAlternateDesignSystem;

  _readOnlyDefaultFormContext: ReadOnlyDefaultFormContextType;
  _isOnlyFieldHook: UseIsOnlyField;
  _errorsContext: ErrorsContextType;
  _translationConfig: TranslationConfig;
}

export interface FileInfoProps {
  error?: boolean;
  errorText?: string;
  progress?: number;
}

export interface ResponseProps {
  ID?: string;
  fileName?: string;
  name?: string;
  category?: string;
  extension?: string;
  mimeType?: string;
  attachmentURL?: string;
  createUser?: string;
  createDateTime?: string;
  responseType?: string | null;
}

export interface FileUploadProps {
  ID: string;
  inProgress: boolean;
  handle?: string;
  label?: string;
  category?: string;
  delete?: boolean;
  props?: FileInfoProps;
  responseProps?: ResponseProps;
}
export interface AttachmentData {
  hasUploadedFiles: boolean;
  attachments: Attachment[];
  categoryName: string;
}
