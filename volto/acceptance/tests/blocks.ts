import type { Locator, Page } from '@playwright/test';
import { expect } from './test';

/** Opens the document in edit mode, as a logged in editor. */
export async function editDocument(page: Page, path: string) {
  await page.goto(`${path}/edit`);
  await expect(page.locator('#toolbar-save')).toBeVisible();
}

/** Adds a block of a group, such as `text`, through the blocks chooser. */
export async function addBlock(page: Page, group: string, blockId: string) {
  const editor = page.locator('.block .slate-editor [contenteditable=true]');
  await editor.click();
  await editor.hover();
  await page.getByRole('button', { name: 'Add block', exact: true }).click();
  // Only the `mostUsed` group starts unfolded.
  if (group !== 'mostUsed') {
    await page
      .locator('.blocks-chooser .accordion .title')
      .filter({ hasText: new RegExp(`^${group}$`, 'i') })
      .click();
  }
  await page.locator(`.blocks-chooser .${group} .button.${blockId}`).click();
}

/** Adds a block by typing `/` and its name in the text block. */
export async function addBlockFromSlashMenu(
  page: Page,
  blockType: string,
  searchTerm = blockType,
) {
  const editor = page.locator('.block .slate-editor [contenteditable=true]');
  await editor.click();
  await editor.pressSequentially(`/${searchTerm}`);
  await expect(
    page.locator(`.power-user-menu .item.active.${blockType}`),
  ).toBeVisible();
  await editor.press('Enter');
}

/** Saves the form and waits for the view of the content. */
export async function save(page: Page) {
  const contentURL = new URL(page.url());
  contentURL.pathname = contentURL.pathname.replace(/\/edit$/, '');
  contentURL.search = '';
  const saved = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      new URL(response.url()).pathname.endsWith(contentURL.pathname),
  );
  await page.locator('#toolbar-save').click();
  expect((await saved).ok()).toBeTruthy();
  await expect(page).toHaveURL(contentURL.toString());
}

/**
 * Picks the target of the item that is open in the sidebar, or the content of
 * another of its fields. `field` is the name and the position of the field.
 */
export async function chooseTarget(
  page: Page,
  title: string,
  field = 'href-0',
) {
  // Only the fields of the open item are visible
  await page
    .locator(
      `.objectbrowser-field[aria-labelledby^="fieldset-default-field-label-${field}-"]:visible`,
    )
    .getByRole('button', { name: 'Open object browser' })
    .click();
  await page.locator('aside .breadcrumbs svg.home-icon').click();
  await page.getByLabel(`Select ${title}`, { exact: true }).dblclick();
  // The object browser slides away: the next one must not open before
  await expect(page.locator('aside .breadcrumbs')).toHaveCount(0);
}

/** Waits until the image shows. */
export async function expectLoaded(image: Locator) {
  await expect(image).toHaveJSProperty('complete', true);
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
}
