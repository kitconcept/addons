import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import SliderBlockInfo from './components';
import SlidesWidget from './components/SlidesWidget';

/** The `slider` block, with the data of `@kitconcept/volto-slider-block`. */
export default function install(config: ConfigType) {
  config.blocks.blocksConfig.slider =
    SliderBlockInfo as unknown as BlockConfigBase;

  config.registerWidget({
    key: 'widget',
    definition: { slider_slides: SlidesWidget },
  });

  return config;
}
