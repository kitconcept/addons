import type { ReactNode } from 'react';
import { act, render, screen } from '@testing-library/react';
import config from '@plone/registry';
import type {
  BlockEditProps,
  BlockViewProps,
  FormWidgetProps,
} from '@plone/types';
import type { Slide } from '@kitconcept/slider-block-core';
import install from '../index';
import { setActiveSlide } from './activeSlide';
import SliderBlockEdit from './SliderBlockEdit';
import SliderBlockView from './SliderBlockView';
import SlidesWidget from './SlidesWidget';
import { SliderSchema } from './schema';

vi.mock('@plone/layout/helpers/useIsAnonymous', () => ({
  useIsAnonymous: () => true,
}));

const slides = [
  { '@id': 'a', title: 'Report', href: [{ '@id': '/report' }] },
  { '@id': 'b', href: [{ '@id': '/events', title: 'Events' }] },
];
const data = { '@type': 'slider', slides };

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
  config.set('blocks', { blocksConfig: {} } as never);
  config.set('widgets', {} as never);
  install(config);
  config.registerComponent({
    name: 'Link',
    component: ({ children, ...props }: { children: ReactNode }) => (
      <a {...props}>{children}</a>
    ),
  });
});

describe('Slider block', () => {
  it('links its slides, and takes missing texts from their targets', () => {
    render(<SliderBlockView {...({ data } as unknown as BlockViewProps)} />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/report',
      '/events',
    ]);
    expect(screen.getByRole('heading', { name: 'Events' })).toBeTruthy();
  });

  it('does not link in the editor', () => {
    render(<SliderBlockEdit {...({ data } as unknown as BlockEditProps)} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Report')).toBeTruthy();
  });

  it('fills an empty block with the picked content', () => {
    const setBlock = vi.fn();
    config.registerWidget({
      key: 'widget',
      definition: {
        object_browser: ({
          onChange,
        }: {
          onChange: (items: object[]) => void;
        }) => (
          <button onClick={() => onChange([{ '@id': '/news' }])}>Pick</button>
        ),
      },
    });
    const props = { data: { '@type': 'slider' }, setBlock };
    render(<SliderBlockEdit {...(props as unknown as BlockEditProps)} />);
    screen.getByRole('button', { name: 'Pick' }).click();
    expect(setBlock).toHaveBeenCalledWith({
      '@type': 'slider',
      slides: [{ '@id': expect.any(String), href: [{ '@id': '/news' }] }],
    });
  });

  it('opens the slide that the block shows in the settings', () => {
    config.registerWidget({
      key: 'widget',
      definition: {
        object_list: ({ expandedItem }: { expandedItem: string | null }) => (
          <output>{String(expandedItem)}</output>
        ),
      },
    });
    render(
      <SlidesWidget
        {...({ value: slides } as unknown as FormWidgetProps<Slide[] | null>)}
      />,
    );
    expect(screen.getByRole('status').textContent).toBe('null');
    act(() => setActiveSlide('b'));
    expect(screen.getByRole('status').textContent).toBe('b');
    act(() => setActiveSlide('of another slider'));
    expect(screen.getByRole('status').textContent).toBe('null');
  });

  it('offers autoplay only on sites that turn it on', () => {
    const ids = () => SliderSchema().fieldsets.map(({ id }) => id);
    expect(ids()).toEqual(['default']);
    Object.assign(config.blocks.blocksConfig.slider, { enableAutoPlay: true });
    expect(ids()).toEqual(['default', 'autoplay']);
  });
});
