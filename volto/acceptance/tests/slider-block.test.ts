import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';

import { addBlock, editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

// A 2×2 PNG
const IMAGE =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNkYPjPwMDAxMDAwMDAAAANHQEDK+mjRgAAAABJRU5ErkJggg==';

async function createPages(page: Page) {
  await createContent(page, {
    contentType: 'Image',
    contentId: 'my-image',
    contentTitle: 'My Image',
    bodyModifier: (body) => ({
      ...body,
      image: {
        data: IMAGE,
        encoding: 'base64',
        filename: 'image.png',
        'content-type': 'image/png',
      },
    }),
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'my-page',
    contentTitle: 'My Page',
    transition: 'publish',
    bodyModifier: (body) => ({ ...body, preview_image_link: '/my-image' }),
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'plain',
    contentTitle: 'Plain Page',
    transition: 'publish',
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'common', 'slider');
}

/** Picks the target of the slide that is open in the sidebar. */
async function chooseTarget(page: Page, title: string) {
  // Only the fields of the open item are visible
  await page
    .locator(
      '.objectbrowser-field[aria-labelledby^="fieldset-default-field-label-href-0-"]:visible',
    )
    .getByRole('button', { name: 'Open object browser' })
    .click();
  await page.locator('aside .breadcrumbs svg.home-icon').click();
  await page.getByLabel(`Select ${title}`, { exact: true }).dblclick();
}

/** Two slides of My Page, their targets chosen in the sidebar. */
async function addTwoSlidesInSidebar(page: Page) {
  const slides = page.locator('.block.slider .slider-slide');
  await chooseTarget(page, 'My Page');
  await expectLoaded(slides.nth(0).locator('.highlight-image-wrapper img'));
  await page.getByRole('button', { name: 'Add item' }).click();
  await expect(slides.nth(1)).toBeInViewport({ ratio: 1 });
  await chooseTarget(page, 'My Page');
  await expectLoaded(slides.nth(1).locator('.highlight-image-wrapper img'));
}

/** Picks the content of the empty slide from its placeholder. */
async function chooseSource(page: Page, slide: Locator, title: string) {
  // Without a theme, the "Previous slide" arrow covers the left part of this
  // button from the second slide on: click right of the arrow.
  await slide
    .getByRole('button', { name: 'Source' })
    .click({ position: { x: 70, y: 20 } });
  await page.locator('aside .breadcrumbs svg.home-icon').click();
  await page.getByLabel(`Select ${title}`, { exact: true }).dblclick();
}

async function expectLoaded(image: Locator) {
  await expect(image).toHaveJSProperty('complete', true);
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
}

test('An editor saves an empty slider', async ({ page }) => {
  await createPages(page);
  await save(page);

  await expect(page.locator('.block.slider')).toBeAttached();
});

test('An editor adds slides and sees their images right away', async ({
  page,
}) => {
  await createPages(page);
  const slider = page.locator('.block.slider');
  const slides = slider.locator('.slider-slide');

  await chooseSource(page, slider, 'My Page');
  await expectLoaded(slides.nth(0).locator('.highlight-image-wrapper img'));

  await page.getByRole('button', { name: 'Add item' }).click();
  // Wait until the slider has moved to the new slide
  await expect(slides.nth(1)).toBeInViewport({ ratio: 1 });
  await chooseSource(page, slides.nth(1), 'My Page');
  await expectLoaded(slides.nth(1).locator('.highlight-image-wrapper img'));

  await page.getByRole('button', { name: 'Add item' }).click();
  await expect(slides.nth(2)).toBeInViewport({ ratio: 1 });
  await chooseSource(page, slides.nth(2), 'My Page');
  await expectLoaded(slides.nth(2).locator('.highlight-image-wrapper img'));

  await save(page);

  await expect(slides).toHaveCount(3);
  await expectLoaded(slides.nth(0).locator('.highlight-image-wrapper img'));
  await expect(
    slider.getByRole('link', { name: 'My Page' }).first(),
  ).toHaveAttribute('href', '/my-page');
});

test('A slide without an image shows its text', async ({ page }) => {
  await createPages(page);
  const slider = page.locator('.block.slider');

  await chooseSource(page, slider, 'Plain Page');
  const title = slider.locator('.teaser-item-title');
  await expect(title).toBeVisible();
  await expect(title).toHaveCSS('position', 'static');
  await expect(slider.getByText('Continue reading')).toBeVisible();

  await save(page);

  await expect(title).toBeVisible();
  await expect(title).toHaveCSS('position', 'static');
  await expect(slider.getByText('Continue reading')).toBeVisible();
});

test('An editor chooses the targets of the slides in the sidebar', async ({
  page,
}) => {
  await createPages(page);
  await addTwoSlidesInSidebar(page);
  await save(page);

  const slider = page.locator('.block.slider');
  await expectLoaded(slider.locator('.highlight-image-wrapper img').first());
  await expect(slider.locator('.teaser-item-title').first()).toBeVisible();
  await expect(slider.locator('.teaser-item-title').first()).toContainText(
    'My Page',
  );
});

test('A page with a saved slider has no accessibility violations', async ({
  page,
}) => {
  await createPages(page);
  await addTwoSlidesInSidebar(page);
  await save(page);

  const slider = page.locator('.block.slider');
  await expectLoaded(slider.locator('.highlight-image-wrapper img').first());
  await expect(slider.locator('.teaser-item-title').first()).toContainText(
    'My Page',
  );

  // The whole page, as the Cypress test did
  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(
    violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map((node) => node.target.join(' ')),
    })),
  ).toEqual([]);
});
