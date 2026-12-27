import type { Value } from 'platejs';

/** Turns a `separator` block of `@kitconcept/volto-separator-block` into `hr`. */
export const migrateSeparator = (block: Record<string, unknown>): Value => {
  if (block['@type'] !== 'separator') return [];
  const styles = (block.styles ?? {}) as Record<string, unknown>;

  return [
    {
      type: 'hr',
      ...(typeof styles.blockWidth === 'string' && {
        blockWidth: styles.blockWidth,
      }),
      ...(styles.shortLine === true && {
        lineLength: 'short',
        // Volto uses the alignment for a short line only.
        lineAlign: typeof styles.align === 'string' ? styles.align : 'left',
      }),
      children: [{ text: '' }],
    },
  ];
};
