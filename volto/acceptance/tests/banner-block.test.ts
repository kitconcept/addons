import type { Page } from '@playwright/test';

import { addBlock, editDocument, save } from './blocks';
import { createContent, createImage, IMAGE } from './content';
import { login } from './login';
import { expect, test } from './test';

async function addBanner(page: Page) {
  await createImage(page, 'my-image', 'My Image');
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
  });
  await login(page);
  await editDocument(page, '/my-page');
  await addBlock(page, 'common', 'banner');
  return page.locator('.block-editor-banner');
}

/** The saved banner shows its two lines of text on a loaded image. */
async function expectBanner(
  page: Page,
  { src, alt, lines }: { src: RegExp; alt: string; lines: string[] },
) {
  await page.goto('/my-page');
  const banner = page.locator('.block.banner');
  await expect(banner.locator('.banner-inner-container .text p')).toHaveText(
    lines,
  );
  const image = banner.locator('img.image');
  await expect(image).toHaveAttribute('src', src);
  await expect(image).toHaveAttribute('alt', alt);
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
}

test('An editor adds a banner with an uploaded image', async ({ page }) => {
  const banner = await addBanner(page);
  await banner.locator('input[type="file"]').setInputFiles({
    name: 'halfdome.png',
    mimeType: 'image/png',
    buffer: Buffer.from(IMAGE, 'base64'),
  });

  await page.locator('#field-text').fill('Blue Orchids');
  await page
    .locator('#field-additionalText')
    .fill('are growing on the mountain tops');
  const layout = page.getByRole('radio', { name: 'Layout' });
  await layout.check({ force: true });
  await expect(layout).toBeChecked();
  await save(page);

  await expectBanner(page, {
    src: /\/my-page\/halfdome\.png\/@@images\/image/,
    alt: '',
    lines: ['Blue Orchids', 'are growing on the mountain tops'],
  });
});

test('An editor adds a banner with an image of the site', async ({ page }) => {
  const banner = await addBanner(page);
  await banner.getByRole('button', { name: 'Pick an existing image' }).click();
  await page.locator('aside .breadcrumbs svg.home-icon').click();
  await page.getByLabel('Select My Image', { exact: true }).click();

  await page.locator('#field-alt').fill('Plone Logo');
  await page.locator('#field-text').fill('Lorem Ipsum');
  await page.locator('#field-additionalText').fill('dolor sit amet');
  await save(page);

  await expectBanner(page, {
    src: /\/my-image\/@@images\/image/,
    alt: 'Plone Logo',
    lines: ['Lorem Ipsum', 'dolor sit amet'],
  });
});
