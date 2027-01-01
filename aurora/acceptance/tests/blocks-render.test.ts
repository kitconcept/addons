import content from '../../../acceptance/volto-blocks.json' with { type: 'json' };
import { editDocument, save } from './blocks';
import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test('Aurora shows the blocks of a Volto page, before and after a save', async ({
  page,
}) => {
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

  const check = async () => {
    // Aurora has no introduction block: it keeps the text, as a paragraph.
    await expect(
      page.getByText('Welcome to our services, see the overview.'),
    ).toHaveCount(1);
    await expect(page.getByRole('link', { name: 'overview' })).toHaveAttribute(
      'href',
      '/overview',
    );

    const heading = page.getByRole('heading', {
      level: 3,
      name: 'Our services',
    });
    await expect(heading).toHaveCount(1);
    await expect(heading).toHaveCSS('text-align', 'center');

    const lines = page.locator('.block-hr__line');
    await expect(lines).toHaveCount(2);
    expect((await lines.nth(0).boundingBox())!.width).toBeGreaterThan(400);
    expect((await lines.nth(1).boundingBox())!.width).toBeCloseTo(165, 0);

    const link = page.getByRole('link', { name: 'Read the report' });
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', '/report');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(page.locator('.block-button__frame').first()).toHaveCSS(
      'text-align',
      'center',
    );
    await expect(
      page.locator('[data-style-block-width="narrow"]', { has: link }),
    ).toHaveCount(1);
    await expect(page.getByText('No link yet')).toBeVisible();

    const slide = page.getByRole('link', { name: 'Annual report' });
    await expect(slide).toHaveAttribute('href', '/report');
    await expect(slide).toContainText('See the figures');
    await expect(page.locator('.teaser-item-title').first()).toHaveCSS(
      'color',
      'rgb(255, 255, 255)',
    );
    await slide.scrollIntoViewIfNeeded();
    const events = page.locator('.slider-slide a', { hasText: 'Events' });
    await expect(events).toHaveAttribute('target', '_blank');
    await expect(events).not.toBeInViewport();
    await expect(events).toHaveAttribute('tabindex', '-1');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(events).toBeInViewport();
    await expect(events).not.toHaveAttribute('tabindex', '-1');
    await expect(slide).not.toBeInViewport();

    const frame = page.getByTitle('Map of Bonn');
    await expect(frame).toHaveAttribute('src', 'https://www.example.org/embed');
    await expect(frame).toHaveAttribute('height', '300');
    await expect(frame.contentFrame().getByText('Embedded page')).toBeVisible();
    const figure = page.locator('figure.iframe-block');
    await expect(figure).toHaveCSS('max-width', '620px');
    await expect(figure).toContainText('The center of the city.');
    await expect(figure).toContainText('Example.org');
  };

  await page.goto('/blocks-page');
  await check();

  await login(page);
  await editDocument(page, '/blocks-page');
  await expect(page.getByText('Read the report')).toBeVisible();
  await save(page);
  await check();
});

test('The slider and its settings show the same slide', async ({ page }) => {
  await createContent(page, {
    contentType: 'Document',
    contentId: 'slider-page',
    contentTitle: 'Slider',
    bodyModifier: (body) => ({ ...body, ...content }),
  });
  await login(page);
  await editDocument(page, '/slider-page');

  const slider = page.locator('.block-slider__frame');
  const sidebar = page.locator('#sidebar');
  const title = sidebar.getByRole('textbox', { name: 'Title', exact: true });
  await slider.getByRole('heading', { name: 'Annual report' }).click();

  // The arrows of the block open the slide in the settings.
  await slider.getByRole('button', { name: 'Next slide' }).click();
  await expect(title).toHaveValue('Events');

  // The settings change the slide that the block shows.
  await title.fill('Concerts');
  await expect(
    slider.getByRole('heading', { name: 'Concerts' }),
  ).toBeInViewport();

  // A new slide is shown at once, empty.
  await sidebar.getByRole('button', { name: 'Add slide' }).click();
  await expect(slider.locator('.slider-slide')).toHaveCount(3);
  await expect(slider.locator('.block-slider__placeholder')).toBeInViewport();

  await save(page);
  await expect(page.locator('.slider-slide')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Concerts' })).toHaveCount(1);
});
