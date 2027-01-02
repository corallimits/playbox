import { useEffect, useMemo, useState } from 'react';
import { Flag, RotateCcw } from 'lucide-react';

const SIZE = 9;
const MINE_COUNT = 10;
type Cell = { mine: boolean; open: boolean; flag: boolean };

function makeBoard(safeIndex?: number): Cell[] {
  const safe = new Set<number>();
  if (safeIndex !== undefined) {
    const sx = safeIndex % SIZE, sy = Math.floor(safeIndex / SIZE);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = sx + dx, y = sy + dy;
      if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) safe.add(y * SIZE + x);
    }
  }
  const candidates = Array.from({ length: SIZE * SIZE }, (_, i) => i).filter(i => !safe.has(i));
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const mines = new Set(candidates.slice(0, MINE_COUNT));
  return Array.from({ length: SIZE * SIZE }, (_, i) => ({ mine: mines.has(i), open: false, flag: false }));
}

const SAVE_KEY='playbox:minesweeper:v1';
function loadSaved():{board:Cell[];lost:boolean;won:boolean;flags:number;firstMove:boolean}|null {
  try {
    const raw=window.localStorage.getItem(SAVE_KEY);if(!raw)return null;
    const value=JSON.parse(raw);
    if(value?.version!==1||!Array.isArray(value.board)||value.board.length!==SIZE*SIZE||
      !value.board.every((cell:unknown)=>!!cell&&typeof cell==='object'&&
        typeof (cell as Cell).mine==='boolean'&&typeof (cell as Cell).open==='boolean'&&typeof (cell as Cell).flag==='boolean')||
      typeof value.lost!=='boolean'||typeof value.won!=='boolean'||
      !Number.isSafeInteger(value.flags)||value.flags<0||value.flags>MINE_COUNT||
      typeof value.firstMove!=='boolean')return null;
    return {board:value.board, lost:value.lost, won:value.won, flags:value.flags, firstMove:value.firstMove};
  } catch { return null; }
}
export default function Minesweeper() {
  const [board, setBoard] = useState<Cell[]>(()=>loadSaved()?.board??makeBoard());
  const [lost, setLost] = useState(()=>loadSaved()?.lost??false);
  const [won, setWon] = useState(()=>loadSaved()?.won??false);
  const [flags, setFlags] = useState(()=>loadSaved()?.flags??0);
  const [flagMode, setFlagMode] = useState(false);
  const [firstMove, setFirstMove] = useState(()=>loadSaved()?.firstMove??false);
  useEffect(()=>{try{window.localStorage.setItem(SAVE_KEY,JSON.stringify({version:1,board,lost,won,flags,firstMove}))}catch{/* Storage failure must not interrupt the puzzle. */}},[board,lost,won,flags,firstMove]);

  const adjacent = useMemo(() => board.map((_, i) => {
    let count = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = i % SIZE + dx, y = Math.floor(i / SIZE) + dy;
      if (x >= 0 && x < SIZE && y >= 0 && y < SIZE && board[y * SIZE + x].mine) count++;
    }
    return count;
  }), [board]);

  function reset() {
    setBoard(makeBoard()); setLost(false); setWon(false); setFlags(0); setFlagMode(false); setFirstMove(false);
  }

  function toggleFlag(index: number) {
    if (lost || won || board[index].open) return;
    if (!board[index].flag && flags >= MINE_COUNT) return;
    const next = board.map(cell => ({ ...cell }));
    next[index].flag = !next[index].flag;
    setFlags(count => count + (next[index].flag ? 1 : -1));
    setBoard(next);
  }

  function reveal(index: number) {
    if (lost || won || board[index].open) return;
    if (flagMode) { toggleFlag(index); return; }
    if (board[index].flag) return;

    const source = firstMove ? board : makeBoard(index).map((cell, i) => ({ ...cell, flag: board[i].flag }));
    const counts = source.map((_, i) => {
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = i % SIZE + dx, y = Math.floor(i / SIZE) + dy;
        if (x >= 0 && x < SIZE && y >= 0 && y < SIZE && source[y * SIZE + x].mine) count++;
      }
      return count;
    });
    const next = source.map(cell => ({ ...cell }));
    setFirstMove(true);
    if (next[index].mine) {
      next.forEach(cell => { if (cell.mine) cell.open = true; });
      setBoard(next); setLost(true); return;
    }

    const queue = [index], seen = new Set<number>();
    while (queue.length) {
      const current = queue.pop()!;
      if (seen.has(current) || next[current].open || next[current].mine || next[current].flag) continue;
      seen.add(current); next[current].open = true;
      if (counts[current] === 0) {
        const x = current % SIZE, y = Math.floor(current / SIZE);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) queue.push(ny * SIZE + nx);
        }
      }
    }
    setBoard(next);
    if (next.filter(cell => cell.open).length === SIZE * SIZE - MINE_COUNT) setWon(true);
  }

  return (
    <div className="gamebox">
      <div className="scores">
        <span>MINES LEFT <b>{MINE_COUNT - flags}</b></span><span>FLAGS <b>{flags}/{MINE_COUNT}</b></span>
        <button onClick={reset}><RotateCcw size={15} /> New board</button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
        <button type="button" aria-pressed={flagMode} onClick={() => setFlagMode(value => !value)} disabled={lost || won}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: '1px solid #b8c4d2', borderRadius: 8, padding: '9px 13px', background: flagMode ? '#dce9ff' : '#fff', color: '#26364a', fontWeight: 700 }}>
          <Flag size={15} /> {flagMode ? 'Flag mode on — tap a tile' : 'Flag mode'}
        </button>
      </div>
      <div className="mines">
        {board.map((cell, index) => (
          <button key={index} className={cell.open ? 'revealed' : ''} onClick={() => reveal(index)}
            onContextMenu={event => { event.preventDefault(); toggleFlag(index); }}
            aria-label={cell.open ? (cell.mine ? 'Mine' : adjacent[index] ? adjacent[index] + ' nearby mines' : 'Empty') : cell.flag ? 'Flagged tile' : 'Hidden tile'}>
            {cell.flag ? '⚑' : cell.open ? (cell.mine ? '✹' : adjacent[index] || '') : ''}
          </button>
        ))}
      </div>
      <p className="tip">Reveal all 71 safe squares. Your first reveal is protected; flag up to 10 suspected mines. On mobile, use Flag mode; on desktop, right-click also flags.</p>
      {(lost || won) && <p className="win">{won ? 'Board cleared. You win!' : 'Boom! You hit a mine. Try again.'}</p>}
    </div>
  );
}
