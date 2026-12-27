import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import ButtonBlockInfo from './components';

/** The `__button` block, with the data of `@kitconcept/volto-button-block`. */
export default function install(config: ConfigType) {
  config.blocks.blocksConfig.__button =
    ButtonBlockInfo as unknown as BlockConfigBase;

  return config;
}
