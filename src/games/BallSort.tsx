import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';

const COLORS = ['coral', 'blue', 'gold', 'green'];
type Tube = string[];
type Board = Tube[];

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function newBoard(): Board {
  // Reverse-scramble a solved board. Each scramble step leaves the source
  // empty or showing the same colour, so moving that ball back is a legal
  // solving move. Reversing the scramble therefore gives a known solution.
  let board: Board = [...COLORS.map(color => Array(4).fill(color)), []];
  let previous: [number, number] | null = null;
  for (let step = 0; step < 64; step++) {
    const moves: [number, number][] = [];
    for (let from = 0; from < board.length; from++) {
      const source = board[from];
      if (!source.length) continue;
      const ball = source[source.length - 1];
      let run = 1;
      for (let i = source.length - 2; i >= 0 && source[i] === ball; i--) run++;
      if (source.length > 1 && run === 1) continue;
      for (let to = 0; to < board.length; to++) {
        if (from === to || board[to].length >= 4) continue;
        if (previous && previous[0] === to && previous[1] === from) continue;
        moves.push([from, to]);
      }
    }
    if (!moves.length) break;
    const [from, to] = moves[Math.floor(Math.random() * moves.length)];
    const next = board.map(tube => [...tube]);
    next[to].push(next[from].pop()!);
    board = next;
    previous = [from, to];
  }
  return board;
}

function isSolved(board: Board): boolean {
  return board.every(tube => tube.length === 0 || (tube.length === 4 && tube.every(ball => ball === tube[0])));
}

const SAVE_KEY='playbox:ball-sort:v1';
function loadSaved():{board:Board;moves:number;history:Board[]}|null {
  try {
    const raw=window.localStorage.getItem(SAVE_KEY);if(!raw)return null;
    const value=JSON.parse(raw);
    const validBoard=(candidate:unknown):candidate is Board=>Array.isArray(candidate)&&candidate.length===5&&candidate.every(tube=>Array.isArray(tube)&&tube.length<=4&&tube.every(ball=>COLORS.includes(ball)));
    if(value?.version!==1||!validBoard(value.board)||!Number.isSafeInteger(value.moves)||value.moves<0||!Array.isArray(value.history)||value.history.length>500||!value.history.every(validBoard))return null;
    return {board:value.board,moves:value.moves,history:value.history};
  } catch { return null; }
}
export default function BallSort() {
  const [board, setBoard] = useState<Board>(()=>loadSaved()?.board??newBoard());
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(()=>loadSaved()?.moves??0);
  const [history, setHistory] = useState<Board[]>(()=>loadSaved()?.history??[]);
  const [message, setMessage] = useState('');

  useEffect(()=>{try{window.localStorage.setItem(SAVE_KEY,JSON.stringify({version:1,board,moves,history:history.slice(-500)}))}catch{/* Keep gameplay available when storage is blocked or full. */}},[board,moves,history]);

  function reset() {
    setBoard(newBoard());
    setSelected(null);
    setMoves(0);
    setHistory([]);
    setMessage('');
  }

  function choose(index: number) {
    if (isSolved(board)) return;
    if (selected === null) {
      if (board[index].length) { setSelected(index); setMessage(''); }
      return;
    }
    if (selected === index) {
      setSelected(null);
      return;
    }

    const source = board[selected];
    const target = board[index];
    const ball = source[source.length - 1];
    if (!ball || target.length >= 4 || (target.length > 0 && target[target.length - 1] !== ball)) {
      setMessage('Pour onto the same colour or an empty tube with space.');
      setSelected(target.length ? index : null);
      return;
    }

    const next = board.map(tube => [...tube]);
    next[selected].pop();
    next[index].push(ball);
    setHistory(items => [...items, board.map(tube => [...tube])]);
    setBoard(next);
    setMessage('');
    setMoves(count => count + 1);
    setSelected(null);
  }

  function undo() {
    if (!history.length) return;
    setBoard(history[history.length - 1]);
    setHistory(items => items.slice(0, -1));
    setMoves(count => Math.max(0, count - 1));
    setSelected(null);
    setMessage('');
  }

  const won = isSolved(board);
  return (
    <div className="gamebox">
      <div className="scores">
        <span>MOVES <b>{moves}</b></span>
        <span>GOAL <b>Sort 4 colours</b></span>
        <button onClick={reset}><RotateCcw size={15} /> Restart</button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'end', gap: 12, flexWrap: 'wrap', padding: '24px 4px 12px' }}>
        {board.map((tube, index) => (
          <button key={index} type="button" onClick={() => choose(index)} aria-label={'Tube ' + (index + 1) + (selected === index ? ', selected' : '')} data-count={tube.length} data-top-color={tube[tube.length - 1] || ''}
            style={{ width: 54, height: 174, padding: 5, display: 'flex', flexDirection: 'column-reverse', justifyContent: 'flex-start', gap: 3, border: selected === index ? '3px solid #e7b75d' : '2px solid #9ba8b8', borderTop: 0, borderRadius: '0 0 13px 13px', background: selected === index ? '#f8f0df' : '#edf1f6', cursor: 'pointer', boxShadow: selected === index ? '0 0 0 3px #e7b75d33' : 'none' }}>
            {tube.map((ball, slot) => (
              <span key={slot} style={{ width: '100%', height: 34, flex: '0 0 34px', borderRadius: 7, background: ({ coral: '#f07870', blue: '#648bd8', gold: '#e9b84f', green: '#65b68a' } as Record<string, string>)[ball], boxShadow: 'inset 0 -3px 0 #00000018' }} />
            ))}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 9 }}>
        <button onClick={undo} disabled={!history.length} style={{ border: '1px solid #cbd3de', borderRadius: 8, padding: '9px 14px', background: '#fff', color: '#334155', fontWeight: 700, opacity: history.length ? 1 : .5 }}>Undo move</button>
      </div>
      <p className="tip">Tap a tube to pick up its top ball, then tap a tube with space and the same top colour (or an empty tube). Sort each colour into its own tube.</p>
      {message && <p className="tip" role="status">{message}</p>}
      {won && <p className="win">All colours sorted. Puzzle complete!</p>}
    </div>
  );
}
