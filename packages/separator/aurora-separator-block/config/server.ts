import type { ConfigType } from '@plone/registry';
import { migrateSeparator } from './migrations';

export default function install(config: ConfigType) {
  config.registerUtility({
    name: 'somersaultBlockMigrationSeparator',
    type: 'somersaultBlockMigration',
    method: ({ block }: { block: Record<string, unknown> }) =>
      migrateSeparator(block),
  });

  return config;
}
