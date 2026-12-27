import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it, vi } from 'vitest';
import config from '@plone/volto/registry';
import View from './View';

// The form needs the store and the backend: the acceptance tests cover it.
vi.mock('./Form', () => ({ default: () => null }));

config.blocks.blocksConfig = { contactList: {} };

const renderView = (props) =>
  render(
    <IntlProvider locale="en">
      <View {...props} />
    </IntlProvider>,
  );

const block = (contact) => ({
  '@type': 'contactList',
  hrefList: [{ '@id': 'item-1', href: [{ '@id': '/ada', ...contact }] }],
});

describe('Contact block', () => {
  it('offers the form only for a contact with an email', () => {
    const { unmount } = renderView({
      data: block({ title: 'Ada Lovelace', has_email: true }),
    });
    expect(screen.getByText('Ada Lovelace')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Contact' })).toBeTruthy();
    unmount();

    renderView({ data: block({ title: 'Ada Lovelace', has_email: false }) });
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('asks the editor to choose a contact', () => {
    renderView({ data: { '@type': 'contactList' }, isEditMode: true });
    expect(screen.getByText(/Please choose an existing contact/)).toBeTruthy();
  });
});
