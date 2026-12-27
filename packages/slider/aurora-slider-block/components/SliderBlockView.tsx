import type { ComponentProps, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import config from '@plone/registry';
import { getItemHref, type LinkableItem } from '@plone/helpers';
import { ChevronleftIcon, ChevronrightIcon } from '@plone/icons';
import Image from '@plone/layout/components/Image/Image';
import { useIsAnonymous } from '@plone/layout/helpers/useIsAnonymous';
import type { BlockViewProps } from '@plone/types';
import {
  SlideContent,
  SliderCarousel,
  withTargetTexts,
} from '@kitconcept/slider-block-core';
import type {
  Slide,
  SlideImageProps,
  SlideLinkProps,
  SliderBlockData,
} from '@kitconcept/slider-block-core';

const SlideLink = ({
  target,
  openInNewTab,
  tabIndex,
  children,
  ...props
}: SlideLinkProps) => {
  const Link = config.getComponent('Link').component!;
  const isAnonymous = useIsAnonymous();

  return (
    <Link
      {...props}
      // React Aria sets the `tabIndex` of its links itself.
      excludeFromTabOrder={tabIndex === -1}
      href={getItemHref(target as LinkableItem, isAnonymous)}
      {...(openInNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      {children}
    </Link>
  );
};

const SlideImage = ({ item, imageField, sizes }: SlideImageProps) => (
  <Image
    item={item as unknown as ComponentProps<typeof Image>['item']}
    imageField={imageField}
    alt=""
    loading="lazy"
    responsive={true}
    sizes={sizes}
  />
);

// The whole slide is the link: this only looks like a button.
const SlideButton = ({ children }: { children: ReactNode }) => (
  <span className="slider-link">{children}</span>
);

export type SliderBlockViewProps = Pick<BlockViewProps, 'data'> & {
  variation?: { id?: string };
  isEditMode?: boolean;
  slideIndex?: number;
  onSlideChange?: (index: number) => void;
  /** What the editor shows in a slide without a target. */
  renderPlaceholder?: (slide: Slide, index: number) => ReactNode;
};

const SliderBlockView = ({
  data,
  variation,
  isEditMode,
  slideIndex,
  onSlideChange,
  renderPlaceholder,
}: SliderBlockViewProps) => {
  const { t } = useTranslation();
  const layout = variation?.id === 'simple' ? 'simple' : 'default';

  return (
    <SliderCarousel
      data={data as SliderBlockData}
      className={`block-slider__frame block-slider__frame--${layout}`}
      isEditMode={isEditMode}
      slideIndex={slideIndex}
      onSlideChange={onSlideChange}
      labels={{
        previous: t('sliderBlock.previous'),
        next: t('sliderBlock.next'),
        goTo: t('sliderBlock.goTo'),
      }}
      icons={{
        previous: <ChevronleftIcon aria-hidden />,
        next: <ChevronrightIcon aria-hidden />,
      }}
      renderSlide={(slide, { index, isActive }) => (
        <SlideContent
          slide={withTargetTexts(slide)}
          layout={layout}
          isActive={isActive}
          isEditMode={isEditMode}
          buttonText={t('sliderBlock.buttonText')}
          placeholder={renderPlaceholder?.(slide, index)}
          Link={SlideLink}
          Image={SlideImage}
          Button={SlideButton}
        />
      )}
    />
  );
};

export default SliderBlockView;
