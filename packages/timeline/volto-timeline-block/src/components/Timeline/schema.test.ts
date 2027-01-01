import { describe, expect, it } from 'vitest';
import config from '@plone/volto/registry';
import { layoutSchema, TimelineStylingSchema } from './schema';

// The schema only calls formatMessage, so a plain function stands in for the
// react-intl object that the editor and the endpoint pass.
const intl: any = {
  formatMessage: (message: any) => message.defaultMessage,
};

const styledSchema = () =>
  TimelineStylingSchema({
    schema: layoutSchema({ intl } as any),
    formData: { '@type': 'timeline' },
    intl,
  });

describe('Timeline schema', () => {
  it('resolves with only intl, as the @blocks-schema endpoint calls it', () => {
    const schema = layoutSchema({ intl } as any);

    expect(schema.fieldsets[0].fields).toEqual(['data']);
    expect(schema.properties.data.schema.fieldsets[0].fields).toEqual([
      'time',
      'content',
    ]);
  });

  it('offers the themes of the site as background colors', () => {
    const { themes } = config.blocks;
    config.blocks.themes = [{ name: 'default', label: 'Default', style: {} }];

    const schema: any = styledSchema();
    config.blocks.themes = themes;

    expect(schema.fieldsets[1].fields).toContain('theme');
    expect(schema.properties.theme.themes).toHaveLength(1);
    expect(schema.properties.theme.default).toBe('default');
  });

  it('has no background color when the site has no themes', () => {
    const schema: any = styledSchema();

    expect(schema.fieldsets[1].id).toBe('styling');
    expect(schema.properties.theme).toBeUndefined();
  });
});
