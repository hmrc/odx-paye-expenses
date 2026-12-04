import { useEffect } from 'react';
import { ErrorSummary } from 'hmrc-gds-react-components';
import { handleErrorSummaryClick } from '../../helpers/utils';

interface ErrorDetail {
  message: string;
  targetFieldId: string;
}

interface GDSErrorSummaryProps {
  id: string;
  heading: string;
  errors: ErrorDetail[];
  autoFocus?: boolean;
}

export default function GDSErrorSummary({
  id,
  heading,
  errors,
  autoFocus = true
}: GDSErrorSummaryProps) {

  useEffect(() => {
    if (autoFocus && errors.length > 0) {
      document.getElementById(id)?.focus();
    }
  }, [id, errors, autoFocus]);

  return (
    <ErrorSummary.Root id={id} tabIndex={-1}>
      <ErrorSummary.Alert>
        <ErrorSummary.Title>{heading}</ErrorSummary.Title>
        <ErrorSummary.Body>
          <ErrorSummary.List>
            {errors.map(error => (
              <ErrorSummary.ListItem key={error.targetFieldId}>
                <ErrorSummary.Link href={`#${error.targetFieldId}`} onClick={handleErrorSummaryClick} >
                  {error.message}
                </ErrorSummary.Link>
              </ErrorSummary.ListItem>
            ))}
          </ErrorSummary.List>
        </ErrorSummary.Body>
      </ErrorSummary.Alert>
    </ErrorSummary.Root>
  );
}
