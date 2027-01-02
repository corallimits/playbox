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


// Day 7 quality-review regressions: deterministic gameplay paths and controls.
test('2048 keyboard movement merges a seeded pair and awards the correct score', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('playbox:2048:save:v1', JSON.stringify({
      version: 1, board: [2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      score: 0, over: false, won: false
    }));
  });
  await openGame(page, /2048 Puzzle/i);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.scores span:first-child b')).toHaveText('4');
  await expect(page.locator('.grid2048')).toContainText('4');
});

test('Parking Jam clears the exit using legal vehicle moves and reports moves, not score', async ({ page }) => {
  await openGame(page, /Parking Jam/i);
  await page.getByRole('button', { name: 'B', exact: true }).first().click();
  await page.getByRole('button', { name: 'Slide back' }).click();
  await page.getByRole('button', { name: 'EXIT', exact: true }).first().click();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Slide forward' }).click();
  await expect(page.getByText('Exit cleared in 5 moves.')).toBeVisible();
  await expect(page.locator('.scores span:first-child b')).toHaveText('5');
  await expect(page.locator('.scores')).toContainText('BEST MOVES 5');
});

test('One Line completes its connected route in the required order', async ({ page }) => {
  await openGame(page, /One Line/i);
  const cells = page.locator('.gamebox div[style*="grid-template-columns"] button');
  for (const index of [0, 1, 2, 7, 12, 11, 10, 5, 0]) await cells.nth(index).click();
  await expect(page.getByText('Route completed!')).toBeVisible();
  await expect(page.locator('.scores span:first-child b')).toHaveText('8');
});

test('Flying Bird responds to tap and keyboard flap controls', async ({ page }) => {
  await openGame(page, /Flying Bird/i);
  await page.getByRole('button', { name: 'Tap to flap' }).click();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Tap to flap' })).toBeVisible();
});

test('Bubble Shooter records a launched bubble and increments shots', async ({ page }) => {
  await openGame(page, /Bubble Shooter/i);
  await page.getByRole('button', { name: 'Shoot into column 1' }).first().click();
  await expect(page.getByText('SHOTS 1')).toBeVisible();
});

