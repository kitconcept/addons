import type { JSONSchema } from '@plone/types';

export function ButtonSchema(): JSONSchema {
  return {
    title: 'Button',
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['title', 'href', 'openLinkInNewTab', 'blockWidth', 'align'],
      },
    ],
    properties: {
      title: { title: 'Title' },
      href: {
        title: 'Link',
        widget: 'object_browser',
        mode: 'link',
        selectedItemAttrs: ['Title', 'Description', 'hasPreviewImage'],
        allowExternals: true,
      },
      openLinkInNewTab: { title: 'Open in a new tab', type: 'boolean' },
      blockWidth: {
        title: 'Block width',
        widget: 'width',
        default: 'default',
        actions: ['narrow', 'default'],
        styleField: true,
      },
      align: {
        title: 'Alignment',
        widget: 'align',
        default: 'left',
        actions: ['left', 'center', 'right'],
        styleField: true,
      },
    },
    required: [],
  };
}
