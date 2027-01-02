import { editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor opens a page in the editor and saves it', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Test document',
  });
  await login(page);
  await page.goto('/document');
  await page.getByRole('link', { name: 'Edit', exact: true }).click();
  await expect(page).toHaveURL(/\/document\/edit$/);
  await save(page);
});

test('An editor adds a page with a text', async ({ page }) => {
  await login(page);
  await page.goto('/');
  await page.locator('#toolbar-add').click();
  await page.locator('#toolbar-add-document').click();
  const title = page.locator('.block.title [contenteditable=true]');
  await title.fill('My Page');
  await expect(title).toHaveText('My Page');
  const text = page.locator('.block.slate [contenteditable=true]');
  await text.fill('This is the text');
  await expect(text).toHaveText('This is the text');

  await page.locator('#toolbar-save').click();
  await expect(page).toHaveURL(/\/my-page$/);
  await expect(page.locator('#page-document')).toContainText(
    'This is the text',
  );
});

// As in Volto Light Theme
test('An editor adds a link to a text', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Test document',
  });
  await login(page);
  await page.clock.install();
  await editDocument(page, '/document');
  const text = page.locator('.block.slate [contenteditable=true]');
  await text.click();
  await text.pressSequentially('Colorless green ideas sleep furiously.');
  // Slate ignores a selection made while it still updates its own after the
  // typing, so select the word until Slate shows it as selected.
  await expect(async () => {
    await text.evaluate((element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const start = node.textContent?.indexOf('furiously') ?? -1;
        if (start === -1) continue;
        window.getSelection()?.setBaseAndExtent(node, start, node, start + 9);
        return;
      }
      throw new Error('The text is not in the editor');
    });
    await expect(text.locator('.highlight-selection')).toHaveText('furiously', {
      timeout: 1000,
    });
  }).toPass();
  // Slate keeps the selection for the link 200 ms later
  await page.clock.runFor(200);
  await page
    .locator('.slate-inline-toolbar')
    .getByTitle('Add link', { exact: true })
    .click();
  const input = page.locator('.slate-toolbar .link-form-container input');
  await expect(input).toBeFocused();
  await input.pressSequentially('https://google.com');
  await input.press('Enter');
  await expect(text.locator('a')).toHaveText('furiously');
  await save(page);

  const paragraph = page.locator('#page-document p');
  await expect(paragraph).toHaveText('Colorless green ideas sleep furiously.');
  await expect(paragraph.locator('a')).toHaveText('furiously');
  await expect(paragraph.locator('a')).toHaveAttribute(
    'href',
    'https://google.com',
  );
});
