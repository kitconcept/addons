import { save } from './blocks';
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
