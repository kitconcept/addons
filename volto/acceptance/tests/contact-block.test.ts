import type { Page } from '@playwright/test';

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

/** Adds a page with a contact list, from the toolbar of the folder. */
async function addContactPage(page: Page) {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'team',
    contentTitle: 'Team',
  });
  await createContent(page, { ...person, path: '/team' });
  await login(page);
  await page.goto('/team');
  await page.locator('#toolbar-add').click();
  await page.locator('#toolbar-add-document').click();
  await page.locator('.documentFirstHeading').click();
  await page.keyboard.type('My Page');
  await addBlock(page, 'common', 'contactList');
  await page.locator('input[name="headline"]').fill('Contact');
  await page
    .locator('#sidebar-properties')
    .getByRole('button', { name: 'Open object browser' })
    .click();
  await page.getByLabel('Select Leonardo da Vinci').dblclick();
  await page.locator('#toolbar-save').click();
  await expect(page).toHaveURL(/\/team\/my-page$/);
  await expect(page.locator('#page-document')).toContainText(
    'Leonardo da Vinci',
  );
}

test('An editor adds a contact', async ({ page }) => {
  await addContactPage(page);
});

test('The contact block follows changes of the contact', async ({ page }) => {
  await addContactPage(page);
  await editDocument(page, '/team/leonardo');
  await page.locator('input[name="first_name"]').fill('Leonardo Edited');
  await save(page);

  await page.goto('/team/my-page');
  await expect(page.locator('#page-document')).toContainText('Leonardo Edited');
});

test('An editor adds a contact and sends a message', async ({ page }) => {
  await login(page);
  await page.goto('/controlpanel/mail');
  // The name is required: without it, the panel saves nothing
  await page.locator('#field-email_from_name').fill('Plone');
  await page.locator('#field-email_from_address').fill('test@example.org');
  const stored = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      response.url().endsWith('/@controlpanels/mail'),
  );
  await page.locator('#toolbar-save').click();
  expect((await stored).ok()).toBeTruthy();
  await addContactPage(page);

  await page
    .locator('.block.contact-list .contact-detail')
    .getByRole('button', { name: 'Contact' })
    .click();
  await expect(page.locator('.contact-form-overlay #heading')).toContainText(
    'Contact: Write a Message',
  );
  const form = page.locator('.contact-form-container');
  await form.locator('input[name="subject"]').fill('Test Subject');
  await form
    .locator('textarea[name="message"]')
    .fill('This is a test message.');
  await form.locator('input[name="name"]').fill('John Doe');
  await form.locator('input[name="email"]').fill('johndoe@example.com');
  await form.locator('.dropdown button').click();
  await page.getByRole('option', { name: 'Mr', exact: true }).click();
  await form.locator('#privacy-consent-label').click();
  await form.locator('#age-consent-label').click();
  await form.locator('button[name="submit"]').click();

  await expect(form.locator('.contact-form legend.sent')).toContainText(
    'Your message has been successfully, delivered to "Leonardo da Vinci"',
  );
});
