import type { BlockConfigBase, StyleDefinition } from '@plone/types';
import { LinkIcon } from '@plone/icons';
import ButtonBlockEdit from './ButtonBlockEdit';
import ButtonBlockView from './ButtonBlockView';
import { ButtonSchema } from './schema';

// The button aligns inside the block, so it takes none of the float of the
// shared `align` of images.
const align: StyleDefinition[] = ['left', 'center', 'right'].map((name) => ({
  name,
  label: name[0].toUpperCase() + name.slice(1),
  style: { '--button-block-align': name },
}));

const ButtonBlockInfo = {
  id: '__button',
  title: 'Button',
  category: 'action',
  view: ButtonBlockView,
  edit: ButtonBlockEdit,
  blockSchema: ButtonSchema,
  icon: LinkIcon,
  mostUsed: true,
  defaultBlockWidth: 'default',
  styleDefinitions: { align },
} satisfies Partial<BlockConfigBase>;

export default ButtonBlockInfo;
