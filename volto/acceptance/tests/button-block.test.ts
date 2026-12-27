import { addBlock, editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor adds a button that links to a page', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'report',
    contentTitle: 'Report',
    transition: 'publish',
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'common', '__button');

  const sidebar = page.locator('#sidebar-properties');
  await sidebar.locator('.field-wrapper-title input').fill('Read the report');
  await sidebar.getByRole('button', { name: 'Open object browser' }).click();
  await page.locator('aside .breadcrumbs svg.home-icon').click();
  await page.getByLabel('Select Report').dblclick();
  await sidebar.getByText('Open in a new tab').click();
  await save(page);

  const link = page.getByRole('link', { name: 'Read the report' });
  await expect(link).toHaveAttribute('href', '/report');
  await expect(link).toHaveAttribute('target', '_blank');
});
