import { isNonEmptyArray, isNonEmptyString } from './typeGuards';

const makeHintId = (identifier: string): string => `${identifier}-hint`;

const makeErrorId = (identifier: string): string => `${identifier}-error`;

/**
 *
 * @param args any combination of strings or arrays of strings
 * @returns single concatenated string to use as attribte
 * @example
 * let dynamicAttribute = 'dynamic-attribute';
 * let attributeArray = ['attr1', 'attr2', 'att3'];
 * //Will return 'static-attribute dynamic-attribute attr1 attr2 attr3'
 * const attribute = attributeListBuilder('static-attribute', dynamicAttribute, attributeArray);
 */
const attributeListBuilder = (...args: Array<string[] | string>) =>
  args
    .filter(x => isNonEmptyString(x) || isNonEmptyArray(x))
    .map(arg => (isNonEmptyString(arg) ? arg : arg.filter(x => isNonEmptyString(x)).join(' ')))
    .join(' ');

export { makeErrorId, makeHintId, attributeListBuilder };
