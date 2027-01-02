import { useEffect, useState } from 'react';
import { RotateCcw, Play } from 'lucide-react';

const KEY = 'playbox-best-whack-a-mole';
function readBest():number { try { const n=Number(window.localStorage.getItem(KEY)||0);return Number.isFinite(n)&&n>0?n:0; } catch { return 0; } }

export default function WhackAMole() {
  const [active, setActive] = useState(false);
  const [seconds, setSeconds] = useState(20);
  const [score, setScore] = useState(0);
  const [mole, setMole] = useState(-1);
  const [best, setBest] = useState(readBest);

  useEffect(() => {
    if (!active) return;
    const clock = window.setInterval(() => {
      setSeconds(value => {
        if (value <= 1) {
          window.clearInterval(clock);
          setActive(false);
          setMole(-1);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(clock);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const hop = window.setInterval(() => {
      setMole(current => {
        let next = Math.floor(Math.random() * 9);
        while (next === current) next = Math.floor(Math.random() * 9);
        return next;
      });
    }, Math.max(260, 620 - score * 9));
    return () => window.clearInterval(hop);
  }, [active, score]);

  function start() {
    setScore(0);
    setSeconds(20);
    setMole(Math.floor(Math.random() * 9));
    setActive(true);
  }

  function hit() {
    if (!active) return;
    setScore(value => {
      const next = value + 1;
      if (next > best) {
        setBest(next);
        try { window.localStorage.setItem(KEY, String(next)); } catch { /* Best score is optional; never interrupt a round. */ }
      }
      return next;
    });
    setMole(current => {
      let next = Math.floor(Math.random() * 9);
      while (next === current) next = Math.floor(Math.random() * 9);
      return next;
    });
  }

  return (
    <div className="gamebox">
      <div className="scores">
        <span>SCORE <b>{score}</b></span>
        <span>TIME <b>{seconds}s</b></span>
        <span>BEST <b>{best}</b></span>
        <button onClick={start}><RotateCcw size={15} /> Restart</button>
      </div>
      <div className="memory" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {Array.from({ length: 9 }, (_, index) => (
          <button
            key={index}
            onClick={() => index === mole && hit()}
            aria-label={index === mole ? 'Whack the mole' : 'Empty hole'}
            disabled={!active}
            style={{
              minHeight: 88,
              borderRadius: 18,
              fontSize: '2rem',
              background: index === mole ? 'linear-gradient(145deg,#b5df86,#6cae72)' : '#202b3e',
              border: '1px solid #3c4c62',
              color: 'white',
              opacity: active || index === mole ? 1 : .65,
              transform: index === mole ? 'translateY(-3px)' : 'none',
              transition: 'transform .12s, background .12s'
            }}
          >
            {index === mole ? '◉' : '·'}
          </button>
        ))}
      </div>
      {!active && (
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <p className="tip">{seconds === 0 ? `Time's up! You scored ${score}. Try to beat your best.` : 'Tap the mole as quickly as you can. You have 20 seconds.'}</p>
          <button className="action" onClick={start}><Play size={15} /> {seconds === 0 ? 'Play again' : 'Start game'}</button>
        </div>
      )}
      {active && <p className="tip">Quick! The mole moves every moment.</p>}
    </div>
  );
}
