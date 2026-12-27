import type { Page } from '@playwright/test';

import { addBlock, editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

async function addHeading(page: Page) {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'text', 'heading');
  return page.locator('.block.heading .editable');
}

test('An editor adds a heading', async ({ page }) => {
  const editable = await addHeading(page);
  await editable.pressSequentially('Our services');
  await save(page);
  await page.goto('/document');

  await expect(
    page.getByRole('heading', { level: 2, name: 'Our services' }),
  ).toBeVisible();
});

test('An editor chooses the level of a heading', async ({ page }) => {
  const editable = await addHeading(page);
  await page
    .locator('#sidebar-properties .field-wrapper-tag .react-select__control')
    .click();
  await page
    .locator('.react-select__option')
    .getByText('h3', { exact: true })
    .click();
  await editable.click();
  await editable.pressSequentially('Our services');
  await save(page);
  await page.goto('/document');

  await expect(
    page.getByRole('heading', { level: 3, name: 'Our services' }),
  ).toBeVisible();
});

// Markup and entities that the editor types must show as typed.
for (const [kind, text] of [
  [
    'special characters',
    '& ` ~ ! @ # $ % ^ & * - _ = + [ ] ; : , . < > / ? /(/)/}/{',
  ],
  ['HTML entities', '&nbsp &#160 < &lt &#60 > &gt &#62 & &amp &#38 ”'],
  [
    'HTML tags',
    '<script>document.getElementById();</script> <a href=“foo”>whatever</a>',
  ],
]) {
  test(`A heading keeps ${kind}`, async ({ page }) => {
    const editable = await addHeading(page);
    await editable.pressSequentially(text);
    await save(page);
    await page.goto('/document');

    await expect(page.locator('.block.heading h2')).toHaveText(text);
  });
}
