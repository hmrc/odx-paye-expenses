import React, { useState, useEffect, useContext } from 'react';
import PropTypes from 'prop-types';
import { getServiceShutteredStatus, scrollToTop, getCurrentLanguage, getInitialCaseType } from '../../../helpers/utils';
import { DateErrorFormatter, DateErrorTargetFields } from '../../../helpers/formatters/DateErrorFormatter';
import setPageTitle from '../../../helpers/setPageTitleHelpers';
import { SdkComponentMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import useIsOnlyField from '../../../helpers/hooks/QuestionDisplayHooks';
import MainWrapper from '../../../BaseComponents/MainWrapper';
import ShutterServicePage from '../../../../components/AppComponents/ShutterServicePage';
import { ErrorMsgContext, Errors } from '../../../helpers/HMRCAppContext';
import useServiceShuttered from '../../../helpers/hooks/useServiceShuttered';
import StoreContext from '@pega/react-sdk-components/lib/bridge/Context/StoreContext';
import dayjs from 'dayjs';
import GetHelp from '../../../AppComponents/GetHelp';
import { useTranslation } from 'react-i18next';
import { fieldIdFormatter } from 'hmrc-dxapi-components-package';
import { callLocalActionSilently } from '../../../helpers/languageToggleHelper';
import { useParams } from 'react-router-dom';
import GDSErrorSummary from '../../../AppComponents/ErrorSummary';

export interface ErrorMessageDetails {
  message: string;
  fieldId: string;
  pageRef: string;
  clearMessageProperty: string;
}

declare const PCore: any;
export default function Assignment(props) {
  const { getPConnect, children, itemKey, isCreateStage, containerItemName } = props;
  const thePConn = getPConnect();
  const [actionButtons, setActionButtons] = useState<any>({});
  const serviceShuttered = useServiceShuttered();
  const { setAssignmentPConnect }: any = useContext(StoreContext);
  const { t } = useTranslation();
  const AssignmentCard = SdkComponentMap.getLocalComponentMap().AssignmentCard
    ? SdkComponentMap.getLocalComponentMap().AssignmentCard
    : SdkComponentMap.getPegaProvidedComponentMap().AssignmentCard;

  const actionsAPI = thePConn.getActionsApi();
  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = 'Assignment';
  const localeReference = `${getPConnect().getCaseInfo().getClassName()}!CASE!${getPConnect().getCaseInfo().getName()}`.toUpperCase();
  const assignmentFormId = 'assignment-form';
  // store off bound functions to above pointers
  const finishAssignment = actionsAPI.finishAssignment.bind(actionsAPI);
  const navigateToStep = actionsAPI.navigateToStep.bind(actionsAPI);
  const cancelAssignment = actionsAPI.cancelAssignment.bind(actionsAPI);
  const saveAssignment = actionsAPI.saveAssignment?.bind(actionsAPI);
  const cancelCreateStageAssignment = actionsAPI.cancelCreateStageAssignment.bind(actionsAPI);
  const isOnlyFieldDetails = useIsOnlyField(null, children); // .isOnlyField;
  const [errorMessages, setErrorMessages] = useState<Errors[]>([]);
  const [serviceShutteredStatus, setServiceShutteredStatus] = useState(serviceShuttered);
  const [header, setHeader] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');
  const [hasAutoCompleteError, setHasAutoCompleteError] = useState('');
  const context = getPConnect().getContextName();
  const childElement = Array.isArray(children) ? children[0] : children;
  const childPConnect = childElement?.props?.getPConnect;
  const { journey } = useParams<{ journey: string; }>();
  const caseConfig = getInitialCaseType(journey);

  // Register/Deregister this Pconnect Object to AssignmentPConn context value, for use in Portal scope
  useEffect(() => {
    setAssignmentPConnect(getPConnect());
    return () => setAssignmentPConnect(null);
  }, [containerItemName]);

  useEffect(() => {
    setServiceShutteredStatus(serviceShuttered);
  }, [serviceShuttered]);

  const setLanguage = () => {
    const lang = getCurrentLanguage();
    setSelectedLang(lang);
  };

  async function refreshView() {
    // this will refresh the case view and load all required translations
    try {
      await callLocalActionSilently(thePConn);
      await thePConn.getActionsApi().refreshCaseView(thePConn.getCaseInfo()?.getKey(), '', thePConn.getPageReference(), {
        autoDetectRefresh: true
      });
      // emit this event to reload the react component forcefully
      PCore.getPubSubUtils().publish('forceRefreshRootComponent');
    } catch (error) {
      console.error('Error in refreshView: ', error);
    }
  }

  useEffect(() => {
    PCore.getPubSubUtils().subscribe('forceRefreshRootComponent', setLanguage, 'forceRefreshRootComponent');
    PCore.getPubSubUtils().subscribe('languageToggleTriggered', refreshView, 'languageToggleTriggered');
    PCore.getPubSubUtils().subscribe('callLocalActionSilently', callLocalActionSilently, 'callLocalActionSilently');

    return () => {
      PCore.getPubSubUtils().unsubscribe('forceRefreshRootComponent', 'forceRefreshRootComponent');
      PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'languageToggleTriggered');
      PCore.getPubSubUtils().unsubscribe('callLocalActionSilently', 'callLocalActionSilently');
    };
  }, [getPConnect]);

  useEffect(() => {
    const updateErrorTimeOut = setTimeout(() => {
      setPageTitle(errorMessages.length > 0);
    }, 500);
    return () => {
      clearTimeout(updateErrorTimeOut);
    };
  }, [errorMessages]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      // Perform actions before the component unloads
      sessionStorage.setItem('isAutocompleteRendered', 'false');
      const assignmentID = thePConn.getCaseInfo().getAssignmentID();

      if (assignmentID && caseConfig.id === 'FRE' && !assignmentID.startsWith('ASSIGN-WORKBASKET')) {
        sessionStorage.setItem('assignmentID', assignmentID);
      }
      PCore.getContainerUtils().closeContainerItem(PCore.getContainerUtils().getActiveContainerItemContext('app/primary'), { skipDirtyCheck: true });

      PCore.getPubSubUtils().unsubscribe('autoCompleteFieldPresent', errorMessage => {
        setHasAutoCompleteError(errorMessage);
      });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  let containerName;
  const caseInfo = thePConn.getDataObject().caseInfo;

  if (caseInfo?.assignments?.length > 0) {
    containerName = caseInfo.assignments[0].name;
  }
  useEffect(() => {
    scrollToTop();
  }, [containerName]);

  useEffect(() => {
    const oWorkData = children[0]?.props?.getPConnect()?.getDataObject();

    if (oWorkData?.caseInfo?.assignments?.[0]?.processID === 'Process_Flow')
      document.querySelectorAll('.govuk-back-link').forEach(link => link.remove());

    setTimeout(() => {
      setHeader(localizedVal(containerName, localeCategory));
    }, 60);
  }, [containerName, selectedLang]);

  useEffect(() => {
    if (childPConnect) {
      const oWorkItem = childPConnect();
      const oWorkData = oWorkItem.getDataObject();
      const oData = thePConn.getDataObject();

      if (oWorkData?.caseInfo && oWorkData.caseInfo.assignments !== null) {
        const oCaseInfo = oData.caseInfo;

        if (oCaseInfo && oCaseInfo.actionButtons) {
          setActionButtons(oCaseInfo.actionButtons);
        }
      }
    }
  }, [childElement]);

  function checkErrorMessages() {
    const errorStateProps = [];
    const formFields = PCore.getContextTreeManager().getFieldsList(context);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    for (const [key, value] of formFields) {
      const { propertyName, pageReference, componentName: type, label, index: displayOrder } = value.props;

      const errorMessagesList = PCore.getMessageManager().getMessages({
        property: propertyName,
        pageReference,
        context,
        type: 'error'
      });

      let validateMessage = '';
      if (errorMessagesList.length > 0) {
        errorMessagesList.forEach(error => {
          validateMessage = validateMessage + (validateMessage.length > 0 ? '. ' : '') + localizedVal(error.message, 'Messages');
        });
      }

      if (!validateMessage) continue;

      const formattedPropertyName = propertyName.includes('.') ? propertyName.split('.').pop() : null;
      let fieldId = formattedPropertyName;
      if (type === 'Attachment') {
        errorMessagesList.forEach(error => {
          let fileId = fieldId;
          let message = error.message;

          if (error.message.includes('|')) {
            const errorSegments = error.message.split('|').map(item => item.trim());
            fileId = `${errorSegments[0]}-error`;
            message = errorSegments[1];
          }

          errorStateProps.push({
            message: {
              message: localizedVal(message, 'Messages'),
              pageReference,
              fieldId: fileId,
              propertyName
            },
            displayOrder
          });
        });
      } else {
        if (type === 'Date') {
          const DateErrorTargetFieldId = DateErrorTargetFields(validateMessage);
          fieldId = `${formattedPropertyName}-day`;
          if (DateErrorTargetFieldId.includes('month')) {
            fieldId = `${formattedPropertyName}-month`;
          } else if (DateErrorTargetFieldId.includes('year')) {
            fieldId = `${formattedPropertyName}-year`;
          }
          validateMessage = DateErrorFormatter(validateMessage, label);
        } else if (type === 'Checkbox') {
          const formattedPageReference = pageReference.split('.').pop();
          fieldId = `${formattedPageReference}-${fieldId}`;
        } else if (type === 'AutoComplete') {
          fieldId = fieldIdFormatter(`${pageReference}${propertyName}`);
        }

        errorStateProps.push({
          message: {
            message: localizedVal(validateMessage),
            pageReference,
            fieldId,
            propertyName
          },
          displayOrder
        });
      }
    }
    const pageErrors = PCore.getMessageManager().getMessages({
      category: 'PAGE',
      context,
      type: 'error'
    });

    if (pageErrors.length > 0) {
      pageErrors.forEach((errorItem: { message: any; }) => {
        const inputs = Array.from(document.getElementsByTagName('INPUT'));
        const validInputs = inputs.filter(item => {
          return item.id !== 'NextStep';
        });
        const firstInputId = validInputs[0]?.id;

        errorStateProps.push({
          message: {
            message: errorItem.message,
            fieldId: firstInputId ?? assignmentFormId
          }
        });
      });
    }
    setErrorMessages([...errorStateProps]);
  }

  function clearErrors() {
    errorMessages.forEach(error =>
      PCore.getMessageManager().clearMessages({
        property: error.message.clearMessageProperty,
        pageReference: error.message.pageRef,
        category: 'Property',
        context,
        type: 'error'
      })
    );
  }

  // When screen has autocomplete it is re-rendered to present field errors. This means the error is missed in the error summary.
  // Using the subscription below it checks for an error and if present sets the auto complete error.
  PCore.getPubSubUtils().subscribe('autoCompleteFieldPresent', errorMessage => {
    setHasAutoCompleteError(errorMessage);
  });

  // Fetches and filters any validatemessages on fields on the page, ordering them correctly based on the display order set in DefaultForm.
  // Also adds the relevant fieldID for each field to allow error summary links to move focus when clicked. This process uses the
  // name prop on the input field in most cases, however where there is a deviation (for example, in Date component, where the first field
  // has -day appended), a fieldId stateprop will be defined and this will be used instead.
  useEffect(() => {
    checkErrorMessages();
  }, [children, hasAutoCompleteError, t]);

  function showErrorSummary() {
    setErrorMessages([]);
    checkErrorMessages();
  }

  useEffect(() => {
    PCore?.getPubSubUtils().subscribe(
      'CUSTOM_EVENT_CYA_CHANGE_INITIATED',
      async responseCallback => {
        const serviceStatusResponse = await getServiceShutteredStatus();

        responseCallback.resolve(serviceStatusResponse);

        setServiceShutteredStatus(serviceStatusResponse);
      },
      'CUSTOM_EVENT_CYA_CHANGE_INITIATED'
    );
    return () => {
      PCore.getPubSubUtils().unsubscribe('CUSTOM_EVENT_CYA_CHANGE_INITIATED', 'CUSTOM_EVENT_CYA_CHANGE_INITIATED');
    };
  }, []);

  function onSaveActionSuccess(data) {
    actionsAPI.cancelAssignment(itemKey).then(() => {
      PCore.getPubSubUtils().publish(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED, data);
    });
  }

  function handleBackLinkforInvalidDate() {
    if (!childPConnect) return;
    const dateField = PCore.getFormUtils()
      .getEditableFields(childPConnect().getContextName())
      .filter(field => field.type.toLowerCase() === 'date');
    if (dateField) {
      dateField?.forEach(field => {
        const childPagRef = childPConnect().getPageReference();
        const pageRef = thePConn.getPageReference() === childPagRef ? thePConn.getPageReference() : childPagRef;
        const storedRefName = field.name?.replace(pageRef, '');
        const storedDateValue = childPConnect().getValue(`.${storedRefName}`);
        if (!dayjs(storedDateValue, 'YYYY-MM-DD', true).isValid()) {
          childPConnect().setValue(`.${storedRefName}`, '');
        }
      });
    }
  }

  async function buttonPress(sAction: string, sButtonType: string) {
    const serviceStatusResponse = await getServiceShutteredStatus();
    if (serviceStatusResponse) {
      PCore.getPubSubUtils().publish('CUSTOM_EVENT_PAGE_NAVIGATION'); // Triggering an event on page navigation
    }

    if (sButtonType === 'secondary') {
      switch (sAction) {
        case 'navigateToStep': {
          handleBackLinkforInvalidDate(); // clears the date value if there is invalid date, allowing back btn click(ref bug-7756)
          const navigatePromise = navigateToStep('previous', itemKey);

          clearErrors();

          navigatePromise
            .then(() => {
              scrollToTop();
            })
            .catch(() => {
              scrollToTop();
              showErrorSummary();
            });

          break;
        }

        case 'saveAssignment': {
          const caseID = thePConn.getCaseInfo().getKey();
          const assignmentID = thePConn.getCaseInfo().getAssignmentID();
          const savePromise = saveAssignment(itemKey);

          savePromise
            .then(() => {
              const caseType = thePConn.getCaseInfo().c11nEnv.getValue(PCore.getConstants().CASE_INFO.CASE_TYPE_ID);
              onSaveActionSuccess({ caseType, caseID, assignmentID });
              scrollToTop();
            })
            .catch(() => {
              scrollToTop();
              showErrorSummary();
            });

          break;
        }

        case 'cancelAssignment': {
          // check if create stage (modal)
          const { PUB_SUB_EVENTS } = PCore.getConstants();
          const { publish } = PCore.getPubSubUtils();
          if (isCreateStage) {
            const cancelPromise = cancelCreateStageAssignment(itemKey);

            cancelPromise
              .then(data => {
                publish(PUB_SUB_EVENTS.EVENT_CANCEL, data);
                scrollToTop();
              })
              .catch(() => {
                scrollToTop();
                showErrorSummary();
              });
          } else {
            const cancelPromise = cancelAssignment(itemKey);

            cancelPromise
              .then(data => {
                publish(PUB_SUB_EVENTS.EVENT_CANCEL, data);
                scrollToTop();
              })
              .catch(() => {
                scrollToTop();
                showErrorSummary();
              });
          }
          break;
        }

        default:
          break;
      }
    } else if (sButtonType === 'primary') {
      switch (sAction) {
        case 'finishAssignment': {
          PCore.getPubSubUtils().publish('CUSTOM_EVENT_PAGE_NAVIGATION'); // Triggering an event on page navigation
          const status = await getServiceShutteredStatus();
          if (status) {
            setServiceShutteredStatus(status);
          } else {
            const finishPromise = finishAssignment(itemKey);

            finishPromise
              .then(() => {
                scrollToTop();
                PCore.getPubSubUtils().publish('CustomAssignmentFinished');
              })
              .catch(() => {
                PCore.getPubSubUtils().publish('CUSTOM_EVENT_ERROR'); // Triggering an event on error on navigation
                scrollToTop();
                showErrorSummary();
              });
          }
          break;
        }

        default:
          break;
      }
    }
  }

  function renderAssignmentCard() {
    return (
      <ErrorMsgContext.Provider
        value={{
          errorMsgs: errorMessages,
          refreshValidationSummary: () => checkErrorMessages()
        }}
      >
        <AssignmentCard
          getPConnect={getPConnect}
          itemKey={itemKey}
          actionButtons={actionButtons}
          onButtonPress={buttonPress}
          errorMsgs={errorMessages}
        >
          {children}
        </AssignmentCard>
      </ErrorMsgContext.Provider>
    );
  }

  //set the value of shouldRemoveFormTag for hiding the form tag within Assignment
  const fields = Array.from(PCore.getContextTreeManager().getFieldsList(context)?.values?.() || []) as any[];

  const shouldRemoveFormTag = fields.some(field => field.props?.propertyName === '.IsKickOutScreen');

  return (
    <>
      {serviceShutteredStatus ? (
        <ShutterServicePage />
      ) : (
        <div id='Assignment'>
          <MainWrapper title={header}>
            {errorMessages.length > 0 && (
              <GDSErrorSummary
                id="assignment-error-summary"
                heading={t('THERE_IS_A_PROBLEM')}
                errors={errorMessages.map(item => ({
                  message: localizedVal(
                    item.message.message,
                    localeCategory,
                    localeReference
                  ),
                  targetFieldId: item.message.fieldId
                }))}
              />
            )}
            {!isOnlyFieldDetails.isOnlyField && <h1 className='govuk-heading-l'>{header}</h1>}
            {shouldRemoveFormTag ? (
              renderAssignmentCard()
            ) : (
              <form id={assignmentFormId} noValidate>
                {renderAssignmentCard()}
              </form>
            )}
            <GetHelp title={header} />
          </MainWrapper>
        </div>
      )}
    </>
  );
}

Assignment.propTypes = {
  children: PropTypes.node.isRequired,
  getPConnect: PropTypes.func.isRequired,
  itemKey: PropTypes.string,
  isCreateStage: PropTypes.bool
};

Assignment.defaultProps = {
  itemKey: null,
  isCreateStage: false
};
