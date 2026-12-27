import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import config from '@plone/registry';
import type { BlockEditProps, BlockViewProps } from '@plone/types';
import ButtonBlockEdit from './ButtonBlockEdit';
import ButtonBlockView from './ButtonBlockView';

vi.mock('@plone/layout/helpers/useIsAnonymous', () => ({
  useIsAnonymous: () => true,
}));

const data = {
  '@type': '__button',
  title: 'Read more',
  href: [{ '@id': '/news' }],
  openLinkInNewTab: true,
};

beforeAll(() => {
  config.registerComponent({
    name: 'Link',
    component: ({ children, ...props }: { children: ReactNode }) => (
      <a {...props}>{children}</a>
    ),
  });
});

describe('Button block', () => {
  it('links to its target', () => {
    render(<ButtonBlockView {...({ data } as unknown as BlockViewProps)} />);
    const link = screen.getByRole('link', { name: 'Read more' });
    expect(link.getAttribute('href')).toBe('/news');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('does not link in the editor', () => {
    render(<ButtonBlockEdit {...({ data } as unknown as BlockEditProps)} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Read more')).toBeTruthy();
  });
});
