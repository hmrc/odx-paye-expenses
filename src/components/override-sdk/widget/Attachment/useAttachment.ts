import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { isNonEmptyString } from '../helpers/typeGuards';
import { usePegaAttachment } from './usePegaAttachment';
import { getStatusTagColor, getStatusTagText } from './AttachmentUtils';

const getAttachmentFileMeta = (file: any) => {
  const propsMeta = file?.props?.meta;
  if (isNonEmptyString(propsMeta)) return propsMeta;

  const topLevelMeta = file?.meta;
  if (isNonEmptyString(topLevelMeta)) return topLevelMeta;

  return undefined;
};

const isAttachmentFileError = (file: any) => {
  return Boolean(file?.props?.error ?? file?.error);
};

const getAttachmentErrorText = (file: any) => {
  if (!isAttachmentFileError(file)) return undefined;
  return getAttachmentFileMeta(file);
};

const getFirstSpecificAttachmentError = (files: any[]) => {
  return files.map(file => getAttachmentErrorText(file)).find(message => isNonEmptyString(message));
};

export const useAttachment = ({ readOnlyDefaultFormContext, errorsContext, isOnlyFieldHook, translationConfig, ...props }: any) => {
  void readOnlyDefaultFormContext;
  const { translator, keys } = translationConfig;
  const pConn = props.getPConnect();

  const pegaOutput = usePegaAttachment({
    // defaults required by pega logic but not used by hmrc
    editMode: '',
    isTableFormatter: false,
    validatemessage: '',
    onChange: () => {},
    readOnly: false,
    testId: '',
    hideLabel: false,
    helperText: '',
    disabled: false,
    required: false,
    ...props
  });

  const fieldName: string = pConn.getStateProps().value;
  const fieldId = fieldName?.split('.')?.pop() ?? '';
  const formattedPropertyName = props.name ?? fieldId;

  const [statusMessage, setStatusMessage] = useState('');
  const { errorMsgs = [], refreshValidationSummary } = (useContext(errorsContext) ?? {}) as {
    errorMsgs?: Array<{ message?: { fieldId?: string; message?: string } }>;
    refreshValidationSummary?: () => void;
  };
  const hasMounted = useRef(false);
  const refreshValidationSummaryRef = useRef(refreshValidationSummary);

  useEffect(() => {
    refreshValidationSummaryRef.current = refreshValidationSummary;
  });

  const onFileInputChange = event => {
    pegaOutput.onFileAdded(event);
    refreshValidationSummaryRef.current?.();
  };

  const runtimeFiles = pegaOutput.files as any[];

  const runtimeFilesSummaryState = runtimeFiles
    .map(file => {
      const fileId = file?.props?.id ?? file?.ID ?? '';
      const inProgress = file?.inProgress ? '1' : '0';
      const progress = file?.props?.progress ?? '';
      const hasError = (file?.props?.error ?? file?.error) ? '1' : '0';
      return `${fileId}:${inProgress}:${progress}:${hasError}`;
    })
    .join('|');

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    refreshValidationSummaryRef.current?.();
  }, [runtimeFilesSummaryState]);

  const files = runtimeFiles.map((file, fileIndex) => ({
    fileId: file.ID,
    fileName: file.props?.name ?? '',
    statusTagText: getStatusTagText(file, translator, keys.STATUSES),
    statusTagColor: getStatusTagColor(file),
    isFileUploading: file.inProgress === true && !file.responseProps?.ID,
    fileHref: file.responseProps?.attachmentURL ?? '',
    removable: true,
    errorText: getAttachmentErrorText(file),
    handleRemoveFile: e => {
      e.preventDefault();
      pegaOutput.deleteFile(file, fileIndex);
      refreshValidationSummary?.();
      setStatusMessage(
        translator(keys.REMOVE_STATUS_MESSAGE, {
          fileName: file.responseProps?.name ?? ''
        })
      );
    },
    handleDownloadFile: e => {
      e.preventDefault();
      pegaOutput.onFileDownload(file);
    }
  }));

  const errorMessage = useMemo(() => {
    if (props.name === undefined) return;

    const specificAttachmentError = getFirstSpecificAttachmentError(runtimeFiles);
    if (specificAttachmentError) {
      return specificAttachmentError;
    }

    const summaryError = errorMsgs.find(element => element.message?.fieldId?.startsWith(props.name));

    return (summaryError?.message?.message as string | undefined) ?? props.validatemessage;
  }, [props.validatemessage, errorMsgs, props.name, runtimeFiles]);

  const inputProps = {
    disabled: props.disabled,
    required: props.required,
    multiple: props.allowMultiple === 'true',
    accept: props.extensions,
    ref: pegaOutput.fileInputRef,
    onChange: onFileInputChange
  };

  const headingConfig = useMemo(
    () => ({
      show: isNonEmptyString(props.label)
    }),
    [props.label]
  );

  const hintConfig = useMemo(
    () => ({
      show: isNonEmptyString(props.helperText)
    }),
    [props.helperText]
  );

  const errorPrefix = translator(keys.ERROR);
  const removeLinkText = translator(keys.REMOVE);

  const { isOnlyField, overrideLabel } = isOnlyFieldHook(props.displayOrder);

  const uploadProgressMessage = useMemo(() => {
    if (files.length === 0) return undefined;

    const totalFiles = pegaOutput.files.length;

    const uploadedFiles = pegaOutput.files.filter(f => {
      const hasError = f.props?.error ?? false;
      const isComplete = (!f.inProgress && f.props?.progress === 100) || Boolean(f.responseProps?.ID);
      return isComplete && !hasError;
    }).length;

    const message =
      totalFiles === 1
        ? translator(keys.UPLOAD_PROGRESS_MESSAGE.SINGLE, {
            uploaded: uploadedFiles,
            total: totalFiles
          })
        : translator(keys.UPLOAD_PROGRESS_MESSAGE.MULTIPLE, {
            uploaded: uploadedFiles,
            total: totalFiles
          });

    return message;
  }, [files]);

  const hasOverrideLabel = isOnlyField && props.readOnly === false && isNonEmptyString(overrideLabel);

  const chosenLabel = hasOverrideLabel ? overrideLabel : props.label;

  return {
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
  };
};
