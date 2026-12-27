import type { ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import config from '@plone/registry';
import { SliderIcon } from '@plone/icons';
import type { BlockEditProps } from '@plone/types';
import type {
  Slide,
  SliderBlockData,
  SlideTarget,
} from '@kitconcept/slider-block-core';
import SliderBlockView from './SliderBlockView';
import { setActiveSlide, useActiveSlide } from './activeSlide';

// `crypto.randomUUID` is missing on sites served over plain HTTP.
const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');

type ObjectBrowserProps = {
  mode: string;
  variant: string;
  allowExternals: boolean;
  selectedItemAttrs: string[];
  onChange: (items: SlideTarget[]) => void;
};

const SlidePlaceholder = ({
  onSelect,
}: {
  onSelect: (target: SlideTarget) => void;
}) => {
  const { t } = useTranslation();
  const ObjectBrowser = config.getWidget('object_browser', 'widget') as
    ComponentType<ObjectBrowserProps> | undefined;

  return (
    <div
      className="block-slider__placeholder"
      role="group"
      aria-label={t('sliderBlock.placeholder')}
    >
      <SliderIcon aria-hidden />
      <p>{t('sliderBlock.placeholder')}</p>
      {ObjectBrowser && (
        <ObjectBrowser
          mode="single"
          variant="placeholder"
          allowExternals
          selectedItemAttrs={[
            '@id',
            '@type',
            'title',
            'description',
            'head_title',
            'hasPreviewImage',
            'image_field',
            'image_scales',
          ]}
          onChange={(items: SlideTarget[]) => {
            if (items?.[0]) onSelect(items[0]);
          }}
        />
      )}
    </div>
  );
};

const SliderBlockEdit = (props: BlockEditProps) => {
  const { data, setBlock } = props;
  const { variation } = props as { variation?: { id?: string } };
  const slides = (data as SliderBlockData).slides ?? [];
  const active = useActiveSlide();
  const activeIndex = active
    ? slides.findIndex((slide) => slide['@id'] === active)
    : -1;

  const setTarget = (index: number, target: SlideTarget) => {
    const slide: Slide = { '@id': newId(), ...slides[index], href: [target] };
    setBlock({
      ...data,
      slides: slides.length
        ? slides.map((item, i) => (i === index ? slide : item))
        : [slide],
    });
  };

  if (!slides.length) {
    return <SlidePlaceholder onSelect={(target) => setTarget(0, target)} />;
  }

  return (
    <SliderBlockView
      data={data}
      variation={variation}
      isEditMode
      slideIndex={activeIndex < 0 ? undefined : activeIndex}
      onSlideChange={(index) => setActiveSlide(slides[index]?.['@id'] ?? null)}
      renderPlaceholder={(_slide, index) => (
        <SlidePlaceholder onSelect={(target) => setTarget(index, target)} />
      )}
    />
  );
};

export default SliderBlockEdit;
