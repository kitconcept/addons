import type { ComponentType, ReactNode } from 'react';
import { getButtonTarget } from './data';
import type { ButtonBlockData, ButtonTarget } from './data';

export type ButtonLinkProps = {
  target: ButtonTarget;
  openInNewTab: boolean;
  children: ReactNode;
};

export type ButtonContentProps = {
  data: ButtonBlockData;
  /** The text of a button without a title, translated. */
  placeholder: string;
  /** While editing, the button never links, so that a click selects it. */
  isEditMode?: boolean;
  /** The link of the app: `UniversalLink` in Volto, `Link` in Aurora. */
  Link: ComponentType<ButtonLinkProps>;
  /** The button of the app. */
  Button: ComponentType<{ className?: string; children: ReactNode }>;
};

/** What the button block shows: a link, or a button if there is no target. */
export const ButtonContent = ({
  data,
  placeholder,
  isEditMode = false,
  Link,
  Button,
}: ButtonContentProps) => {
  const label = data.title || placeholder;
  const target = getButtonTarget(data);

  if (!target) return <Button className="noLink">{label}</Button>;
  if (isEditMode) return <Button>{label}</Button>;
  return (
    <Link target={target} openInNewTab={Boolean(data.openLinkInNewTab)}>
      {label}
    </Link>
  );
};
