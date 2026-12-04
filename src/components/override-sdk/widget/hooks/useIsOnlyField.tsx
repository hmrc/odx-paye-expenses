/**
 * @packageDocumentation
 *
 * useIsOnlyField
 *
 * React hook used to determine whether a field should be treated as the
 * "only" field in a Default Form (single-question rendering) and to provide
 * an optional override label.
 *
 * It reads DefaultForm context values and app-level flags (via PCore) to
 * decide whether the calling field should be rendered in a single-question
 * style. This is primarily used to drive heading/label behaviour for
 * single-question flows.
 */
import { useEffect, useContext, useState } from 'react';
import { DefaultFormContext } from '../contexts/DefaultFormContext';

/**
 * Information returned by the hook.
 */
export interface FieldDetails {
  /** True when the caller should be treated as the only field on the form/page. */
  isOnlyField: boolean;
  /** Optional label override (when supplied by the DefaultForm context). */
  overrideLabel?: string;
}

/**
 * Hook type signature.
 *
 * @param callerDisplayOrder - (optional) display order of the calling field in the form
 * @param refreshTrigger - (optional) string used to trigger a recalculation via useEffect
 * @returns FieldDetails
 */
export type UseIsOnlyField = (callerDisplayOrder?: string, refreshTrigger?: string) => FieldDetails;

/**
 * Compute FieldDetails from provided context and app state.
 *
 * @param params.DefaultFormName - Default Form identifier from context (DFName)
 * @param params.displayAsSingleQuestionOverride - context flag indicating DF-level single-question override
 * @param params.thisFieldDisplayOrder - display order for the calling field (string or null)
 * @param params.overrideLabel - label override value from context
 * @returns FieldDetails - { isOnlyField, overrideLabel }
 */
function getFieldDetails({
  DefaultFormName,
  displayAsSingleQuestionOverride,
  thisFieldDisplayOrder,
  overrideLabel
}: {
  DefaultFormName: string | number;
  displayAsSingleQuestionOverride: boolean;
  thisFieldDisplayOrder: string | null;
  overrideLabel: string;
}): FieldDetails {
  let isOnlyField = false;
  let label = '';

  // If displayAsSingleQuestion is set at app level and there's no DefaultForm context,
  // treat this as the only field.
  if ((PCore.getStoreValue('displayAsSingleQuestion', '', 'app') as boolean) && DefaultFormName.toString() === '-1') {
    isOnlyField = true;
    return { isOnlyField, overrideLabel: label };
  }

  // If a DF-level override is provided, use the display order to determine first-field behaviour.
  if (displayAsSingleQuestionOverride) {
    isOnlyField = thisFieldDisplayOrder === '0' ? displayAsSingleQuestionOverride : false;
  } else {
    // Fallback to assignment/context logic: check number of editable fields and app flags
    label = overrideLabel;
    const pageHasNonEditableField = PCore.getStoreValue('pageHasNonEdtiableField', '', 'app') as boolean;
    const context = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`) ?? '';
    const activeContainerContext = PCore.getContainerUtils().getActiveContainerItemContext(`${context}/workarea`);
    let editableFieldsCount = 0;
    if (activeContainerContext !== null) {
      editableFieldsCount = PCore.getFormUtils().getEditableFields(activeContainerContext).length;
    }
    if (editableFieldsCount === 1 && !pageHasNonEditableField) {
      isOnlyField = true;
    } else if (DefaultFormName.toString() !== '-1') {
      isOnlyField = false;
    } else {
      isOnlyField = PCore.getStoreValue('displayAsSingleQuestion', '', 'app') as boolean;
    }
  }
  return { isOnlyField, overrideLabel: label };
}

/**
 * Hook: useIsOnlyField
 *
 * Determines whether the current field should be displayed as the only field
 * (single-question rendering) and returns any label override from DefaultForm context.
 *
 * Usage:
 * const { isOnlyField, overrideLabel } = useIsOnlyField(callerDisplayOrder, refreshTrigger)
 *
 * @param callerDisplayOrder - optional display order of the current field (string or null)
 * @param refreshTrigger - optional dependency to force recalculation when changed
 * @returns FieldDetails - { isOnlyField, overrideLabel }
 */
export default function useIsOnlyField(callerDisplayOrder: string | null = null, refreshTrigger: string | null = null): FieldDetails {
  const DFContext = useContext(DefaultFormContext);
  const [onlyFieldDetails, setOnlyFieldDetails] = useState<FieldDetails>(
    getFieldDetails({
      DefaultFormName: DFContext.DFName,
      displayAsSingleQuestionOverride: DFContext.displayAsSingleQuestion,
      thisFieldDisplayOrder: callerDisplayOrder,
      overrideLabel: DFContext.OverrideLabelValue
    })
  );

  useEffect(() => {
    setOnlyFieldDetails(
      getFieldDetails({
        DefaultFormName: DFContext.DFName,
        displayAsSingleQuestionOverride: DFContext.displayAsSingleQuestion,
        thisFieldDisplayOrder: callerDisplayOrder,
        overrideLabel: DFContext.OverrideLabelValue
      })
    );
  }, [refreshTrigger]);

  return onlyFieldDetails;
}
