/** The content a slide links to, or shows the image of, as the block stores it. */
export type SlideTarget = {
  '@id': string;
  title?: string;
  Title?: string;
  description?: string;
  Description?: string;
  head_title?: string | null;
  hasPreviewImage?: boolean;
  image_field?: string | null;
  image_scales?: unknown;
  [key: string]: unknown;
};

export type Slide = {
  '@id'?: string;
  href?: SlideTarget[] | SlideTarget | null;
  title?: string;
  nav_title?: string;
  head_title?: string | null;
  description?: string;
  preview_image?: SlideTarget[] | SlideTarget | null;
  buttonText?: string;
  hideButton?: boolean;
  flagAlign?: string;
  openLinkInNewTab?: boolean;
  [key: string]: unknown;
};

export type SliderBlockData = {
  slides?: Slide[];
  variation?: string;
  hideArrows?: boolean;
  autoplayEnabled?: boolean;
  autoplayDelay?: number;
  autoplayJump?: boolean;
  [key: string]: unknown;
};

const first = (value: Slide['href']): SlideTarget | undefined => {
  const target = Array.isArray(value) ? value[0] : value;
  return target?.['@id'] ? target : undefined;
};

/** What a slide links to. */
export const getSlideTarget = (slide: Slide) => first(slide.href);

/** The image of a slide: its own, or else the one of its target. */
export const getSlideImage = (slide: Slide) => {
  const override = first(slide.preview_image);
  if (override) return { item: override, imageField: override.image_field };
  const target = getSlideTarget(slide);
  return target && (target.hasPreviewImage || target.image_field)
    ? { item: target, imageField: target.image_field }
    : undefined;
};

/** The slide, with the texts of its target where it has none of its own. */
export const withTargetTexts = (slide: Slide): Slide => {
  const target = getSlideTarget(slide);
  if (!target) return slide;
  return {
    ...slide,
    title: slide.title || target.title || target.Title,
    description: slide.description || target.description || target.Description,
    head_title: slide.head_title || target.head_title,
  };
};

const DEFAULT_AUTOPLAY_DELAY = 4000;

/** The options of Embla's autoplay plugin, or `undefined` if it is off. */
export const getAutoplayOptions = (data: SliderBlockData) =>
  data.autoplayEnabled
    ? {
        delay: data.autoplayDelay ?? DEFAULT_AUTOPLAY_DELAY,
        jump: data.autoplayJump ?? false,
      }
    : undefined;
