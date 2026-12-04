/**
 * getCaseStatus
 * gets the storevalue of caseInfo.content.pyStatusWork in the current active container
 *
 * @returns string - The current Status of the current case if it's available. Otherwise undefined
 */
export const getCaseStatus = (): string => {
  const containername = PCore.getContainerUtils().getActiveContainerItemName(
    `${PCore.getConstants().APP.APP}/primary`
  )

  // If an active primary container is not found, return empty string
  // TODO Consider adding error handling for this situation
  if (containername === null) {
    return ''
  } else {
    const context = PCore.getContainerUtils().getActiveContainerItemName(`${containername}/workarea`) ?? ''
    const status = PCore.getStoreValue('.pyStatusWork', 'caseInfo.content', context)
    return status
  }
}
