import { defineMessages, useIntl } from 'react-intl';
import { Button } from '@plone/components';
import cx from 'classnames';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { BlockWrapper } from '@kitconcept/volto-bm3-compat';
import { ButtonContent } from '@kitconcept/button-block-core';

const messages = defineMessages({
  ButtonText: {
    id: 'Button text',
    defaultMessage: 'Button text',
  },
});

const LegacyWrapper = (props) => (
  <div className="button container">
    <div className={cx('align', props.data?.inneralign)}>{props.children}</div>
  </div>
);

const Link = ({ target, openInNewTab, children }) => (
  <UniversalLink
    href={target['@id']}
    className="button"
    openLinkInNewTab={openInNewTab}
  >
    {children}
  </UniversalLink>
);

const View = (props) => {
  const intl = useIntl();

  return (
    <BlockWrapper {...props} ExtraWrapper={LegacyWrapper}>
      <ButtonContent
        data={props.data}
        isEditMode={props.isEditMode}
        placeholder={intl.formatMessage(messages.ButtonText)}
        Link={Link}
        Button={Button}
      />
    </BlockWrapper>
  );
};

export default View;
