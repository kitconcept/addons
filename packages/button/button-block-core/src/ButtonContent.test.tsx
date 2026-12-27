import { render, screen } from '@testing-library/react';
import { ButtonContent } from './ButtonContent';
import type { ButtonContentProps, ButtonLinkProps } from './ButtonContent';

const Link = ({ target, openInNewTab, children }: ButtonLinkProps) => (
  <a
    href={target['@id']}
    target={openInNewTab ? '_blank' : undefined}
    rel="noopener noreferrer"
  >
    {children}
  </a>
);
const Button: ButtonContentProps['Button'] = (props) => (
  <button type="button" {...props} />
);
const show = (
  data: ButtonContentProps['data'],
  props: Partial<ButtonContentProps> = {},
) =>
  render(
    <ButtonContent
      data={data}
      placeholder="Button text"
      Link={Link}
      Button={Button}
      {...props}
    />,
  );

describe('ButtonContent', () => {
  it('links to its target on the first render', () => {
    show({ title: 'Read more', href: [{ '@id': '/news' }] });
    const link = screen.getByRole('link', { name: 'Read more' });
    expect(link.getAttribute('href')).toBe('/news');
    expect(link.getAttribute('target')).toBeNull();
  });

  it('opens the link in a new tab', () => {
    show({ title: 'A', href: [{ '@id': '/news' }], openLinkInNewTab: true });
    expect(screen.getByRole('link').getAttribute('target')).toBe('_blank');
  });

  it.each([undefined, []])('is a button without a target (%s)', (href) => {
    show({ href });
    const button = screen.getByRole('button', { name: 'Button text' });
    expect(button.className).toBe('noLink');
  });

  it('does not link while editing', () => {
    show({ title: 'A', href: [{ '@id': '/news' }] }, { isEditMode: true });
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button', { name: 'A' })).toBeTruthy();
  });
});
