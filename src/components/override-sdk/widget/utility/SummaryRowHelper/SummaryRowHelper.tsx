import React from 'react';
import { SummaryList } from 'hmrc-gds-react-components';
import { handleError } from '../../helpers/handleError';
import { getCaseStatus } from '../../helpers/getCaseStatus';
enum OnChangeAction {
  FinishAssignment = 'finishAssignment',
  NavigateToStep = 'navigateToStep'
}

type ValueItem = string | { value: string };
export interface SummaryRowHelperProps {
  label: string;
  value?: ValueItem | ValueItem[];
  stepId?: string;
  pConnectObject?: any;
  changeButtonText?: string;
  changeButtonHiddenText?: string;
  missingValueText?: string;
  isCSV?: boolean;
  onChangeAction?: OnChangeAction;
}

function SummaryRowHelper(props: SummaryRowHelperProps): React.JSX.Element {
  const { label, value, stepId, pConnectObject, changeButtonText, missingValueText, changeButtonHiddenText, isCSV = false, onChangeAction } = props;

  let summaryRowDefinition: React.ReactNode;

  /** Normalize any input value to an array of displayable lines */
  const toLines = (inputValue: ValueItem | ValueItem[] | undefined, isCSV: boolean): string[] => {
    if (!inputValue) return [];

    // Normalize to array
    const items: ValueItem[] = Array.isArray(inputValue)
      ? inputValue
      : typeof inputValue === 'string' && isCSV
        ? inputValue.split(',').map(v => v.trim())
        : [inputValue];
    return items
      .map(item => (typeof item === 'string' ? item : item.value))
      .map(str => str.trim())
      .filter(str => str.length > 0);
  };
  const splitValue = toLines(value, isCSV);
  const isMissing = splitValue.length === 0 || splitValue.every(item => item.trim() === '');

  function handleClick(e?: React.MouseEvent<HTMLAnchorElement>): void {
    if (e != null) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (stepId === undefined) return;

    if (onChangeAction === OnChangeAction.FinishAssignment) {
      PCore.getStore().dispatch({
        type: 'SET_PROPERTY',
        payload: {
          reference: 'caseInfo.content.NextStep',
          value: stepId,
          initialValue: null,
          isImplicit: false,
          context: pConnectObject.getContextName()
        }
      });
      pConnectObject
        .getActionsApi()
        .finishAssignment(pConnectObject.getContextName())
        .catch((err: Error) => {
          handleError(err);
        });
    } else {
      pConnectObject
        ?.getActionsApi()
        ?.navigateToStep(stepId, pConnectObject?.getContextName())
        .catch((err: Error) => {
          // TODO Define our error handling approach
          handleError(err);
        });
    }
  }

  if (!isMissing) {
    summaryRowDefinition = (
      <>
        {splitValue.map((valueRow: string, index: number) => (
          <React.Fragment key={valueRow}>
            {valueRow}
            {index !== splitValue.length - 1 && <br />}
          </React.Fragment>
        ))}
      </>
    );
  }

  /* Handle change links if ShowchangeLink is true and a stepId is provided */
  if (stepId !== undefined) {
    // If value is missing, row definition should be a link to navigate back to relevant page to enter details
    if (isMissing) {
      summaryRowDefinition = (
        <a href='#' className='govuk-link' onClick={e => handleClick(e)} data-step-id={stepId}>
          {missingValueText}
        </a>
      );
    }
  }

  return (
    <SummaryList.Root>
      <SummaryList.Row key={label}>
        <SummaryList.Term>{label}</SummaryList.Term>
        <SummaryList.Value>{summaryRowDefinition}</SummaryList.Value>
        {stepId !== undefined && getCaseStatus() === 'Open-InProgress' && !isMissing && (
          <SummaryList.Actions>
            <SummaryList.ActionsList>
              <SummaryList.ActionsListItem>
                <SummaryList.ActionLink href='#' onClick={handleClick} data-step-id={stepId}>
                  {changeButtonText}
                  <span className='govuk-visually-hidden'> {changeButtonHiddenText ?? label}</span>
                </SummaryList.ActionLink>
              </SummaryList.ActionsListItem>
            </SummaryList.ActionsList>
          </SummaryList.Actions>
        )}
      </SummaryList.Row>
    </SummaryList.Root>
  );
}

export { SummaryRowHelper };
