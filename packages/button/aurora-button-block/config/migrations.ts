import { PLONE_BLOCK_TYPE } from '@plone/helpers';
import type { TElement, Value } from 'platejs';

/**
 * Volto saves the width of the button in `styles.blockWidth`. Plone Aurora's
 * own migration gives every converted block its default width at the root of
 * its data, which wins over `styles`. This takes the saved width back.
 */
export const restoreButtonWidth = (value: Value): Value =>
  value.map((node) => {
    if (node.type !== PLONE_BLOCK_TYPE || node['@type'] !== '__button') {
      return node;
    }
    const { blockWidth, ...styles } = (node.styles ?? {}) as Record<
      string,
      unknown
    >;
    return typeof blockWidth === 'string'
      ? ({ ...node, styles, blockWidth } as TElement)
      : node;
  });
