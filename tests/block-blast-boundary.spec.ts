import { expect, test, type Page } from '@playwright/test';

async function openBlockBlast(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Block Blast/i }).click();
  await expect(page.locator('.gamebox')).toBeVisible();
}

test('Block Blast rejects a placement that would cross the board edge', async ({ page }) => {
  await openBlockBlast(page);
  await page.getByRole('button', { name: 'Board cell 64', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
  await page.getByRole('button', { name: 'Board cell 1', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('40');
});
