import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';

type Disc = 'R' | 'Y' | null;
type Board = Disc[];

const ROWS = 6;
const COLS = 7;
const emptyBoard = (): Board => Array(ROWS * COLS).fill(null);

function getWinner(board: Board): { player: Disc; cells: number[] } | null {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const player = board[row * COLS + col];
      if (!player) continue;
      for (const [dr, dc] of directions) {
        const cells: number[] = [];
        for (let step = 0; step < 4; step++) {
          const r = row + dr * step;
          const c = col + dc * step;
          if (r < 0 || r >= ROWS || c < 0 || c >= COLS || board[r * COLS + c] !== player) break;
          cells.push(r * COLS + c);
        }
        if (cells.length === 4) return { player, cells };
      }
    }
  }
  return null;
}

const SAVE_KEY='playbox:connect-four:v1';
function loadSaved():{board:Board;turn:'R'|'Y'}|null {
  try {
    const raw=window.localStorage.getItem(SAVE_KEY);if(!raw)return null;
    const value=JSON.parse(raw);
    if(value?.version!==1||!Array.isArray(value.board)||value.board.length!==ROWS*COLS||
      !value.board.every((disc:unknown)=>disc===null||disc==='R'||disc==='Y')||
      (value.turn!=='R'&&value.turn!=='Y'))return null;
    return {board:value.board,turn:value.turn};
  } catch { return null; }
}
export default function ConnectFour() {
  const [board, setBoard] = useState<Board>(()=>loadSaved()?.board??emptyBoard());
  const [turn, setTurn] = useState<'R' | 'Y'>(()=>loadSaved()?.turn??'R');
  const [winner, setWinner] = useState<{ player: Disc; cells: number[] } | null>(()=>getWinner(loadSaved()?.board??emptyBoard()));
  const [draw, setDraw] = useState(()=>{const saved=loadSaved()?.board;return !!saved&&saved.every(Boolean)&&!getWinner(saved)});

  useEffect(()=>{try{window.localStorage.setItem(SAVE_KEY,JSON.stringify({version:1,board,turn}))}catch{/* Storage is optional; keep the game playable. */}},[board,turn]);

  function drop(col: number) {
    if (winner || draw) return;
    let row = ROWS - 1;
    while (row >= 0 && board[row * COLS + col] !== null) row--;
    if (row < 0) return;
    const next = [...board];
    next[row * COLS + col] = turn;
    const result = getWinner(next);
    setBoard(next);
    if (result) setWinner(result);
    else if (next.every(Boolean)) setDraw(true);
    else setTurn(turn === 'R' ? 'Y' : 'R');
  }

  function reset() {
    setBoard(emptyBoard());
    setTurn('R');
    setWinner(null);
    setDraw(false);
  }

  const status = winner
    ? (winner.player === 'R' ? 'Red' : 'Yellow') + ' wins!'
    : draw ? "It's a draw!" : (turn === 'R' ? 'Red' : 'Yellow') + "'s turn";

  return (
    <div className="gamebox">
      <div className="scores">
        <span>STATUS <b>{status}</b></span>
        <span>PLAYERS <b>2 players</b></span>
        <button onClick={reset}><RotateCcw size={15} /> Restart</button>
      </div>
      <div className="connect-board" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 7, padding: 10, borderRadius: 14, background: '#2563a8', width: '100%', maxWidth: 490, margin: '0 auto', boxShadow: 'inset 0 3px 10px #102d5080' }}>
        {Array.from({ length: COLS }, (_, col) => (
          <button className="connect-column" key={col} type="button" aria-label={'Drop in column ' + (col + 1)} onClick={() => drop(col)} disabled={!!winner || draw || board[col] !== null}
            style={{ border: 0, padding: 0, background: 'transparent', cursor: winner || draw || board[col] !== null ? 'default' : 'pointer', display: 'grid', gap: 7 }}>
            {Array.from({ length: ROWS }, (_, row) => {
              const index = row * COLS + col;
              const disc = board[index];
              const won = !!winner?.cells.includes(index);
              return <span key={index} style={{ display: 'block', width: '100%', aspectRatio: '1', borderRadius: '50%', background: disc === 'R' ? '#ff5c55' : disc === 'Y' ? '#ffd34e' : '#e8f1fb', boxShadow: disc ? 'inset 0 3px 5px #0003' : 'inset 0 2px 5px #183b5b55', outline: won ? '3px solid #fff' : 'none', outlineOffset: -3, transition: 'background .15s' }} />
            })}
          </button>
        ))}
      </div>
      <p className="tip">{winner ? 'Four connected discs. Well played!' : draw ? 'The board is full. Start a new round.' : 'Choose a column to drop your disc. Connect four horizontally, vertically or diagonally.'}</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 18, fontSize: 12, color: '#687386' }}>
        <span><b style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#ff5c55', marginRight: 6 }} />Red</span>
        <span><b style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#ffd34e', marginRight: 6 }} />Yellow</span>
      </div>
    </div>
  );
}
