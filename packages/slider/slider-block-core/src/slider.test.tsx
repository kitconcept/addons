import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { SlideContent, SliderCarousel, withTargetTexts } from './index';
import type { Slide, SlideLinkProps } from './index';
import { getAutoplayOptions } from './data';

const Link = ({ target, openInNewTab, children, ...props }: SlideLinkProps) => (
  <a
    {...props}
    href={target['@id']}
    {...(openInNewTab && { target: '_blank', rel: 'noopener' })}
  >
    {children}
  </a>
);
const Image = ({ item }: { item: { '@id': string } }) => (
  <img src={item['@id']} alt="" data-testid="image" />
);
const Button = ({ children }: { children: ReactNode }) => (
  <span>{children}</span>
);
const app = { Link, Image, Button, buttonText: 'Continue reading' };

const slide: Slide = {
  '@id': 'a',
  title: 'Report',
  href: [{ '@id': '/report', image_field: 'image' }],
};

beforeAll(() => {
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.assign(window, {
    ResizeObserver: Observer,
    IntersectionObserver: Observer,
    matchMedia: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
});

describe('SlideContent', () => {
  it.each(['default', 'simple'] as const)('links the %s layout', (layout) => {
    render(<SlideContent {...app} slide={slide} layout={layout} isActive />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/report');
    expect(link.getAttribute('tabindex')).toBeNull();
    expect(screen.getByText('Continue reading')).toBeTruthy();
  });

  it('keeps the slides out of sight out of the tab order', () => {
    render(<SlideContent {...app} slide={slide} isActive={false} />);
    expect(screen.getByRole('link').getAttribute('tabindex')).toBe('-1');
  });

  it('shows its own image before the one of its target', () => {
    const own = { ...slide, preview_image: [{ '@id': '/own' }] };
    render(<SlideContent {...app} slide={own} isActive />);
    expect(screen.getByTestId('image').getAttribute('src')).toBe('/own');
  });

  it('does not link in the editor, and shows a placeholder if empty', () => {
    const { rerender } = render(
      <SlideContent {...app} slide={slide} isActive isEditMode />,
    );
    expect(screen.queryByRole('link')).toBeNull();
    rerender(
      <SlideContent
        {...app}
        slide={{ '@id': 'b' }}
        isActive
        isEditMode
        placeholder="Pick a page"
      />,
    );
    expect(screen.getByText('Pick a page')).toBeTruthy();
  });
});

describe('SliderCarousel', () => {
  const props = {
    labels: { previous: 'Previous', next: 'Next', goTo: 'Go to slide' },
    icons: { previous: '<', next: '>' },
    renderSlide: (item: Slide) => <p>{item.title}</p>,
  };

  it('shows all slides, and controls only if there are several', () => {
    const { rerender } = render(
      <SliderCarousel {...props} data={{ slides: [slide] }} />,
    );
    expect(screen.getByText('Report')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
    const slides = [slide, { '@id': 'b', title: 'Events' }];
    rerender(<SliderCarousel {...props} data={{ slides }} />);
    expect(screen.getByText('Events')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
    rerender(<SliderCarousel {...props} data={{ slides, hideArrows: true }} />);
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
  });
});

describe('data', () => {
  it('takes the texts of the target for the ones a slide lacks', () => {
    const href = [{ '@id': '/x', Title: 'Target', Description: 'Text' }];
    expect(withTargetTexts({ title: 'Own', href })).toMatchObject({
      title: 'Own',
      description: 'Text',
    });
  });

  it('waits 4 seconds between slides unless told otherwise', () => {
    expect(getAutoplayOptions({})).toBeUndefined();
    expect(getAutoplayOptions({ autoplayEnabled: true })?.delay).toBe(4000);
  });
});
