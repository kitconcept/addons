import content from '../../../acceptance/volto-blocks.json';
import { createContent } from './content';
import { expect, test } from './test';

test('Volto shows the blocks', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'blocks-page',
    contentTitle: 'Blocks',
    transition: 'publish',
    bodyModifier: (body) => ({ ...body, ...content }),
  });
  await page.goto('/blocks-page');

  const introduction = page.locator('.block.introduction');
  await expect(introduction).toHaveText(
    'Welcome to our services, see the overview.',
  );
  await expect(
    introduction.getByRole('link', { name: 'overview' }),
  ).toHaveAttribute('href', '/overview');
  await expect(
    page.getByRole('heading', { level: 3, name: 'Our services' }),
  ).toBeVisible();
  await expect(page.locator('.block.separator')).toHaveCount(2);
  const link = page.getByRole('link', { name: 'Read the report' });
  await expect(link).toHaveAttribute('href', '/report');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('button', { name: 'No link yet' })).toBeVisible();

  const slide = page.getByRole('link', { name: 'Annual report' });
  await expect(slide).toHaveAttribute('href', '/report');
  await expect(page.locator('.block.slider')).toHaveClass(
    /has--flagColor--slider-custom-color-2/,
  );
  const slides = page.locator('.slider-slide');
  await expect(slides.nth(0)).toBeInViewport();
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(slides.nth(1)).toBeInViewport();
  await expect(slides.nth(0)).not.toBeInViewport();
  await expect(slide).toHaveAttribute('tabindex', '-1');
  await page.getByRole('button', { name: 'Go to slide 1' }).click();
  await expect(slides.nth(0)).toBeInViewport();
});
