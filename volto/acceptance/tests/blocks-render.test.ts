import content from '../../../acceptance/volto-blocks.json';
import { createContent } from './content';
import { expect, test } from './test';

test('Volto shows the blocks', async ({ page }) => {
  // Serves the embedded page, so the test does not depend on the network.
  await page.context().route('https://www.example.org/embed', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<p>Embedded page</p>',
    }),
  );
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
  await slides.nth(0).scrollIntoViewIfNeeded();
  await expect(slides.nth(0)).toBeInViewport();
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(slides.nth(1)).toBeInViewport();
  await expect(slides.nth(0)).not.toBeInViewport();
  await expect(slide).toHaveAttribute('tabindex', '-1');
  await page.getByRole('button', { name: 'Go to slide 1' }).click();
  await expect(slides.nth(0)).toBeInViewport();

  const frame = page.getByTitle('Map of Bonn');
  await expect(frame).toHaveAttribute('src', 'https://www.example.org/embed');
  await expect(frame).toHaveAttribute('height', '300');
  await expect(frame.contentFrame().getByText('Embedded page')).toBeVisible();
  const figure = page.locator('figure.iframe-block');
  await expect(figure).toHaveCSS('max-width', '620px');
  await expect(figure).toContainText('The center of the city.');
  await expect(figure).toContainText('Example.org');
});
