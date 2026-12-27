import { addBlock, editDocument, save } from './blocks';
import { createContent, setMailSender } from './content';
import { login } from './login';
import { expect, test } from './test';

// The Person type and the contact form come from kitconcept.contactblock.
const person = {
  contentType: 'Person',
  contentId: 'leonardo',
  contentTitle: 'Leonardo da Vinci',
  transition: 'publish',
  bodyModifier: (body: Record<string, unknown>) => ({
    ...body,
    first_name: 'Leonardo',
    last_name: 'da Vinci',
    contact_email: 'leonardo@example.org',
  }),
};

const contactsPage = {
  contentType: 'Document',
  contentId: 'contacts',
  contentTitle: 'Contacts',
  transition: 'publish',
  bodyModifier: (body: Record<string, unknown>) => ({
    ...body,
    blocks: {
      title: { '@type': 'title' },
      contacts: {
        '@type': 'contactList',
        headline: 'Our team',
        hrefList: [{ '@id': 'item-1', href: [{ '@id': '/leonardo' }] }],
      },
    },
    blocks_layout: { items: ['title', 'contacts'] },
  }),
};

test('A visitor sends a message to a contact', async ({ page }) => {
  await setMailSender(page, 'site@example.org');
  await createContent(page, person);
  await createContent(page, contactsPage);
  await page.goto('/contacts');

  await expect(page.getByRole('heading', { name: 'Our team' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Leonardo da Vinci' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Contact', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name="subject"]').fill('Flying machine');
  await dialog.locator('textarea[name="message"]').fill('Does it fly?');
  await dialog.locator('input[name="name"]').fill('Lisa');
  await dialog.locator('input[name="email"]').fill('lisa@example.org');
  await dialog.locator('#privacy-consent-label').click();
  await dialog.locator('#age-consent-label').click();
  const sent = page.waitForResponse((response) =>
    response.url().endsWith('/leonardo/@contact-form'),
  );
  await dialog.getByRole('button', { name: 'Send Message' }).click();
  expect((await sent).status()).toBe(204);
  await expect(dialog).toContainText('delivered to "Leonardo da Vinci"');
});

test('The page stays up when the form can not reach the backend', async ({
  page,
}) => {
  await createContent(page, person);
  await createContent(page, contactsPage);
  let requests = 0;
  await page.route('**/@form-ticket', (route) => {
    requests += 1;
    return route.abort();
  });
  await page.goto('/contacts');
  await page.getByRole('button', { name: 'Contact', exact: true }).click();
  await expect(
    page.getByRole('dialog').getByText('Error', { exact: true }),
  ).toBeVisible();
  expect(requests).toBeLessThan(5);
});

test('An editor adds a contact', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'team',
    contentTitle: 'Team',
  });
  // Inside the page, where the object browser opens
  await createContent(page, { ...person, path: '/team' });
  await login(page);
  await editDocument(page, '/team');
  await addBlock(page, 'common', 'contactList');
  await page
    .locator('#sidebar-properties')
    .getByRole('button', { name: 'Open object browser' })
    .click();
  await page.getByLabel('Select Leonardo da Vinci').dblclick();
  await save(page);
  await expect(
    page.getByRole('heading', { name: 'Leonardo da Vinci' }),
  ).toBeVisible();
});
