import type { ConfigType } from '@plone/registry';
import { migrateHeading } from './migrations';

export default function install(config: ConfigType) {
  config.registerUtility({
    name: 'somersaultBlockMigrationHeading',
    type: 'somersaultBlockMigration',
    method: ({ block }: { block: Record<string, unknown> }) =>
      migrateHeading(block),
  });

  return config;
}
