import type { ComponentType } from 'react';
import config from '@plone/registry';
import type { FormWidgetProps } from '@plone/types';
import type { Slide } from '@kitconcept/slider-block-core';
import { setActiveSlide, useActiveSlide } from './activeSlide';

/** The `object_list` widget, open at the slide that the block shows. */
const SlidesWidget = (props: FormWidgetProps<Slide[] | null>) => {
  const active = useActiveSlide();
  const ObjectList = config.getWidget('object_list', 'widget') as ComponentType<
    typeof props & {
      expandedItem: string | null;
      onExpandedChange: (id: string | null) => void;
    }
  >;
  const isHere = props.value?.some((slide) => slide['@id'] === active);

  return (
    <ObjectList
      {...props}
      expandedItem={isHere ? active : null}
      onExpandedChange={setActiveSlide}
    />
  );
};

export default SlidesWidget;
