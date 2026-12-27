import type { ConfigType } from '@plone/registry';
import type { Value } from 'platejs';
import { restoreButtonWidth } from './migrations';

export default function install(config: ConfigType) {
  config.registerUtility({
    name: 'somersaultMigrationButtonWidth',
    type: 'somersaultMigration',
    method: ({ value }: { value: Value }) => restoreButtonWidth(value),
  });

  return config;
}
