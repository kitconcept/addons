import { useIntl, defineMessages } from 'react-intl';
import { SlideContent } from '@kitconcept/slider-block-core';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { Button } from '@plone/components';
import { isInternalURL } from '@plone/volto/helpers/Url/Url';
import navTreeSVG from '@plone/volto/icons/nav.svg';
import config from '@plone/volto/registry';
import TeaserTemplateImg from './teaser-template.svg';

const messages = defineMessages({
  PleaseChooseContent: {
    id: 'Please choose an existing content as source for this element',
    defaultMessage:
      'Please choose an existing content as source for this element',
  },
  source: {
    id: 'Source',
    defaultMessage: 'Source',
  },
  ButtonText: {
    id: 'Continue reading',
    defaultMessage: 'Continue reading',
  },
});

const DefaultImage = ({ item, imageField, responsive, ...props }) => (
  // eslint-disable-next-line no-restricted-syntax
  <img {...props} alt={props.alt || ''} />
);

const getImage = () => config.getComponent('Image').component || DefaultImage;

const SlideImage = (props) => {
  const Image = getImage();
  return <Image {...props} alt="" loading="lazy" responsive={true} />;
};

const SlideLink = ({ target, openInNewTab, children, ...props }) => {
  const href = target['@id'];
  const isNewTab =
    openInNewTab ||
    (config.settings.openExternalLinkInNewTab && !isInternalURL(href));

  return (
    <UniversalLink {...props} href={href} target={isNewTab ? '_blank' : null}>
      {children}
    </UniversalLink>
  );
};

const SlideButton = ({ children }) => <Button tabIndex="-1">{children}</Button>;

/** The slide of the two variations, which only differ in their layout. */
const SlideBody = ({
  layout,
  index,
  onChangeBlock,
  block,
  data,
  dataBlock,
  isEditMode,
  openObjectBrowser,
  isActive,
}) => {
  const intl = useIntl();
  const Image = getImage();

  const handleClick = () => {
    openObjectBrowser({
      onSelectItem: (url, document) => {
        const slide = {
          ...data,
          title: document.Title,
          description: document.Description,
          href: [
            {
              '@id': document['@id'],
              Title: document.Title,
              Description: document.Description,
              title: document.Title,
              image_field: document.image_field,
              image_scales: document.image_scales,
              hasPreviewImage: document.hasPreviewImage,
            },
          ],
        };
        onChangeBlock(block, {
          ...dataBlock,
          slides: dataBlock.slides.map((item, i) =>
            i === index ? slide : item,
          ),
        });
      },
      mode: 'link',
    });
  };

  return (
    <SlideContent
      slide={data}
      layout={layout}
      isActive={isActive}
      isEditMode={isEditMode}
      buttonText={intl.formatMessage(messages.ButtonText)}
      placeholder={
        <div className="slider-default-placeholder">
          <Image src={TeaserTemplateImg} alt="" />
          <p>{intl.formatMessage(messages.PleaseChooseContent)}</p>
          <Button onPress={handleClick}>
            <Icon name={navTreeSVG} size="24px" />
            {intl.formatMessage(messages.source)}
          </Button>
        </div>
      }
      Link={SlideLink}
      Image={SlideImage}
      Button={SlideButton}
    />
  );
};

export default SlideBody;
