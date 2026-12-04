/**
 * @packageDocumentation
 *
 * ReadOnlyDefaultFormContext
 *
 * React context used to indicate whether a DefaultForm has been wrapped by a
 * read-only provider. Consumer components can use this flag to render
 * read-only variants without prop drilling.
 *
 * Exports:
 * - ReadOnlyDefaultFormContextType: typed React Context for consumers
 * - ReadOnlyDefaultFormContext: default context instance (export default)
 */

/**
 * Context shape for ReadOnlyDefaultFormContext consumers.
 *
 * hasBeenWrapped - true when the DefaultForm has been wrapped by the read-only provider.
 */

import { createContext, Context } from 'react'

export type ReadOnlyDefaultFormContextType = Context<{ hasBeenWrapped: boolean }>

/**
 * React context that signals whether the DefaultForm has been wrapped by a
 * read-only provider. Default value is `{ hasBeenWrapped: false }`.
 */
const ReadOnlyDefaultFormContext = createContext<{ hasBeenWrapped: boolean }>({
  hasBeenWrapped: false
})

export default ReadOnlyDefaultFormContext
