import {
  addBlock,
  chooseTarget,
  editDocument,
  expectLoaded,
  save,
} from './blocks';
import { createContent, createImage } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor adds logos, one of them with a link', async ({ page }) => {
  await createImage(page, 'my-logo', 'My Logo');
  await createContent(page, {
    contentType: 'Document',
    contentId: 'partner',
    contentTitle: 'Our partner',
    transition: 'publish',
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'mostUsed', 'logos');
  const block = page.locator('.block.logos');
  await expect(
    block.getByText('Please set logos as source for this block'),
  ).toBeVisible();

  const list = page.locator('.object-list-widget');
  for (const [index, alt] of ['Partner A', 'Partner B'].entries()) {
    await list.getByRole('button', { name: 'Add logo' }).click();
    await expect(
      list.locator('.olw-item-wrapper.active .olw-item-title'),
    ).toHaveText(`Logo #${index + 1}`);
    const item = list.locator('.olw-item-content.active');
    await chooseTarget(page, 'My Logo', 'logo-0');
    await item.getByRole('textbox', { name: 'Alt text' }).fill(alt);
  }
  await chooseTarget(page, 'Our partner', 'href-2');
  await expect(block.getByRole('listitem')).toHaveCount(2);
  await save(page);

  await expect(block.getByRole('listitem')).toHaveCount(2);
  await expectLoaded(block.getByRole('img', { name: 'Partner A' }));
  await expectLoaded(block.getByRole('img', { name: 'Partner B' }));
  await expect(block.getByRole('link')).toHaveCount(1);
  await expect(block.getByRole('link', { name: 'Partner B' })).toHaveAttribute(
    'href',
    '/partner',
  );
});

test('An editor saves an empty logos block', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'mostUsed', 'logos');
  await save(page);

  // The page still shows, and the editor opens again
  await expect(
    page.getByRole('heading', { level: 1, name: 'Document' }),
  ).toBeVisible();
  await editDocument(page, '/document');
  await expect(
    page.locator('.block.logos').getByText('Please set logos as source'),
  ).toBeVisible();
});
