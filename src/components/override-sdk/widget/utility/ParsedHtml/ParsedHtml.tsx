import React, { ReactElement } from 'react'
import parse from 'html-react-parser'
import DOMPurify from 'dompurify'

// Adds noopener and noreferrer attributes to an exisiting attribute string
const appendSecureRelValue = (rel: string | null): string => {
  const attributes = new Set(rel !== null ? rel.toLowerCase().split(' ') : [])

  attributes.add('noopener')
  attributes.add('noreferrer')

  return Array.from(attributes).join(' ')
}

/*
  Accepts optional prop of DOMSanitiseHooks to allow customisation of the sanitise call,
  Can be used, for example, to inject required class into <p> tags
  Expects a list of DomPurify hook callbacks, which will be called with 'beforeSanitizeAttributes' option
*/
export default function ParsedHTML ({
  htmlString,
  DOMSanitiseHooks
}: {
  htmlString: string
  DOMSanitiseHooks?: any[]
}): ReactElement {
  const TEMPORARY_ATTRIBUTE = 'data-temp-href-target'

  // Before sanitization hook - For each anchor tag, if it has a target attribute, store the target value on temporary attribute,
  // in order to re-apply it after sanitization
  DOMPurify.addHook('beforeSanitizeAttributes', node => {
    if (node.tagName === 'A' && node.hasAttribute('target')) {
      node.setAttribute(TEMPORARY_ATTRIBUTE, node.getAttribute('target') as string)
      const temporaryAttribute = node.getAttribute('target')

      if (temporaryAttribute !== null) {
        node.setAttribute(TEMPORARY_ATTRIBUTE, temporaryAttribute)
      }
    }
  })

  // After sanitization hook - For each anchor element, if we stored the target value, re-apply it
  // and if the target is _blank, add the noopener and norefferer rel attributes
  DOMPurify.addHook('afterSanitizeAttributes', node => {
    if (node.tagName === 'A' && node.hasAttribute(TEMPORARY_ATTRIBUTE)) {
      node.setAttribute('target', node.getAttribute(TEMPORARY_ATTRIBUTE) as string)

      if (node.getAttribute('target') === '_blank') {
        const rel = node.getAttribute('rel')
        node.setAttribute('rel', appendSecureRelValue(rel))
      }
    }
  })

  // Add all other passed sanitization hooks
  DOMSanitiseHooks?.forEach(hook => {
    DOMPurify.addHook('beforeSanitizeAttributes', hook)
  })

  const cleanHTML = DOMPurify.sanitize(htmlString, { USE_PROFILES: { html: true } })

  return <>{parse(cleanHTML)}</>
}