test('Fruit Slice can slice a visible fruit with pointer input', async ({ page }) => {
  await openGame(page, /Fruit Slice/i);
  const arena = page.locator('.gamebox div[style*="height: 300px"]').first();
  await expect.poll(async () => arena.evaluate(node =>
    [...node.querySelectorAll('div')].some(child => child.textContent?.trim() === '✦' && (() => { const fruit = child.getBoundingClientRect(); const bounds = node.getBoundingClientRect(); const center = fruit.top + fruit.height / 2; return center >= bounds.top && center <= bounds.bottom; })())
  )).toBe(true);
  const point = await arena.evaluate(node => {
    const fruit = [...node.querySelectorAll('div')].find(child => child.textContent?.trim() === '✦');
    if (!fruit) return null;
    const rect = fruit.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  expect(point).not.toBeNull();
  await page.mouse.click(point!.x, point!.y);
  await expect(page.locator('.scores span:first-child b')).toHaveText('10');
});

test('Sudoku accepts a valid digit and updates filled-cell progress', async ({ page }) => {
  await openGame(page, /Sudoku/i);
  await page.getByRole('button', { name: 'Cell 1,3 empty' }).click();
  await page.getByRole('button', { name: '4', exact: true }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
  await expect(page.getByRole('button', { name: 'Cell 1,3, 4' })).toBeVisible();
});

test('Tic-Tac-Toe detects a three-in-a-row win and blocks further moves', async ({ page }) => {
  await openGame(page, /Tic-Tac-Toe/i);
  const cells = page.locator('.ttt button');
  for (const index of [0, 3, 1, 4, 2]) await cells.nth(index).click();
  await expect(page.locator('.scores')).toContainText('X wins');
  await expect(cells.nth(5)).toHaveText('');
  await cells.nth(5).click();
  await expect(cells.nth(5)).toHaveText('');
});

test('Connect Four detects a horizontal four-in-a-row win', async ({ page }) => {
  await openGame(page, /Connect Four/i);
  for (const col of [1, 1, 2, 7, 3, 7, 4]) {
    await page.getByRole('button', { name: 'Drop in column ' + col }).click();
  }
  await expect(page.locator('.scores')).toContainText('Red wins');
});

test('Word Search finds all three words through adjacent letter selections', async ({ page }) => {
  await openGame(page, /Word Search/i);
  const cells = page.locator('.gamebox div[style*="grid-template-columns"] button');
  for (const index of [0, 1, 2, 5, 6, 7, 9, 10, 11]) await cells.nth(index).click();
  await expect(page.getByText('All words found!')).toBeVisible();
  await expect(page.locator('.scores span:first-child b')).toHaveText('3');
});

test('Mahjong removes a matching pair of open tiles', async ({ page }) => {
  await openGame(page, /Mahjong Solitaire/i);
  const cells = page.locator('.gamebox div[style*="grid-template-columns"] button');
  const pair = await cells.evaluateAll(nodes => {
    const open = nodes.map((node, index) => ({ index, value: node.textContent?.trim(), disabled: (node as HTMLButtonElement).disabled }))
      .filter(item => !item.disabled && !!item.value);
    for (let i = 0; i < open.length; i++) {
      const match = open.find((item, j) => j > i && item.value === open[i].value);
      if (match) return [open[i].index, match.index];
    }
    return null;
  });
  expect(pair).not.toBeNull();
  await cells.nth(pair![0]).click();
  await cells.nth(pair![1]).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
});

test('Match 3 performs a legal adjacent swap and consumes one move', async ({ page }) => {
  await openGame(page, /Match 3 Puzzle/i);
  const gems = page.locator('.gamebox button[aria-label^="Gem "]');
  const pair = await gems.evaluateAll(nodes => {
    const colors = nodes.map(node => getComputedStyle(node).backgroundColor);
    const createsMatch = (board: string[]) => {
      for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
        const i = row * 6 + col;
        if (col < 4 && board[i] === board[i + 1] && board[i] === board[i + 2]) return true;
        if (row < 4 && board[i] === board[i + 6] && board[i] === board[i + 12]) return true;
      }
      return false;
    };
    for (let i = 0; i < 36; i++) for (const j of [i % 6 < 5 ? i + 1 : -1, i < 30 ? i + 6 : -1]) {
      if (j < 0) continue;
      const next = [...colors]; [next[i], next[j]] = [next[j], next[i]];
      if (createsMatch(next)) return [i, j];
    }
    return null;
  });
  expect(pair).not.toBeNull();
  await gems.nth(pair![0]).click();
  await gems.nth(pair![1]).click();
  await expect(page.getByText('SWAPS 1/25')).toBeVisible();
});

test('Water Sort labels progress as moves and does not record an unfinished puzzle', async ({ page }) => {
  await openGame(page, /Water Sort Puzzle/i);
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
  await expect(page.locator('.scores')).toContainText('BEST MOVES —');
});

test('Whack-a-Mole scores a hit from the active target', async ({ page }) => {
  await openGame(page, /Whack-a-Mole/i);
  await page.getByRole('button', { name: 'Start game' }).click();
  await page.getByRole('button', { name: 'Whack the mole' }).click();
  await expect(page.locator('.scores span:first-child b')).toHaveText('1');
});

test('Endless Runner responds to lane selection controls', async ({ page }) => {
  await openGame(page, /Endless Runner/i);
  const lanes = page.locator('.gamebox [role="button"]');
  await lanes.nth(2).click();
  await expect(lanes.nth(2)).toHaveCSS('border-color', 'rgb(169, 151, 255)');
  await page.keyboard.press('ArrowLeft');
  await expect(lanes.nth(1)).toHaveCSS('border-color', 'rgb(169, 151, 255)');
});

test('Snake starts and accepts directional keyboard input', async ({ page }) => {
  await openGame(page, /Snake Game/i);
  await page.getByRole('button', { name: 'Start' }).click();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: 'Restart' })).toBeVisible();
});

test('Doodle Jump accepts held pointer controls and keeps the game field active', async ({ page }) => {
  await openGame(page, /Doodle Jump/i);
  await page.getByRole('button', { name: /Left/ }).click();
  await page.getByRole('button', { name: /Right/ }).click();
  await expect(page.locator('.gamebox').first()).toBeVisible();
});

test('Draw to Save records a drawn barrier through pointer movement', async ({ page }) => {
  await openGame(page, /Draw to Save/i);
  const arena = page.locator('.gamebox div[style*="height: 270px"]');
  const box = await arena.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width * 0.1, box!.y + box!.height * 0.6);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * 0.9, box!.y + box!.height * 0.6, { steps: 5 });
  await page.mouse.up();
  await expect(arena.locator('svg polyline')).toHaveAttribute('points', /,/);
});
