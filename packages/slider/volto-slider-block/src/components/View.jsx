import cx from 'classnames';
import { useIntl, defineMessages } from 'react-intl';
import { SliderCarousel } from '@kitconcept/slider-block-core';
import withBlockExtensions from '@plone/volto/helpers/Extensions/withBlockExtensions';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import rightArrowSVG from '@plone/volto/icons/right-key.svg';
import leftArrowSVG from '@plone/volto/icons/left-key.svg';
import Body from './Body';

const messages = defineMessages({
  previousButton: {
    id: 'Previous slide',
    defaultMessage: 'Previous slide',
  },
  nextButton: {
    id: 'Next slide',
    defaultMessage: 'Next slide',
  },
  goToSlide: {
    id: 'Go to slide',
    defaultMessage: 'Go to slide',
  },
});

const SliderView = (props) => {
  const {
    className,
    data,
    isEditMode = false,
    slideIndex,
    setSlideIndex,
    style,
  } = props;
  const intl = useIntl();

  return (
    <SliderCarousel
      data={data}
      className={cx('block slider', data.variation || 'default', className)}
      style={style}
      isEditMode={isEditMode}
      slideIndex={slideIndex}
      onSlideChange={setSlideIndex}
      labels={{
        previous: intl.formatMessage(messages.previousButton),
        next: intl.formatMessage(messages.nextButton),
        goTo: intl.formatMessage(messages.goToSlide),
      }}
      icons={{
        previous: <Icon name={leftArrowSVG} size="48px" />,
        next: <Icon name={rightArrowSVG} size="48px" />,
      }}
      renderSlide={(slide, { index, isActive }) => (
        <Body
          {...props}
          data={slide}
          dataBlock={data}
          isEditMode={isEditMode}
          index={index}
          isActive={isActive}
        />
      )}
    />
  );
};

export default withBlockExtensions(SliderView);
