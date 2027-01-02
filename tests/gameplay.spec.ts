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
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Paper.io captures enclosed territory and restart resets score', async ({ page }) => {
  await openGame(page, /Paper\.io Style Game/i);
  // Start inside the 3x3 home area, draw around one outside cell, then reconnect.
  for (const direction of [
    'ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowRight',
    'ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowLeft'
  ]) {
    await page.keyboard.press(direction);
  }
  await expect(page.locator('.scores b')).toHaveText('10');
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

test('Water Sort allows a legal pour and undo', async ({ page }) => {
  await openGame(page, /Water Sort Puzzle/i);
  const tubes = page.locator('.gamebox button[aria-label^="Tube"]');
  await expect(tubes).toHaveCount(5);
  const tubeInfo = await tubes.evaluateAll(nodes => nodes.map(node => ({
    count: Number(node.getAttribute('data-count')),
    top: node.getAttribute('data-top-color') || ''
  })));
  let source = -1, destination = -1;
  for (let from = 0; from < tubeInfo.length && source < 0; from++) {
    if (!tubeInfo[from].count) continue;
    for (let to = 0; to < tubeInfo.length; to++) {
      if (to !== from && tubeInfo[to].count < 4 && (!tubeInfo[to].count || tubeInfo[to].top === tubeInfo[from].top)) {
        source = from; destination = to; break;
      }
    }
  }
  expect(source).toBeGreaterThanOrEqual(0);
  expect(destination).toBeGreaterThanOrEqual(0);
  await tubes.nth(source).click();
  await tubes.nth(destination).click();
  await expect(page.locator('.scores b')).toHaveText('1');
  await page.getByRole('button', { name: 'Undo move' }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Brick Breaker scores a real brick collision and restart resets the round', async ({ page }) => {
  await openGame(page, /Brick Breaker/i);
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => Number(await page.locator('.scores b').textContent())).toBeGreaterThan(0);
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


test('Ball Sort starts with a legal move and supports undo', async ({ page }) => {
  await openGame(page, /Ball Sort/i);
  const tubes = page.locator('.gamebox button[aria-label^="Tube"]');
  await expect(tubes).toHaveCount(5);
  const tubeInfo = await tubes.evaluateAll(nodes => nodes.map(node => ({
    count: Number(node.getAttribute('data-count')),
    top: node.getAttribute('data-top-color') || ''
  })));
  let source = -1, destination = -1;
  for (let from = 0; from < tubeInfo.length && source < 0; from++) {
    if (!tubeInfo[from].count) continue;
    for (let to = 0; to < tubeInfo.length; to++) {
      if (to !== from && tubeInfo[to].count < 4 && (!tubeInfo[to].count || tubeInfo[to].top === tubeInfo[from].top)) {
        source = from; destination = to; break;
      }
    }
  }
  expect(source).toBeGreaterThanOrEqual(0);
  expect(destination).toBeGreaterThanOrEqual(0);
  await tubes.nth(source).click();
  await tubes.nth(destination).click();
  await expect(page.locator('.scores')).toContainText('MOVES 1');
  await page.getByRole('button', { name: 'Undo move' }).click();
  await expect(page.locator('.scores')).toContainText('MOVES 0');
});

test('Minesweeper caps flags at the mine count', async ({ page }) => {
  await openGame(page, /Minesweeper/i);
  await page.getByRole('button', { name: 'Flag mode' }).click();
  const cells = page.locator('.mines button');
  for (let i = 0; i < 11; i++) await cells.nth(i).click();
  await expect(page.locator('.scores')).toContainText('FLAGS 10/10');
  await expect(page.locator('.scores')).toContainText('MINES LEFT 0');
});

test('Sudoku rejects a digit that conflicts with a given row value', async ({ page }) => {
  await openGame(page, /Sudoku/i);
  await page.getByRole('button', { name: 'Cell 1,3 empty' }).click();
  await page.getByRole('button', { name: '5', exact: true }).click();
  await expect(page.getByText(/conflicts with this row/i)).toBeVisible();
});

test('Memory Match restart cancels the previous mismatch timer', async ({ page }) => {
  await openGame(page, /Memory Match/i);
  const cards = page.locator('.memory button');
  await cards.nth(0).click();
  await cards.nth(1).click();
  await page.getByRole('button', { name: 'Restart' }).click();
  await cards.nth(0).click();
  await page.waitForTimeout(900);
  await expect(page.locator('.memory button.face.up')).toHaveCount(1);
});

test('Match 3 displays its score target and move budget', async ({ page }) => {
  await openGame(page, /Match 3 Puzzle/i);
  await expect(page.getByText('SWAPS 0/25')).toBeVisible();
  await expect(page.getByText('TARGET 300')).toBeVisible();
});

test('Color Switch matches the target after rotating and scores the streak', async ({ page }) => {
  await openGame(page, /Color Switch/i);
  await page.getByRole('button', { name: 'Rotate right' }).click();
  await page.getByRole('button', { name: 'TAP' }).click();
  await expect(page.locator('.scores b')).toHaveText('1');
  await expect(page.getByText(/STREAK 1/)).toBeVisible();
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Helix Jump accepts an aligned drop and rejects a misaligned one', async ({ page }) => {
  await openGame(page, /Helix Jump/i);
  await page.getByRole('button', { name: 'Rotate right' }).click();
  await page.getByRole('button', { name: 'Drop', exact: true }).click();
  await expect(page.locator('.scores b')).toHaveText('1');
  await page.getByRole('button', { name: 'Drop', exact: true }).click();
  await expect(page.getByText(/Crash!/i)).toBeVisible();
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Tower Stack trims a successful overlap and awards a level', async ({ page }) => {
  await openGame(page, /Tower Stack/i);
  await page.getByRole('button', { name: 'Drop block' }).click();
  await expect(page.locator('.scores b')).toHaveText('1');
  await expect(page.getByText(/LEVEL 2/)).toBeVisible();
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});

test('Knife Hit sticks the first knife and increments the hit score', async ({ page }) => {
  await openGame(page, /Knife Hit/i);
  await page.getByRole('button', { name: 'Throw knife' }).click();
  await expect(page.locator('.scores b')).toHaveText('1');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores b')).toHaveText('0');
});
