import type { JSONSchema, SchemaEnhancerArgs } from '@plone/types';

/** Adds the length of the line, and the alignment of a short one. */
export const separatorSchemaEnhancer = ({
  schema,
  formData,
}: SchemaEnhancerArgs): JSONSchema => {
  const isShort =
    (formData as Record<string, unknown> | undefined)?.lineLength === 'short';
  schema.fieldsets[0].fields.push(
    'lineLength',
    ...(isShort ? ['lineAlign'] : []),
  );
  Object.assign(schema.properties, {
    lineLength: {
      title: 'Line length',
      choices: [
        ['full', 'Full'],
        ['short', 'Short'],
      ],
      default: 'full',
      styleField: true,
    },
    ...(isShort && {
      lineAlign: {
        title: 'Alignment',
        widget: 'align',
        default: 'left',
        actions: ['left', 'center', 'right'],
        styleField: true,
      },
    }),
  });
  return schema;
};
