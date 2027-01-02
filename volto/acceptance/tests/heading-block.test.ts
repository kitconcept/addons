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

// Volto Light Theme allows only h2, so its sites offer no choice. The unit tests
// of the add-on cover the choice of other levels.
test('An editor keeps the level of a saved heading', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
    bodyModifier: (body) => ({
      ...body,
      blocks: { heading: { '@type': 'heading', heading: 'Our', tag: 'h3' } },
      blocks_layout: { items: ['heading'] },
    }),
  });
  await login(page);
  await editDocument(page, '/document');
  const editable = page.locator('.block.heading .editable');
  await editable.click();
  await editable.press('End');
  await editable.pressSequentially(' services');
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
