import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import config from '@plone/registry';
import { getItemHref, type LinkableItem } from '@plone/helpers';
import { useIsAnonymous } from '@plone/layout/helpers/useIsAnonymous';
import type { BlockViewProps } from '@plone/types';
import { ButtonContent } from '@kitconcept/button-block-core';
import type {
  ButtonBlockData,
  ButtonLinkProps,
} from '@kitconcept/button-block-core';

const ButtonLink = ({ target, openInNewTab, children }: ButtonLinkProps) => {
  const Link = config.getComponent('Link').component!;
  const isAnonymous = useIsAnonymous();

  return (
    <Link
      className="block-button__link"
      href={getItemHref(target as LinkableItem, isAnonymous)}
      {...(openInNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {children}
    </Link>
  );
};

// Without a link there is nothing to press: this only looks like the button.
const Button = ({ children }: { children: ReactNode }) => (
  <span className="block-button__link">{children}</span>
);

const ButtonBlockView = ({
  data,
  isEditMode,
}: BlockViewProps & { isEditMode?: boolean }) => {
  const { t } = useTranslation();

  return (
    <div className="block-button__frame">
      <ButtonContent
        data={data as ButtonBlockData}
        isEditMode={isEditMode}
        placeholder={t('buttonBlock.placeholder', {
          defaultValue: 'Button text',
        })}
        Link={ButtonLink}
        Button={Button}
      />
    </div>
  );
};

export default ButtonBlockView;
