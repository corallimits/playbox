import { test, expect } from '@playwright/test';

const games = [
  'Color Switch','Helix Jump','Fruit Slice','2048 Puzzle','Ball Sort','Tower Stack',
  'Parking Jam','One Line','Flying Bird','Bubble Shooter','Knife Hit','Memory Match',
  'Sudoku','Tic-Tac-Toe','Connect Four','Block Blast','Word Search','Mahjong Solitaire',
  'Minesweeper','Snake Game','Doodle Jump','Match 3 Puzzle','Water Sort Puzzle',
  'Merge Numbers','Endless Runner','Brick Breaker','Whack-a-Mole',
  'Paper.io Style Game','Draw to Save','Idle Clicker'
];

for (const game of games) {
  test(`opens and remains interactive — ${game}`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto('/');
    await page.locator('.card').filter({ hasText: game }).click();
    await expect(page.locator('.playtitle h1')).toHaveText(game);
    await expect(page.locator('.playpage .gamebox').first()).toBeVisible();
    const controls = page.locator('.playpage .gamebox button');
    await expect(controls.first()).toBeVisible();
    await controls.first().click();
    await expect(page.locator('.playtitle h1')).toHaveText(game);
    if ((page.viewportSize()?.width ?? 1200) <= 500) {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `horizontal overflow in ${game}`).toBe(false);
    }
    expect(pageErrors, `uncaught browser errors in ${game}`).toEqual([]);
  });
}
