import type { BlockConfigBase, JSONSchema } from '@plone/types';
import config from '@plone/registry';
import { DEFAULT_SLIDER_COLOR } from '@kitconcept/slider-block-core';

const slideSchema = {
  title: 'Slide',
  addMessage: 'Add slide',
  fieldsets: [
    {
      id: 'default',
      title: 'Default',
      fields: [
        'href',
        'head_title',
        'title',
        'description',
        'preview_image',
        'buttonText',
        'hideButton',
        'flagAlign',
      ],
    },
  ],
  properties: {
    href: {
      title: 'Target',
      widget: 'object_browser',
      mode: 'link',
      selectedItemAttrs: [
        '@type',
        'Title',
        'title',
        'Description',
        'description',
        'head_title',
        'hasPreviewImage',
        'image_field',
        'image_scales',
      ],
      allowExternals: true,
    },
    head_title: {
      title: 'Kicker',
      description: 'A line of text shown above the title.',
    },
    title: {
      title: 'Title',
      description: 'Leave it empty to show the title of the target.',
    },
    description: {
      title: 'Description',
      description: 'Leave it empty to show the description of the target.',
      widget: 'textarea',
    },
    preview_image: {
      title: 'Image override',
      widget: 'object_browser',
      mode: 'image',
      selectedItemAttrs: ['@id', 'image_field', 'image_scales'],
      allowExternals: true,
    },
    buttonText: { title: 'Button text' },
    hideButton: { title: 'Hide the button', type: 'boolean' },
    flagAlign: {
      title: 'Alignment',
      widget: 'align',
      actions: ['left', 'right'],
      default: 'left',
    },
  },
  required: [],
};

export function SliderSchema(): JSONSchema {
  // Read here, so that a site can change them after this add-on is installed.
  const block = config.blocks.blocksConfig.slider as unknown as
    (BlockConfigBase & { enableAutoPlay?: boolean }) | undefined;
  const colors = block?.styleDefinitions?.flagColor ?? [];

  return {
    title: 'Slider',
    fieldsets: [
      { id: 'default', title: 'Default', fields: ['slides', 'flagColor'] },
      ...(block?.enableAutoPlay
        ? [
            {
              id: 'autoplay',
              title: 'Autoplay',
              fields: ['autoplayEnabled', 'autoplayDelay', 'autoplayJump'],
            },
          ]
        : []),
    ],
    properties: {
      slides: {
        title: 'Slides',
        widget: 'slider_slides',
        schema: slideSchema,
      },
      flagColor: {
        title: 'Flag color',
        choices: colors.map(({ name, label }) => [name, label]),
        default: DEFAULT_SLIDER_COLOR,
        styleField: true,
      },
      autoplayEnabled: {
        title: 'Enable autoplay',
        type: 'boolean',
        default: false,
      },
      autoplayDelay: {
        title: 'Delay between transitions (milliseconds)',
        type: 'integer',
        default: 4000,
      },
      autoplayJump: {
        title: 'Do instant slide transitions',
        type: 'boolean',
        default: false,
      },
    },
    required: [],
  } as unknown as JSONSchema;
}
