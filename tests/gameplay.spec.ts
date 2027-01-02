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
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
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
  await expect(page.locator('.scores span:first-child b')).toHaveText('10');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('Block Blast places a block and awards its placement score', async ({ page }) => {
  await openGame(page, /Block Blast/i);
  await page.getByRole('button', { name: 'Board cell 1', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('40');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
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
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
  await page.getByRole('button', { name: 'Undo move' }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('Brick Breaker scores a real brick collision and restart resets the round', async ({ page }) => {
  await openGame(page, /Brick Breaker/i);
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => Number(await page.locator('.scores span:first-child b').textContent())).toBeGreaterThan(0);
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('Merge Numbers starts with a legal adjacent merge and scores it', async ({ page }) => {
  await openGame(page, /Merge Numbers/i);
  await page.getByRole('button', { name: /Cell 6, 2/ }).click();
  await page.getByRole('button', { name: /Cell 7, 2/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('4');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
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
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
  await expect(page.getByText(/STREAK 1/)).toBeVisible();
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('Helix Jump accepts an aligned drop and rejects a misaligned one', async ({ page }) => {
  await openGame(page, /Helix Jump/i);
  await page.getByRole('button', { name: 'Rotate right' }).click();
  await page.getByRole('button', { name: 'Drop', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
  await page.getByRole('button', { name: 'Drop', exact: true }).click();
  await expect(page.getByText(/Crash!/i)).toBeVisible();
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('Tower Stack trims a successful overlap and awards a level', async ({ page }) => {
  await openGame(page, /Tower Stack/i);
  await page.getByRole('button', { name: 'Drop block' }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
  await expect(page.getByText(/LEVEL 2/)).toBeVisible();
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('Knife Hit sticks the first knife and increments the hit score', async ({ page }) => {
  await openGame(page, /Knife Hit/i);
  await page.getByRole('button', { name: 'Throw knife' }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
  await page.getByRole('button', { name: /Restart/ }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
});

test('2048 restores a validated saved board and score after refresh', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('playbox:2048:save:v1', JSON.stringify({
      version: 1,
      board: [128, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      score: 128,
      over: false,
      won: false
    }));
  });
  await openGame(page, /2048 Puzzle/i);
  await expect(page.locator('.scores')).toContainText('SCORE 128');
  await expect(page.locator('.grid2048')).toContainText('128');
  await page.reload();
  await page.getByRole('button', { name: /2048 Puzzle/i }).click();
  await expect(page.locator('.scores')).toContainText('SCORE 128');
  await expect(page.locator('.grid2048')).toContainText('128');
});

test('Ball Sort restores moves and board after refresh', async ({ page }) => {
  await openGame(page, /Ball Sort/i);
  const tubes = page.locator('.gamebox button[aria-label^="Tube"]');
  const info = await tubes.evaluateAll(nodes => nodes.map(node => ({
    count: Number(node.getAttribute('data-count')),
    top: node.getAttribute('data-top-color') || ''
  })));
  let from = -1, to = -1;
  for (let i = 0; i < info.length && from < 0; i++) {
    if (!info[i].count) continue;
    for (let j = 0; j < info.length; j++) {
      if (i !== j && info[j].count < 4 && (!info[j].count || info[j].top === info[i].top)) {
        from = i; to = j; break;
      }
    }
  }
  expect(from).toBeGreaterThanOrEqual(0);
  await tubes.nth(from).click();
  await tubes.nth(to).click();
  await expect(page.locator('.scores')).toContainText('MOVES 1');
  await page.reload();
  await page.getByRole('button', { name: /Ball Sort/i }).click();
  await expect(page.locator('.scores')).toContainText('MOVES 1');
  await page.getByRole('button', { name: 'Undo move' }).click();
  await expect(page.locator('.scores')).toContainText('MOVES 0');
});

test('Connect Four restores the board and next player after refresh', async ({ page }) => {
  await openGame(page, /Connect Four/i);
  await page.getByRole('button', { name: 'Drop in column 4' }).click();
  await expect(page.locator('.scores')).toContainText("Yellow's turn");
  await page.reload();
  await page.getByRole('button', { name: /Connect Four/i }).click();
  await expect(page.locator('.scores')).toContainText("Yellow's turn");
  await expect(page.locator('.connect-column').nth(3).locator('span').nth(5)).toHaveCSS('background-color', 'rgb(255, 92, 85)');
});

test('arcade best score remains visible after refresh', async ({ page }) => {
  await openGame(page, /Color Switch/i);
  await page.getByRole('button', { name: 'Rotate right' }).click();
  await page.getByRole('button', { name: 'TAP' }).click();
  await expect(page.locator('.scores')).toContainText('BEST 1');
  await page.reload();
  await page.getByRole('button', { name: /Color Switch/i }).click();
  await expect(page.locator('.scores')).toContainText('BEST 1');
});

test('invalid saved 2048 data is ignored and starts a valid game', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('playbox:2048:save:v1', JSON.stringify({
      version: 1, board: [2, 3], score: -4, over: 'no', won: false
    }));
  });
  await openGame(page, /2048 Puzzle/i);
  await expect(page.locator('.grid2048 .tile')).toHaveCount(16);
  await expect(page.locator('.scores')).toContainText('SCORE 0');
});

test('Memory Match preserves completed pairs and move count after refresh', async ({ page }) => {
  await openGame(page, /Memory Match/i);
  const cards = page.locator('.memory button');
  await page.waitForFunction(() => !!localStorage.getItem('playbox:memory-match:v1'));
  const [first, second] = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('playbox:memory-match:v1') || 'null');
    const index = saved.cards.findIndex((value: string, i: number, all: string[]) => all.indexOf(value) === i && all.lastIndexOf(value) > i);
    return [index, saved.cards.findIndex((value: string, i: number) => i > index && value === saved.cards[index])];
  });
  expect(first).toBeGreaterThanOrEqual(0);
  expect(second).toBeGreaterThan(first);
  await cards.nth(first).click();
  await cards.nth(second).click();
  await expect(page.locator('.scores')).toContainText('PAIRS 1/8');
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByRole('button', { name: /Memory Match/i }).click();
  await expect(page.locator('.scores')).toContainText('PAIRS 1/8');
  await expect(page.locator('.scores')).toContainText('MOVES 1');
});

test('Tic-Tac-Toe restores its board and current player after refresh', async ({ page }) => {
  await openGame(page, /Tic-Tac-Toe/i);
  await page.locator('.ttt button').nth(0).click();
  await expect(page.locator('.scores')).toContainText('O turn');
  await page.reload();
  await page.getByRole('button', { name: /Tic-Tac-Toe/i }).click();
  await expect(page.locator('.scores')).toContainText('O turn');
  await expect(page.locator('.ttt button').nth(0)).toHaveText('X');
});

test('Minesweeper restores revealed cells after refresh', async ({ page }) => {
  await openGame(page, /Minesweeper/i);
  await page.locator('.mines button').first().click();
  await expect.poll(async () => page.locator('.mines button.revealed').count()).toBeGreaterThan(0);
  const opened = await page.locator('.mines button.revealed').count();
  await page.reload();
  await page.getByRole('button', { name: /Minesweeper/i }).click();
  await expect(page.locator('.mines button.revealed')).toHaveCount(opened);
});

test('Idle Clicker restores coins and upgrade power after refresh', async ({ page }) => {
  await openGame(page, /Idle Clicker/i);
  const core = page.getByRole('button', { name: '+1', exact: true });
  for (let i = 0; i < 10; i++) await core.click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('10');
  await page.getByRole('button', { name: /Upgrade tap/ }).click();
  await expect(page.getByRole('button', { name: '+2', exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /Idle Clicker/i }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('0');
  await expect(page.getByRole('button', { name: '+2', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '+2', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('2');
});

test('Idle Clicker remains playable when browser storage throws', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('storage unavailable'); };
    Storage.prototype.setItem = () => { throw new Error('storage unavailable'); };
  });
  await openGame(page, /Idle Clicker/i);
  await page.getByRole('button', { name: '+1', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
});

test('2048 migrates a valid save from the previous storage key', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('playbox:2048:save', JSON.stringify({
      board: [64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      score: 64,
      over: false,
      won: false
    }));
  });
  await openGame(page, /2048 Puzzle/i);
  await expect(page.locator('.scores')).toContainText('SCORE 64');
  await expect(page.locator('.grid2048')).toContainText('64');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('playbox:2048:save:v1'))).toContain('"version":1');
});
