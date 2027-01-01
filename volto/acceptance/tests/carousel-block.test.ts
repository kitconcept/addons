import type { Page } from '@playwright/test';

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

const TITLE = 'Blue Orchids';
const DESCRIPTION = 'are growing on the mountain tops';

async function addCarousel(page: Page) {
  await createImage(page, 'my-image', 'My Image');
  await createContent(page, {
    contentType: 'Document',
    contentId: 'blue-orchids',
    contentTitle: TITLE,
    contentDescription: DESCRIPTION,
    transition: 'publish',
    bodyModifier: (body) => ({ ...body, preview_image_link: '/my-image' }),
  });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await editDocument(page, '/document');
  await addBlock(page, 'mostUsed', 'carousel');
}

/** Five items, two of them visible at a time. */
async function fillCarousel(page: Page) {
  const columns = page.locator('.objectlist-widget');
  // A new item opens, and choosing its target fills the open item
  await columns.getByRole('button', { name: 'Add item' }).click();
  const items = columns.locator('.accordion .title');
  await expect(items).toHaveCount(5);
  await chooseTarget(page, TITLE);
  for (let i = 0; i < 4; i++) {
    await items.nth(i).click();
    await chooseTarget(page, TITLE);
  }
  await page.locator('#field-headline').fill('Carousel Block');
  await page.locator('#field-items_to_show').click();
  await page
    .locator('.react-select__option')
    .getByText('2', { exact: true })
    .click();
}

test('An editor adds a carousel, which needs a target for each item', async ({
  page,
}) => {
  await addCarousel(page);
  await expect(
    page.locator('.block.carousel .teaser-item.placeholder'),
  ).toHaveCount(4);
  await page.locator('#toolbar-save').click();

  await expect(
    page.locator('#sidebar-properties').getByText('There were some errors'),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/document\/edit$/);
});

test('An editor adds a carousel, and hides the descriptions later', async ({
  page,
}) => {
  await addCarousel(page);
  await fillCarousel(page);
  const hide = page.locator('#field-hide_description');
  await hide.check({ force: true });
  await expect(hide).toBeChecked();
  await hide.uncheck({ force: true });
  await expect(hide).not.toBeChecked();
  await save(page);

  const carousel = page.locator('.block.carousel');
  const teasers = carousel.locator('.block.teaser');
  await expect(carousel.locator('h2.headline')).toHaveText('Carousel Block');
  await expect(teasers).toHaveCount(5);
  await expectLoaded(teasers.first().locator('.image-wrapper img'));
  await expect(
    teasers.first().getByRole('heading', { name: TITLE }),
  ).toBeVisible();
  await expect(teasers.first().getByText(DESCRIPTION)).toBeVisible();
  await expect(teasers.first().getByRole('link')).toHaveAttribute(
    'href',
    '/blue-orchids',
  );

  await editDocument(page, '/document');
  await page
    .locator('.block-editor-carousel')
    .click({ position: { x: 1, y: 1 } });
  await hide.check({ force: true });
  await expect(
    teasers.first().getByRole('heading', { name: TITLE }),
  ).toBeVisible();
  await expect(carousel.getByText(DESCRIPTION)).toHaveCount(0);
  await save(page);
  await expect(teasers).toHaveCount(5);
  await expect(carousel.getByText(DESCRIPTION)).toHaveCount(0);
});

test('The arrows and dots of a carousel move it', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'saved',
    contentTitle: 'Saved',
    transition: 'publish',
    bodyModifier: (body) => ({
      ...body,
      blocks: {
        carousel: {
          '@type': 'carousel',
          items_to_show: 2,
          columns: [1, 2, 3, 4, 5].map((number) => ({
            '@id': `item-${number}`,
            '@type': 'teaser',
            title: `Item ${number}`,
            href: [{ '@id': `https://www.example.org/${number}` }],
          })),
        },
      },
      blocks_layout: { items: ['carousel'] },
    }),
  });
  await page.goto('/saved');
  // The theme lays out the items in a row, which plain Volto doesn't.
  await page.addStyleTag({
    content: `
      .carousel-viewport { overflow: hidden; }
      .carousel-container { display: flex; }
      .carousel-container .block.teaser { flex: 0 0 50%; }
    `,
  });

  const teasers = page.locator('.block.carousel .block.teaser');
  const dots = page.getByRole('button', { name: 'Go to slide' });
  const previous = page.getByRole('button', { name: 'Previous slide' });
  const next = page.getByRole('button', { name: 'Next slide' });
  await expect(dots).toHaveCount(4);
  await expect(previous).toBeDisabled();

  await next.click();
  await expect(dots.nth(1)).toHaveClass(/carousel-dot--selected/);
  await expect(teasers.nth(2)).toBeInViewport();
  await expect(teasers.nth(0)).not.toBeInViewport();

  await dots.nth(3).click();
  await expect(teasers.nth(4)).toBeInViewport();
  await expect(next).toBeDisabled();

  await previous.click();
  await expect(dots.nth(2)).toHaveClass(/carousel-dot--selected/);
  await expect(teasers.nth(4)).not.toBeInViewport();
});
