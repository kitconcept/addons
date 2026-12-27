import type { ComponentType, ReactNode } from 'react';
import { getSlideImage, getSlideTarget } from './data';
import type { Slide, SlideTarget } from './data';

export type SlideLinkProps = {
  target: SlideTarget;
  openInNewTab: boolean;
  className: string;
  tabIndex?: number;
  children: ReactNode;
};

export type SlideImageProps = {
  item: SlideTarget;
  imageField?: string;
  sizes: string;
};

export type SlideLayout = 'default' | 'simple';

export type SlideContentProps = {
  slide: Slide;
  /** `default` puts the text over the image, `simple` next to it. */
  layout?: SlideLayout;
  isActive: boolean;
  /** While editing, a slide never links, so that a click selects the block. */
  isEditMode?: boolean;
  /** The text of the button of a slide without one, translated. */
  buttonText: string;
  /** What the editor shows in a slide without a target. */
  placeholder?: ReactNode;
  /** The link of the app: `UniversalLink` in Volto, `Link` in Aurora. */
  Link: ComponentType<SlideLinkProps>;
  /** The image of the app. */
  Image: ComponentType<SlideImageProps>;
  /** What looks like a button. The whole slide is the link. */
  Button: ComponentType<{ children: ReactNode }>;
};

const SIZES: Record<SlideLayout, string> = {
  default: 'auto, (max-width: 1440px) 100vw, 1440px',
  simple: 'auto, (max-width: 768px) 100vw, 600px',
};

const cx = (...names: Array<string | false | undefined>) =>
  names.filter(Boolean).join(' ');

/** What one slide shows. The class names are the ones that themes style. */
export const SlideContent = ({
  slide,
  layout = 'default',
  isActive,
  isEditMode = false,
  buttonText,
  placeholder,
  Link,
  Image,
  Button,
}: SlideContentProps) => {
  const target = getSlideTarget(slide);
  const image = getSlideImage(slide);
  const isSimple = layout === 'simple';
  const align = `has--slider--flagAlign--${slide.flagAlign || 'left'}`;

  const link = (children: ReactNode) =>
    isEditMode || !target ? (
      children
    ) : (
      <Link
        target={target}
        openInNewTab={Boolean(slide.openLinkInNewTab)}
        className="link-container"
        // The other slides are out of sight.
        tabIndex={isActive ? undefined : -1}
      >
        {children}
      </Link>
    );

  const content = (
    <>
      {image && (
        <div className="highlight-image-wrapper gradient">
          <Image
            item={image.item}
            imageField={image.imageField || undefined}
            sizes={SIZES[layout]}
          />
        </div>
      )}
      <div
        className={cx(
          'teaser-item-title',
          'fix-width-issue',
          !isSimple && align,
        )}
      >
        <div className="title">
          {slide.head_title && (
            <span className="supertitle">{slide.head_title}</span>
          )}
          <h2>{slide.nav_title || slide.title}</h2>
        </div>
        <p className={isSimple ? 'slider-description' : undefined}>
          {slide.description}
        </p>
        {!slide.hideButton && <Button>{slide.buttonText || buttonText}</Button>}
      </div>
    </>
  );

  return (
    <div
      className={cx(
        'grid-teaser-item',
        'top',
        !target && isEditMode && 'empty-slide',
        isActive && 'slide-visible',
      )}
    >
      {!target && isEditMode && placeholder}
      {target &&
        (isSimple ? (
          link(
            <div className={cx('teaser-item top', align, 'simple')}>
              {content}
            </div>,
          )
        ) : (
          <div className="teaser-item top">{link(content)}</div>
        ))}
    </div>
  );
};
