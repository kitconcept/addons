import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test('An editor sees the DSGVO banner at the first visit', async ({ page }) => {
  // The other tests start with the banner already answered.
  await page.context().clearCookies({ name: 'confirm_cookies' });
  await createContent(page, {
    contentType: 'Document',
    contentId: 'document',
    contentTitle: 'Document',
  });
  await login(page);
  await page.goto('/');

  const banner = page.locator('.dsgvo-banner');
  await expect(banner).toBeVisible();
  await expect(
    banner.getByRole('button', { name: 'Agree to all cookies' }),
  ).toBeVisible();
});
