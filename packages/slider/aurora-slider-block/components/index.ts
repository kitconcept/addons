import type { BlockConfigBase } from '@plone/types';
import { SliderIcon } from '@plone/icons';
import { SLIDER_COLORS } from '@kitconcept/slider-block-core';
import SliderBlockEdit from './SliderBlockEdit';
import SliderBlockView from './SliderBlockView';
import { SliderSchema } from './schema';

const SliderBlockInfo = {
  id: 'slider',
  title: 'Slider',
  category: 'common',
  view: SliderBlockView,
  edit: SliderBlockEdit,
  blockSchema: SliderSchema,
  icon: SliderIcon,
  mostUsed: true,
  defaultBlockWidth: 'default',
  // As in Volto, a site turns the autoplay fields on.
  enableAutoPlay: false,
  variations: [
    { id: 'default', title: 'Default', isDefault: true },
    { id: 'simple', title: 'Simple' },
  ],
  styleDefinitions: { flagColor: SLIDER_COLORS },
} satisfies Partial<BlockConfigBase> & { enableAutoPlay: boolean };

export default SliderBlockInfo;
