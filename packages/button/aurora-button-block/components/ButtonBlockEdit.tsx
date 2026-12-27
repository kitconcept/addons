import type { BlockEditProps, BlockViewProps } from '@plone/types';
import ButtonBlockView from './ButtonBlockView';

const ButtonBlockEdit = (props: BlockEditProps) => (
  <ButtonBlockView {...(props as unknown as BlockViewProps)} isEditMode />
);

export default ButtonBlockEdit;
