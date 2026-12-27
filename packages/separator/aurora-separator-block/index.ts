import type { ConfigType } from '@plone/registry';
import type { PlateBlockConfigBase } from '@plone/types';
import { separatorSchemaEnhancer } from './config/schema';

/**
 * Plone Aurora has a separator of its own, `hr`. This gives it the settings of
 * `@kitconcept/volto-separator-block`, and the migration in `config/server.ts`
 * turns the separator blocks of Volto into it.
 */
export default function install(config: ConfigType) {
  const blocks = (config.blocks.plateBlocksConfig ??= {}) as Record<
    string,
    PlateBlockConfigBase
  >;
  blocks.hr = { ...blocks.hr, schemaEnhancer: separatorSchemaEnhancer };

  config.registerUtility({
    type: 'styleFieldDefinition',
    name: 'lineLength',
    method: () => [
      { name: 'full', label: 'Full', style: { '--separator-size': '100%' } },
      { name: 'short', label: 'Short', style: { '--separator-size': '165px' } },
    ],
  });
  // Not `align`, whose shared definition floats the block.
  config.registerUtility({
    type: 'styleFieldDefinition',
    name: 'lineAlign',
    method: () => [
      { name: 'left', label: 'Left', style: { '--separator-margin': '0' } },
      {
        name: 'center',
        label: 'Center',
        style: { '--separator-margin': '0 auto' },
      },
      {
        name: 'right',
        label: 'Right',
        style: { '--separator-margin': '0 0 0 auto' },
      },
    ],
  });

  return config;
}
