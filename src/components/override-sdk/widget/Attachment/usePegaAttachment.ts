//@ts-nocheck
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { validateMaxSize } from '@pega/react-sdk-components/lib/components/helpers/attachmentShared';
import {
  clearFieldErrorMessages,
  deleteAttachments,
  getIconFromFileType,
  getMappedValue,
  insertAttachments,
  useDeepMemo,
  useFileDownload
} from './AttachmentUtils';
import type { AttachmentProps, OverrideFileObject } from './Attachment.types';

export const usePegaAttachment = (props: AttachmentProps) => {
  const { value, getPConnect, displayMode, editMode, isTableFormatter } = props;
  /* this is a temporary fix because required is supposed to be passed as a boolean and NOT as a string */
  let { required, disabled, allowMultiple } = props;
  const normalizeBooleanProp = (prop: unknown) => {
    return prop === true || (typeof prop === 'string' && prop === 'true');
  };

  [required, disabled, allowMultiple] = [required, disabled, allowMultiple].map(normalizeBooleanProp);
  const pConn = getPConnect();
  const localizationService = pConn.getLocalizationService();
  const actionSequencer = useMemo(() => PCore.getActionsSequencer(), []);
  const rawValue = pConn.getComponentConfig().value;
  const isAttachmentAnnotationPresent = typeof rawValue === 'object' ? false : rawValue?.includes('@ATTACHMENT');
  const { attachments, isOldAttachment } = isAttachmentAnnotationPresent ? value : PCore.getAttachmentUtils().prepareAttachmentData(value);
  let valueRef = (pConn.getStateProps() as any).value;
  valueRef = valueRef.indexOf('.') === 0 ? valueRef.substring(1) : valueRef;
  pConn.setReferenceList(`.${valueRef}`);
  const isMultiAttachmentInInlineEditTable = isTableFormatter && allowMultiple && editMode === 'tableRows';
  const [files, setFiles] = useState<any[]>(attachments);
  const overrideLocalState = useRef(false);
  const attachmentCount = useRef(attachments.length);
  const filesWithError = useRef<any[]>([]);
  const hasRehydratedFromCache = useRef(false);
  const multiAttachmentsInInlineEdit = useRef([]);
  const thumbnailURLs = useRef<any[]>([]);
  const contextName = pConn.getContextName();
  const onFileDownload = useFileDownload(contextName);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toggleUploadBegin, setToggleUploadBegin] = useState(false);

  const deleteFile = useCallback(
    (file, fileIndex) => {
      // Allow re-uploading the same file after deletion.
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      if (filesWithError.current.length > 0) {
        filesWithError.current = filesWithError.current.filter(fileWithError => fileWithError.props.id !== file.props.id);
        if (filesWithError.current.length === 0) {
          clearFieldErrorMessages(pConn);
        }
      }

      if (file.inProgress) {
        // @ts-ignore - Expected 1 arguments, but got 2.ts(2554)
        PCore.getAttachmentUtils().cancelRequest(file.props.id, contextName);
        actionSequencer.deRegisterBlockingAction(contextName).catch(() => {});
        setFiles(localFiles => {
          return localFiles.filter(localFile => localFile.props.id !== file.props.id);
        });
      } else {
        deleteAttachments([file], pConn, multiAttachmentsInInlineEdit.current, {
          allowMultiple,
          isOldAttachment,
          isMultiAttachmentInInlineEditTable,
          attachmentCount: attachmentCount.current,
          deleteIndex: fileIndex
        } as any);
        // Filter out without deleted file and reset the file indexes
        setFiles(localFiles => {
          let tempLocalFiles = [...localFiles];
          tempLocalFiles = tempLocalFiles.filter(localFile => localFile.props.id !== file.props.id);
          tempLocalFiles.forEach(localFile => {
            if (!localFile.props.error && !file.props.error) {
              const updatedDeleteIndex =
                localFile.responseProps.deleteIndex > fileIndex ? localFile.responseProps.deleteIndex - 1 : localFile.responseProps.deleteIndex;

              localFile.props.onDelete = () => deleteFile(localFile, updatedDeleteIndex);

              localFile.responseProps.deleteIndex = updatedDeleteIndex;
            }
          });
          return tempLocalFiles;
        });
        if (!file.props.error) {
          attachmentCount.current -= 1;
        }
      }

      setToggleUploadBegin(false);
    },
    [pConn]
  );

  const onUploadProgress = (id, ev) => {
    const progress = Math.floor((ev.loaded / ev.total) * 100);
    setFiles(localFiles => [
      ...localFiles.map(localFile => {
        if (localFile.props?.id === id) {
          localFile.inProgress = true;
          localFile.props.progress = progress;
        }
        return localFile;
      })
    ]);
  };

  const getFieldName = () => (pConn.getStateProps() as any).value;

  const getGenericAttachmentErrorMessage = () => {
    return localizationService.getLocalizedText('Error with one or more files');
  };

  const getFileErrorMeta = (file: any) => {
    const propsMeta = file?.props?.meta;
    if (typeof propsMeta === 'string' && propsMeta.trim().length > 0) {
      return propsMeta;
    }

    const topLevelMeta = file?.meta;
    if (typeof topLevelMeta === 'string' && topLevelMeta.trim().length > 0) {
      return topLevelMeta;
    }

    return undefined;
  };

  const isFileInErrorState = (file: any) => {
    return Boolean(file?.props?.error ?? file?.error);
  };

  const getLocalValidationFallbackMessage = (file: any) => {
    const maxAttachmentSize = PCore.getEnvironmentInfo().getMaxAttachmentSize() || '5';

    if (!validateMaxSize(file, maxAttachmentSize)) {
      return `The selected file must be smaller than ${maxAttachmentSize}MB`;
    }

    return undefined;
  };

  const syncFieldErrorMessages = (errorFiles: any[], fieldName = getFieldName()) => {
    clearFieldErrorMessages(pConn);

    if (errorFiles.length === 0) return;

    const messages = errorFiles.map(errorFile => {
      const normalizedMessage = (getFileErrorMeta(errorFile) || '').trim();
      return {
        type: 'error',
        message: normalizedMessage || getGenericAttachmentErrorMessage()
      };
    });

    PCore.getMessageManager().addMessages({
      messages,
      property: fieldName,
      pageReference: pConn.getPageReference(),
      context: contextName
    });
  };

  const repopulateFieldErrorMessages = (errorFiles: any[], fieldName = getFieldName()) => {
    syncFieldErrorMessages(errorFiles, fieldName);
  };

  const populateErrorAndUpdateRedux = file => {
    syncFieldErrorMessages(filesWithError.current);
    insertAttachments([file], pConn, multiAttachmentsInInlineEdit.current, {
      allowMultiple,
      isOldAttachment,
      isMultiAttachmentInInlineEditTable,
      attachmentCount: attachmentCount.current
    } as any);
  };

  const errorHandler = (isFetchCanceled, file) => {
    return error => {
      if (!isFetchCanceled(error)) {
        let uploadFailMsg = localizationService.getLocalizedText('Something went wrong');

        const serverValidationMessage = error?.response?.data?.errorDetails?.[0]?.localizedValue;

        if (typeof serverValidationMessage === 'string' && serverValidationMessage.trim().length > 0) {
          uploadFailMsg = localizationService.getLocalizedText(serverValidationMessage);
        } else {
          const localValidationMessage = getLocalValidationFallbackMessage(file);
          if (localValidationMessage) {
            uploadFailMsg = localValidationMessage;
          }
        }

        setFiles(current => {
          return current.map((localFile, index) => {
            if (localFile.props.id === file.props.id) {
              localFile.props.meta = uploadFailMsg;
              localFile.props.error = true;
              localFile.props.onDelete = () => deleteFile(localFile, index);
              localFile.props.icon = getIconFromFileType(localFile.type);
              localFile.props.name = file.props?.name || localizationService.getLocalizedText('Unable to upload file');
              localFile.inProgress = false;
              delete localFile.props.progress;
              filesWithError.current.push(localFile);

              populateErrorAndUpdateRedux(localFile);
            }
            return localFile;
          });
        });
      }
      throw error;
    };
  };

  const onFileAdded = event => {
    let addedFiles = Array.from(event.target.files);
    addedFiles = allowMultiple ? addedFiles : [addedFiles[0]];
    const preparedFiles = [
      ...addedFiles.map((f: any, index) => {
        f.ID = `${new Date().getTime()}I${index}`;
        f.props = {
          type: f.type,
          name: f.name,
          id: f.ID,
          format: f.name.split('.').pop(),
          icon: getIconFromFileType(f.type),
          onDelete: () => deleteFile(f, index),
          thumbnail: window.URL.createObjectURL(f)
        };
        return f;
      })
    ];
    setFiles(current => (!allowMultiple ? [...preparedFiles] : [...current, ...preparedFiles]));
    setToggleUploadBegin(true);
  };

  const uploadFiles = useCallback(() => {
    const filesToBeUploaded = files
      .filter(e => {
        const isFileUploaded = e.props && e.props.progress === 100;
        const fileHasError = e.props && e.props.error;
        const isFileUploadedInLastStep = e.responseProps && e.responseProps.ID !== 'temp';
        const isFileUploadInProgress = e.inProgress;
        return !isFileUploadInProgress && !isFileUploaded && !fileHasError && !isFileUploadedInLastStep;
      })
      .map(file =>
        PCore.getAttachmentUtils().uploadAttachment(
          file,
          ev => {
            onUploadProgress(file.props.id, ev);
          },
          isFetchCanceled => {
            return errorHandler(isFetchCanceled, file);
          },
          contextName
        )
      );

    // Allow new files to be added while others are still uploading.
    setToggleUploadBegin(false);
    Promise.allSettled(filesToBeUploaded)
      .then((fileResponses: any) => {
        fileResponses = fileResponses.filter(fr => fr.status !== 'rejected'); // in case of deleting an in progress file, promise gets cancelled but still enters then block
        if (fileResponses.length > 0) {
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }

          setFiles(localFiles => {
            const tempFilesUploaded = [...localFiles];
            tempFilesUploaded.forEach(localFile => {
              // if attach field has multiple files & in bw any error files are present
              // Example : files = [properFile1, errFile, errFile, properFile2]
              // indexes for delete & preview should be for files [properFile1, properFile2] which is [1,2]
              const index = fileResponses.findIndex(fileResponse => fileResponse.value.clientFileID === localFile.props.id);
              if (index >= 0) {
                fileResponses[index].value.thumbnail = localFile.props.thumbnail;
                localFile.inProgress = false;
                localFile.ID = fileResponses[index].value.ID;
                localFile.props.meta = localizationService.getLocalizedText('Uploaded successfully');
                localFile.props.progress = 100;
                localFile.handle = fileResponses[index].value.ID;
                localFile.label = valueRef;
                localFile.responseProps = {
                  pzInsKey: 'temp'
                };
              }
            });
            return tempFilesUploaded;
          });

          insertAttachments(fileResponses, pConn, multiAttachmentsInInlineEdit.current, {
            allowMultiple,
            isOldAttachment,
            isMultiAttachmentInInlineEditTable,
            attachmentCount: attachmentCount.current,
            insert: true
          } as any);
          attachmentCount.current += fileResponses.length;

          if (filesWithError.current.length === 0) {
            clearFieldErrorMessages(pConn);
          }
        }
        actionSequencer.deRegisterBlockingAction(contextName).catch(() => {});
      })
      .catch(error => {
        console.log(error);
        setToggleUploadBegin(false);
      });
  }, [files]);

  useEffect(() => {
    if (toggleUploadBegin && files.length > 0) {
      actionSequencer.registerBlockingAction(contextName).then(() => {
        uploadFiles();
      });
    }
  }, [toggleUploadBegin]);

  useEffect(() => {
    if (filesWithError.current.length === 0) {
      clearFieldErrorMessages(pConn);
    }
  }, [filesWithError]);

  const memoizedAttachments = useDeepMemo(() => {
    return attachments;
  }, [attachments]);
  // Prepares new structure as per Cosmos component
  const transformAttachments = () => {
    const transformedFiles = [...attachments];
    let deleteIndex = -1;
    transformedFiles.forEach(attachment => {
      attachment.props.id = attachment.responseProps.ID;
      attachment.props.format = attachment.props.name.split('.').pop();
      if (attachment.props.error === undefined && attachment.error !== undefined) {
        attachment.props.error = attachment.error;
      }
      if (!attachment.props.meta && attachment.meta) {
        attachment.props.meta = attachment.meta;
      }
      if (attachment.props.error) {
        attachment.responseProps.deleteIndex = deleteIndex;
      } else {
        deleteIndex += 1;
        attachment.responseProps.deleteIndex = deleteIndex;
      }
      if (attachment.props.thumbnail) {
        thumbnailURLs.current.push(attachment.props.thumbnail);
      }
    });

    return transformedFiles;
  };

  const restoreLocalErrorFiles = errorFiles => {
    if (errorFiles.length === 0) return;

    const fieldName = getFieldName();
    repopulateFieldErrorMessages(errorFiles, fieldName);

    const uniqueKey = getMappedValue('pzInsKey');
    const transformedErrorFiles = errorFiles.map(errorFile => {
      const filename = errorFile.props.name;
      const errorMeta = getFileErrorMeta(errorFile);
      const hasError = isFileInErrorState(errorFile);
      return {
        [uniqueKey]: errorFile.props.id,
        FileName: filename,
        Category: '',
        FileExtension: filename.split('.').pop() ?? filename,
        error: hasError || null,
        meta: errorMeta || null
      };
    });

    let key = '';
    let updatedAttachments: any = [];
    if (allowMultiple || isOldAttachment) {
      key = isOldAttachment ? `${valueRef}.pxResults` : valueRef;
      const existingAttachments = PCore.getStoreValue(`.${key}`, pConn.getPageReference(), pConn.getContextName()) || [];
      updatedAttachments = [...existingAttachments, ...transformedErrorFiles];
    } else {
      key = valueRef;
      updatedAttachments = transformedErrorFiles[0];
    }

    PCore.getStateUtils().updateState(pConn.getContextName(), key, updatedAttachments, {
      pageReference: pConn.getPageReference(),
      isArrayDeepMerge: false,
      removePropertyFromChangedList: true
    });
  };

  const mergeServerAndCachedErrorFiles = (serverFiles: any[], cachedErrorFiles: any[]) => {
    if (cachedErrorFiles.length === 0) return serverFiles;

    const mergedFilesById = new Map<string, any>();

    serverFiles.forEach(file => {
      const fileId = file?.props?.id || file?.responseProps?.ID;
      if (fileId) mergedFilesById.set(fileId, file);
    });

    cachedErrorFiles.forEach(errorFile => {
      const fileId = errorFile?.props?.id || errorFile?.responseProps?.ID;
      if (fileId) {
        mergedFilesById.set(fileId, errorFile);
      }
    });

    return Array.from(mergedFilesById.values());
  };

  useEffect(() => {
    const caseID = PCore.getStoreValue(`.${getMappedValue('pyID')}`, PCore.getResolvedConstantValue('caseInfo.content'), contextName);
    if (displayMode !== 'DISPLAY_ONLY') {
      PCore.getPubSubUtils().subscribe(
        PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_SUBMISSION,
        () => {
          overrideLocalState.current = true;
        },
        caseID
      );
    }

    const serverFiles = transformAttachments();
    setFiles(serverFiles);
    filesWithError.current = serverFiles.filter(file => file.props.error);

    return () => {
      if (displayMode !== 'DISPLAY_ONLY') {
        PCore.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_SUBMISSION, caseID);
      }
    };
  }, []);

  useEffect(() => {
    if (overrideLocalState.current) {
      const cachedErrorFiles = [...filesWithError.current];
      const serverFiles = transformAttachments();
      const serverErrorFiles = serverFiles.filter(file => file.props.error);
      overrideLocalState.current = false;
      hasRehydratedFromCache.current = false;
      attachmentCount.current = attachments.length;
      filesWithError.current = serverErrorFiles;
      setFiles(serverFiles);

      if (serverErrorFiles.length > 0) {
        repopulateFieldErrorMessages(serverErrorFiles);
      }

      if (serverErrorFiles.length === 0 && cachedErrorFiles.length > 0) {
        filesWithError.current = cachedErrorFiles;
        restoreLocalErrorFiles(cachedErrorFiles);
        setFiles(mergeServerAndCachedErrorFiles(serverFiles, cachedErrorFiles));
        hasRehydratedFromCache.current = true;
      }
    } else {
      const errorFiles = attachments.filter(attachment => attachment.props.error);
      if (errorFiles.length === 0 && filesWithError.current.length > 0 && !hasRehydratedFromCache.current) {
        restoreLocalErrorFiles(filesWithError.current);
        setFiles(mergeServerAndCachedErrorFiles(transformAttachments(), filesWithError.current));
        hasRehydratedFromCache.current = true;
      }

      if (errorFiles.length > 0) {
        hasRehydratedFromCache.current = false;
      }
    }
  }, [memoizedAttachments]);

  /**********************
       CUSTOM RETURN
  **********************/
  return {
    valueRef,
    onFileDownload,
    deleteFile: deleteFile as (file: OverrideFileObject, fileIndex?: number) => void,
    setFiles: setFiles as React.Dispatch<React.SetStateAction<any[]>>,
    files: files as OverrideFileObject[],
    uploadFiles,
    toggleUploadBegin,
    setToggleUploadBegin,
    onFileAdded,
    fileInputRef
  };
};
