/**
 * @packageDocumentation
 *
 * ErrorsContext
 *
 * React context providing a list of form/assignment error messages.
 *
 * Exports:
 * - ErrorInfo: shape of a single error entry
 * - ErrorsContextType: typed React Context for consumers
 * - ErrorsContext: default context instance (export default)
 */

import { createContext, Context } from 'react'

/**
 * Represents structured error information for a field or page.
 */
export interface ErrorInfo {
  /**
   * Message payload. Kept flexible because messages may originate from
   * different sources and include text, page references, field ids, and
   * a function to clear the message.
   */
  message: {
    message: any
    pageReference?: string
    propertyName?: string
    fieldId: any
    clearMessageProperty: any
  }
}

/**
 * Type alias for the ErrorsContext React Context.
 *
 * Use this type when consuming the context with `useContext(ErrorsContext)`.
 *
 */
export type ErrorsContextType = Context<{
  errorMsgs: ErrorInfo[]
  /**
   * Optional callback to trigger a refresh of the validation summary.
   *
   * Use this function to re-run validations and update the displayed error messages
   * when the underlying data changes or needs to be re-checked.
   */
  refreshValidationSummary?: () => void
}>

/**
 * React context that holds the current list of error messages for the form/assignment.
 *
 * Default value uses an empty array; a provider should supply real error data.
 */
const ErrorsContext = createContext<{
  errorMsgs: ErrorInfo[]
  refreshValidationSummary?: () => void
}>({
      errorMsgs: [],
      refreshValidationSummary: () => { }
    })

export default ErrorsContext
