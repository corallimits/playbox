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


for (const game of games) {
  test(`responsive layout and touch targets — ${game}`, async ({ page }) => {
    const viewports = [
      { width: 320, height: 640, label: 'small portrait' },
      { width: 390, height: 844, label: 'mobile portrait' },
      { width: 844, height: 390, label: 'mobile landscape' },
      { width: 1280, height: 800, label: 'desktop' },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      await page.locator('.card').filter({ hasText: game }).click();
      await expect(page.locator('.playtitle h1')).toHaveText(game);
      await expect(page.locator('.gamebox').first()).toBeVisible();

      const layout = await page.evaluate(() => {
        const box = document.querySelector('.gamebox');
        const rect = box?.getBoundingClientRect();
        const controls = [...document.querySelectorAll('.gamebox .scores button, .gamebox .arrows button, .gamebox .action')];
        return {
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
          boxLeft: rect?.left ?? -1,
          boxRight: rect?.right ?? Infinity,
          undersizedControls: controls.filter(button => {
            const r = button.getBoundingClientRect();
            return r.width < 40 || r.height < 40;
          }).length,
        };
      });

      expect(layout.document, `horizontal overflow at ${viewport.label} for ${game}`).toBeLessThanOrEqual(layout.viewport);
      expect(layout.boxLeft, `game panel starts outside viewport at ${viewport.label} for ${game}`).toBeGreaterThanOrEqual(0);
      expect(layout.boxRight, `game panel ends outside viewport at ${viewport.label} for ${game}`).toBeLessThanOrEqual(layout.viewport + 1);
      expect(layout.undersizedControls, `undersized primary controls at ${viewport.label} for ${game}`).toBe(0);
    }
  });
}

test('all 30 games can be reopened after a full browser refresh', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  for (const game of games) {
    await page.goto('/');
    await page.locator('.card').filter({ hasText: game }).click();
    await expect(page.locator('.playpage .gamebox').first(), game + ' initial open').toBeVisible();
    await page.reload();
    await page.locator('.card').filter({ hasText: game }).click();
    await expect(page.locator('.playtitle h1')).toHaveText(game);
    await expect(page.locator('.playpage .gamebox').first(), game + ' after refresh').toBeVisible();
  }
  expect(pageErrors, 'uncaught errors while reopening games after refresh').toEqual([]);
});
