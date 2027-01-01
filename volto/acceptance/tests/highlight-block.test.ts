import { addBlock, editDocument, expectLoaded, save } from './blocks';
import { createContent, createImage } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor adds a highlight with an image, texts, a button and a color', async ({
  page,
}) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await createImage(page, 'my-image', 'My Image');
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'mostUsed', 'highlight');

  const highlight = page.locator('.block.highlight');
  await highlight
    .getByRole('button', { name: 'Pick an existing image' })
    .click();
  await page.locator('aside .breadcrumbs svg.home-icon').click();
  await page.getByLabel('Select My Image', { exact: true }).dblclick();

  const kicker = highlight.locator('.headtitle [contenteditable=true]');
  await kicker.click();
  await kicker.pressSequentially('News');
  const title = highlight.locator('.title [contenteditable=true]');
  await title.click();
  await title.pressSequentially('Highlight - Title');
  const description = highlight.locator('.description [contenteditable=true]');
  await description.click();
  await description.pressSequentially('Description Text');

  const button = page.locator('#field-button');
  await button.check({ force: true });
  await expect(button).toBeChecked();
  await page.locator('#field-buttonText').fill('read more');

  // The theme turns the chosen color into CSS, which plain Volto doesn't.
  const color = page.getByRole('button', { name: 'Sky Blue' });
  await expect(color).not.toHaveClass(/active/);
  await color.click();
  await expect(color).toHaveClass(/active/);

  const expectContent = async () => {
    await expectLoaded(highlight.locator('.highlight-image-wrapper > img'));
    await expect(highlight.getByText('News', { exact: true })).toBeVisible();
    await expect(
      highlight.getByRole('heading', { name: 'Highlight - Title' }),
    ).toBeVisible();
    await expect(highlight.getByText('Description Text')).toBeVisible();
    await expect(highlight.getByText('read more')).toBeVisible();
  };
  await expectContent();
  await save(page);
  await expect(page.locator('.block-editor-highlight')).toHaveCount(0);
  await expectContent();

  await editDocument(page, '/document');
  await title.click();
  await expect(color).toHaveClass(/active/);
});
