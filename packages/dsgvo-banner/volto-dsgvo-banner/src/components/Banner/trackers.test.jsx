import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Google from './Google';
import Matomo from './Matomo';

const state = vi.hoisted(() => ({ cookies: {}, settings: {} }));

vi.mock('react-cookie', () => ({
  useCookies: () => [state.cookies, vi.fn(), vi.fn()],
}));
vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/news' }),
}));
vi.mock('../useSettings', () => ({ default: () => state.settings }));
// The tests pass the libraries themselves.
vi.mock('@plone/volto/helpers/Loadable/Loadable', () => ({
  injectLazyLibs: () => (component) => component,
}));

beforeEach(() => {
  state.cookies = {};
});

describe('Google', () => {
  const ga = { initialize: vi.fn(), send: vi.fn() };
  const reactGa = { default: ga };

  beforeEach(() => {
    vi.clearAllMocks();
    state.settings = { tracker: { type: 'google', id: 'G-1' } };
  });

  it('loads nothing until the visitor agrees', () => {
    const { rerender } = render(<Google reactGa={reactGa} />);

    expect(ga.initialize).not.toHaveBeenCalled();
    expect(ga.send).not.toHaveBeenCalled();
    expect(window['ga-disable-G-1']).toBe(true);

    state.cookies = { confirm_tracking: '1' };
    rerender(<Google reactGa={reactGa} />);

    expect(ga.initialize).toHaveBeenCalledWith([
      { trackingId: 'G-1', gaOptions: {}, gtagOptions: {} },
    ]);
    expect(ga.send).toHaveBeenCalledWith({
      hitType: 'pageview',
      page: '/news',
    });
    expect(ga.initialize.mock.invocationCallOrder[0]).toBeLessThan(
      ga.send.mock.invocationCallOrder[0],
    );
    expect(window['ga-disable-G-1']).toBe(false);
  });

  it('loads nothing when the visitor rejects', () => {
    state.cookies = { confirm_cookies: '1', confirm_tracking: '0' };
    render(<Google reactGa={reactGa} />);

    expect(ga.initialize).not.toHaveBeenCalled();
  });
});

describe('Matomo', () => {
  const create = vi.fn();
  const trackPageView = vi.fn();
  const matomoTracker = {
    default: class {
      constructor(options) {
        create(options);
      }
      trackPageView = trackPageView;
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    state.settings = {
      tracker: { type: 'matomo', id: 1, urlBase: 'https://matomo.example' },
    };
  });

  it('loads nothing until the visitor agrees, then tracks the page once', () => {
    const { rerender } = render(<Matomo matomoTracker={matomoTracker} />);

    expect(create).not.toHaveBeenCalled();

    state.cookies = { confirm_tracking: '1' };
    rerender(<Matomo matomoTracker={matomoTracker} />);
    rerender(<Matomo matomoTracker={matomoTracker} />);

    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith({
      urlBase: 'https://matomo.example',
      siteId: 1,
    });
    expect(trackPageView).toHaveBeenCalledTimes(1);
  });

  it('loads nothing when the visitor rejects', () => {
    state.cookies = { confirm_cookies: '1', confirm_tracking: '0' };
    render(<Matomo matomoTracker={matomoTracker} />);

    expect(create).not.toHaveBeenCalled();
  });
});
