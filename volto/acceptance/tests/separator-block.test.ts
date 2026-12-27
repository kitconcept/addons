import { addBlock, editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor adds a short separator', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'mostUsed', 'separator');
  await page.locator('#sidebar-properties').getByText('Short line').click();
  await save(page);

  await expect(page.locator('.block.separator .line')).toHaveCount(1);
  const response = await page.request.get(
    'http://127.0.0.1:55001/plone/document',
    { headers: { Accept: 'application/json' } },
  );
  const { blocks } = await response.json();
  expect(Object.values(blocks)).toContainEqual(
    expect.objectContaining({
      '@type': 'separator',
      styles: expect.objectContaining({ shortLine: true }),
    }),
  );
});
