/**
 * @packageDocumentation
 *
 * Error handling utilities.
 *
 * Small centralised helper to record and report runtime errors. Replace the
 * current console logging with the project's preferred telemetry or reporting
 * mechanism (Sentry, Logstash, etc.) when available.
 *
 * Exports:
 * - handleError(err, details) : void
 */

/**
 * Centralised error handler.
 *
 * Use this function to unify how errors are recorded or reported across the app.
 * The `details` parameter can include contextual information (request id, user id,
 * component name, payload) that helps with debugging.
 *
 * @param err - The Error that was caught
 * @param details - Optional contextual details about where/why the error occurred
 * @returns void
 *
 * @remarks
 * Currently this function logs to the console. Replace the body with the
 * project's reporting integration as needed.
 */
function handleError(err: Error, details?: any): void {
  // TODO Implement general error handling (reporting, user-friendly UI, etc.)
  console.log('Error Caught: ', err.message, details ?? '');
}

export { handleError };
