import { expect, test, type Page } from '@playwright/test';

async function openGame(page: Page, title: RegExp) {
  await page.goto('/');
  await page.getByRole('button', { name: title }).click();
  await expect(page.locator('.gamebox')).toBeVisible();
}

test('Bubble Shooter accepts a shot and restart resets the board', async ({ page }) => {
  await openGame(page, /Bubble Shooter/i);
  const left = page.getByText(/LEFT \d+/);
  const before = await left.textContent();
  await page.getByRole('button', { name: 'Shoot into column 1' }).first().click();
  await expect(left).not.toHaveText(before || '');
  const board = page.locator('.gamebox > div:nth-child(2) button');
  await expect(board).toHaveCount(42);
  await expect(board.nth(21)).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Paper.io keeps a multi-step trail active and restart resets score', async ({ page }) => {
  await openGame(page, /Paper\.io Style Game/i);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.scores b')).toHaveText('23');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Block Blast places a block and awards its placement score', async ({ page }) => {
  await openGame(page, /Block Blast/i);
  await page.getByRole('button', { name: 'Board cell 1', exact: true }).click();
  await expect(page.locator('.scores b')).toHaveText('40');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Water Sort moves a top layer into the empty tube', async ({ page }) => {
  await openGame(page, /Water Sort Puzzle/i);
  const tubes = page.locator('.gamebox > div:nth-child(2) button');
  await expect(tubes).toHaveCount(5);
  await tubes.nth(0).click();
  await tubes.nth(4).click();
  await expect(page.locator('.scores b')).toHaveText('1');
});

test('Brick Breaker scores a real brick collision and restart resets the round', async ({ page }) => {
  await openGame(page, /Brick Breaker/i);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.scores b')).toHaveText('10', { timeout: 5000 });
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Merge Numbers starts with a legal adjacent merge and scores it', async ({ page }) => {
  await openGame(page, /Merge Numbers/i);
  await page.getByRole('button', { name: /Cell 6, 2/ }).click();
  await page.getByRole('button', { name: /Cell 7, 2/ }).click();
  await expect(page.locator('.scores b')).toHaveText('4');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});
