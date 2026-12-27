import type { Value } from 'platejs';

const LEVELS = ['h2', 'h3', 'h4', 'h5', 'h6'];

/** Turns a `heading` block of `@kitconcept/volto-heading-block` into a heading. */
export const migrateHeading = (block: Record<string, unknown>): Value => {
  if (block['@type'] !== 'heading') return [];
  const text = typeof block.heading === 'string' ? block.heading : '';
  // Volto shows an empty heading, which has no use on the page.
  if (!text.trim()) return [];

  return [
    {
      type: LEVELS.includes(block.tag as string) ? (block.tag as string) : 'h2',
      // `left` is the default, which the editor does not store.
      ...((block.alignment === 'center' || block.alignment === 'right') && {
        align: block.alignment,
      }),
      children: [{ text }],
    },
  ];
};
