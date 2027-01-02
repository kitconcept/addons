import { addBlock, editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor adds a timeline with three items', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Test document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'common', 'timeline');

  const items = [
    ['2024-01-01', 'Timeline content-1'],
    ['2025-01-02', 'Timeline content-2'],
    ['2026-01-03', 'Timeline content-3'],
  ];
  for (const [index, [time, content]] of items.entries()) {
    await page.getByRole('button', { name: 'Add Timeline' }).click();
    const list = page.locator('.object-list-widget');
    await expect(
      list.locator('.olw-item-wrapper.active .olw-item-title'),
    ).toHaveText(`Timeline #${index + 1}`);
    const item = list.locator('.olw-item-content.active');
    await item.getByRole('textbox', { name: 'Title' }).fill(time);
    await item.getByRole('textbox', { name: 'Description' }).fill(content);
  }

  await save(page);
  const entries = page.locator('.block.timeline ul li');
  await expect(entries).toHaveCount(3);
  for (const [index, [time, content]] of items.entries()) {
    await expect(entries.nth(index)).toContainText(time);
    await expect(entries.nth(index)).toContainText(content);
  }
});
