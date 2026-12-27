import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { getAutoplayOptions } from './data';
import type { Slide, SliderBlockData } from './data';

export type SliderCarouselProps = {
  data: SliderBlockData;
  className?: string;
  style?: CSSProperties;
  /** While editing, the slides do not move on their own. */
  isEditMode?: boolean;
  /** The slide to show. Without it, the carousel starts at the first one. */
  slideIndex?: number;
  /** Called with the slide that the carousel moves to. */
  onSlideChange?: (index: number) => void;
  /** The names of the controls, translated. */
  labels: { previous: string; next: string; goTo: string };
  icons: { previous: ReactNode; next: ReactNode };
  renderSlide: (
    slide: Slide,
    state: { index: number; isActive: boolean },
  ) => ReactNode;
};

const INITIAL = { selected: 0, count: 0, canPrev: false, canNext: false };

/** The slides, with their arrows and dots. */
export const SliderCarousel = ({
  data,
  className,
  style,
  isEditMode = false,
  slideIndex,
  onSlideChange,
  labels,
  icons,
  renderSlide,
}: SliderCarouselProps) => {
  const slides = data.slides ?? [];
  const autoplay = isEditMode ? undefined : getAutoplayOptions(data);
  const { delay, jump } = autoplay ?? {};
  const plugins = useMemo(
    () => (delay === undefined ? [] : [Autoplay({ delay, jump })]),
    [delay, jump],
  );
  const [viewportRef, embla] = useEmblaCarousel({ loop: true }, plugins);
  const [state, setState] = useState(INITIAL);
  const [width, setWidth] = useState<number>();

  // The listeners below read the last props without subscribing again.
  const latest = useRef({ slideIndex, onSlideChange });
  useEffect(() => {
    latest.current = { slideIndex, onSlideChange };
  });

  useEffect(() => {
    if (!embla) return;

    const update = () => {
      setState({
        selected: embla.selectedScrollSnap(),
        count: embla.scrollSnapList().length,
        canPrev: embla.canScrollPrev(),
        canNext: embla.canScrollNext(),
      });
      setWidth(embla.rootNode().getBoundingClientRect().width);
    };
    const onSelect = () => {
      update();
      latest.current.onSlideChange?.(embla.selectedScrollSnap());
    };
    // Embla starts again when slides are added or removed. A new slide may
    // have been asked for before it was there, or the asked one may be gone.
    const onReInit = () => {
      update();
      const { slideIndex: wanted, onSlideChange: notify } = latest.current;
      if (wanted === undefined || wanted === embla.selectedScrollSnap()) return;
      if (wanted < embla.scrollSnapList().length) embla.scrollTo(wanted);
      else notify?.(embla.selectedScrollSnap());
    };

    update();
    embla.on('select', onSelect);
    embla.on('reInit', onReInit);
    return () => {
      embla.off('select', onSelect);
      embla.off('reInit', onReInit);
    };
  }, [embla]);

  useEffect(() => {
    if (!embla || slideIndex === undefined) return;
    if (
      slideIndex !== embla.selectedScrollSnap() &&
      slideIndex < embla.scrollSnapList().length
    ) {
      embla.scrollTo(slideIndex);
    }
  }, [embla, slideIndex]);

  const hasControls = slides.length > 1;

  return (
    <div
      className={className}
      style={
        {
          ...style,
          ...(width && { '--slider-container-width': `${width}px` }),
        } as CSSProperties
      }
    >
      {slides.length > 0 && (
        <div className="slider-wrapper">
          {hasControls && !data.hideArrows && (
            <>
              <button
                type="button"
                className="slider-button slider-button-prev"
                aria-label={labels.previous}
                disabled={!state.canPrev}
                onClick={() => embla?.scrollPrev()}
              >
                {icons.previous}
              </button>
              <button
                type="button"
                className="slider-button slider-button-next"
                aria-label={labels.next}
                disabled={!state.canNext}
                onClick={() => embla?.scrollNext()}
              >
                {icons.next}
              </button>
            </>
          )}
          <div className="slider-viewport" ref={viewportRef}>
            <div className="slider-container">
              {slides.map((slide, index) => (
                <div key={slide['@id'] ?? index} className="slider-slide">
                  {renderSlide(slide, {
                    index,
                    isActive: index === state.selected,
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {hasControls && (
        <div className="slider-dots">
          {Array.from({ length: state.count }, (_, index) => (
            <button
              key={index}
              type="button"
              className={
                index === state.selected
                  ? 'slider-dot slider-dot--selected'
                  : 'slider-dot'
              }
              aria-label={`${labels.goTo} ${index + 1}`}
              aria-current={index === state.selected || undefined}
              onClick={() => embla?.scrollTo(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
