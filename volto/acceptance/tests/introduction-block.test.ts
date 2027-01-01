import type { Page } from '@playwright/test';

import { addBlock, editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

async function addIntroduction(page: Page) {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'mostUsed', 'introduction');
  return page.locator('.block.introduction [contenteditable=true]');
}

test('An editor adds an introduction', async ({ page }) => {
  const editable = await addIntroduction(page);
  await editable.click();
  await editable.pressSequentially('This is an introduction');
  await save(page);
  await page.goto('/document');

  await expect(page.locator('.block.introduction')).toHaveText(
    'This is an introduction',
  );
});

test('Enter in an introduction adds another one', async ({ page }) => {
  const editable = await addIntroduction(page);
  // The new block has the focus: typing needs no click.
  await expect(editable).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.locator('.block.introduction .slate-editor')).toHaveCount(
    2,
  );
});
