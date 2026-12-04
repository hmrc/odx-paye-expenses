/**
 * @packageDocumentation
 *
 * DefaultFormContext
 *
 * Provides Default Form level configuration and metadata to child fields/components.
 *
 * This context is intended for components that need to know:
 * - whether the Default Form should display as a single-question flow
 * - the Default Form identifier (DFName)
 * - an optional label override value
 * - Default Form level instruction text
 */

import { createContext, Context } from 'react'

/**
 * Properties exposed on the DefaultFormContext.
 */
interface DefaultFormContextProps {
  /** If true, render the Default Form as a single-question experience. */
  displayAsSingleQuestion: boolean
  /** Identifier for the Default Form (used by SingleQuestionDisplayDFStack). */
  DFName: string | number
  /** Optional override value to use for labels (e.g. assignment name). */
  OverrideLabelValue: string
  /** Instruction text defined at the Default Form level for field instruction blocks. */
  instructionText: string
}

/**
 * The React Context type for DefaultFormContext consumers.
 *
 * Use this type when consuming the context with useContext or typing context consumers.
 */
export type DefaultFormContextType = Context<DefaultFormContextProps>

/**
 * React context providing Default Form level values.
 *
 * The default values are safe fallbacks used when a provider is not present.
 */
const DefaultFormContext = createContext<DefaultFormContextProps>({
  // Is this Default Form set to display as single question?
  displayAsSingleQuestion: false,
  // What is the name of this Default Form (should be same as name pushed to HMRCAppContext SingleQuestionDisplayDFStack)
  DFName: -1,
  // Holds assignment name incase needed for single page label
  OverrideLabelValue: '',

  // Holds DefaultForm level instruction text for use in field set instruction blocks
  instructionText: ''
})

export { DefaultFormContext, DefaultFormContextProps }
