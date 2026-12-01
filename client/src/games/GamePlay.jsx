import { useEffect, useRef, useState } from 'react';

const buttonClass =
  'px-4 py-2 rounded-xl bg-brand-primary text-white text-sm font-semibold disabled:opacity-40';

function Snake({ onComplete }) {
  const [snake, setSnake] = useState([{ x: 2, y: 2 }]);
  const [food, setFood] = useState({ x: 4, y: 3 });
  const [ended, setEnded] = useState(false);
  const [score, setScore] = useState(0);

  const move = (dx, dy) => {
    if (ended) return;
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    if (head.x < 0 || head.x > 5 || head.y < 0 || head.y > 5 ||
      snake.some((part) => part.x === head.x && part.y === head.y)) {
      setEnded(true);
      return;
    }
    const ate = head.x === food.x && head.y === food.y;
    setSnake([head, ...snake.slice(0, ate ? snake.length : -1)]);
    if (ate) {
      setScore((value) => Math.min(1000, value + 100));
      const emptyCells = Array.from({ length: 36 }, (_, index) => ({
        x: index % 6,
        y: Math.floor(index / 6),
      })).filter((cell) => !snake.some((part) => part.x === cell.x && part.y === cell.y) &&
        !(cell.x === head.x && cell.y === head.y));
      setFood(emptyCells[Math.floor(Math.random() * emptyCells.length)] || head);
    }
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const moves = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      if (moves[event.key]) {
        event.preventDefault();
        move(...moves[event.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">Use arrow keys or the controls. Food collected: {score / 100}</p>
      <div className="mx-auto grid w-60 grid-cols-6 gap-1 rounded-xl bg-slate-200 p-2 dark:bg-slate-800">
        {Array.from({ length: 36 }, (_, index) => {
          const x = index % 6;
          const y = Math.floor(index / 6);
          const isSnake = snake.some((part) => part.x === x && part.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div key={index} className={`aspect-square rounded-md ${isSnake ? 'bg-emerald-500' : isFood ? 'bg-rose-500' : 'bg-white dark:bg-slate-700'}`} />
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-2 max-w-48 mx-auto">
        <span />
        <button className={buttonClass} onClick={() => move(0, -1)}>↑</button>
        <span />
        <button className={buttonClass} onClick={() => move(-1, 0)}>←</button>
        <button className={buttonClass} onClick={() => move(0, 1)}>↓</button>
        <button className={buttonClass} onClick={() => move(1, 0)}>→</button>
      </div>
      <button className={buttonClass} onClick={() => onComplete(score)} disabled={!ended}>Finish Run</button>
      {ended && <p className="text-sm font-semibold">Run ended — score {score}</p>}
    </div>
  );
}

function slideRow(row) {
  const values = row.filter(Boolean);
  const merged = [];
  let scoreGain = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === values[i + 1]) {
      const value = values[i] * 2;
      merged.push(value);
      scoreGain += value;
      i += 1;
    } else {
      merged.push(values[i]);
    }
  }
  return { row: [...merged, ...Array(4 - merged.length).fill(0)], scoreGain };
}

function Game2048({ onComplete }) {
  const [board, setBoard] = useState(() => {
    const initial = Array(16).fill(0);
    initial[5] = 2;
    initial[10] = 2;
    return initial;
  });
  const [ended, setEnded] = useState(false);

  const move = (direction) => {
    if (ended) return;
    const matrix = Array.from({ length: 4 }, (_, row) => board.slice(row * 4, row * 4 + 4));
    let totalGain = 0;
    let next;
    if (direction === 'left' || direction === 'right') {
      next = matrix.map((row) => {
        const result = slideRow(direction === 'right' ? [...row].reverse() : row);
        totalGain += result.scoreGain;
        return direction === 'right' ? result.row.reverse() : result.row;
      });
    } else {
      const transposed = matrix[0].map((_, column) => matrix.map((row) => row[column]));
      const moved = transposed.map((row) => {
        const result = slideRow(direction === 'down' ? [...row].reverse() : row);
        totalGain += result.scoreGain;
        return direction === 'down' ? result.row.reverse() : result.row;
      });
      next = moved[0].map((_, column) => moved.map((row) => row[column]));
    }

    const flat = next.flat();
    if (flat.every((value, index) => value === board[index])) return;
    const empty = flat.map((value, index) => value === 0 ? index : -1).filter((index) => index >= 0);
    if (empty.length) flat[empty[Math.floor(Math.random() * empty.length)]] = 2;
    setBoard(flat);
    if (!empty.length && totalGain === 0) setEnded(true);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const directions = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
      };
      if (directions[event.key]) {
        event.preventDefault();
        move(directions[event.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const best = Math.max(...board);
  const score = Math.min(1000, Math.round(Math.log2(best / 2 + 1) * 100));
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">Highest tile: {best} · Score: {score}</p>
      <div className="mx-auto grid w-64 grid-cols-4 gap-2 rounded-xl bg-amber-900/20 p-2">
        {board.map((value, index) => (
          <div key={index} className={`aspect-square rounded-lg flex items-center justify-center font-bold ${value ? 'bg-amber-400 text-slate-900' : 'bg-slate-200 dark:bg-slate-700'}`}>
            {value || ''}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {['up', 'left', 'down', 'right'].map((direction) => (
          <button key={direction} className={buttonClass} onClick={() => move(direction)}>{direction}</button>
        ))}
      </div>
      <button className={buttonClass} onClick={() => onComplete(score)}>Finish Game</button>
    </div>
  );
}

function MemoryMatch({ onComplete }) {
  const [cards] = useState(() => [...Array(8).keys(), ...Array(8).keys()].sort(() => Math.random() - 0.5));
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);

  const choose = (index) => {
    if (locked || open.includes(index) || matched.includes(index)) return;
    const next = [...open, index];
    setOpen(next);
    if (next.length === 2) {
      setAttempts((value) => value + 1);
      if (cards[next[0]] === cards[next[1]]) {
        setMatched((value) => [...value, ...next]);
        setOpen([]);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setOpen([]);
          setLocked(false);
        }, 650);
      }
    }
  };
  const score = matched.length ? Math.max(0, Math.round((8 / Math.max(8, attempts)) * 1000)) : 0;
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">Pairs: {matched.length / 2}/8 · Attempts: {attempts}</p>
      <div className="mx-auto grid w-72 grid-cols-4 gap-2">
        {cards.map((card, index) => {
          const visible = open.includes(index) || matched.includes(index);
          return (
            <button key={index} onClick={() => choose(index)} className={`aspect-square rounded-xl text-lg font-bold ${visible ? 'bg-brand-primary text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>
              {visible ? card + 1 : '?'}
            </button>
          );
        })}
      </div>
      <button className={buttonClass} onClick={() => onComplete(score)} disabled={matched.length !== 16}>Finish Game</button>
    </div>
  );
}

function WhackAMole({ onComplete }) {
  const [target, setTarget] = useState(4);
  const [hits, setHits] = useState(0);
  const [active, setActive] = useState(true);
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => setTarget(Math.floor(Math.random() * 9)), 800);
    return () => window.clearInterval(timer);
  }, [active]);
  const score = Math.min(1000, hits * 100);
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">Hits: {hits} · Score: {score}</p>
      <div className="mx-auto grid w-64 grid-cols-3 gap-3">
        {Array.from({ length: 9 }, (_, index) => (
          <button
            key={index}
            onClick={() => index === target && active && setHits((value) => value + 1)}
            className={`aspect-square rounded-2xl text-2xl ${index === target && active ? 'bg-amber-400' : 'bg-slate-200 dark:bg-slate-700'}`}
            aria-label={index === target ? 'Hit mole' : 'Empty hole'}
          >
            {index === target && active ? '●' : ''}
          </button>
        ))}
      </div>
      <button className={buttonClass} onClick={() => { setActive(false); onComplete(score); }}>Finish Game</button>
    </div>
  );
}

function ReactionTimer({ onComplete }) {
  const [phase, setPhase] = useState('idle');
  const [times, setTimes] = useState([]);
  const readyAt = useRef(0);
  const timer = useRef(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const startTrial = () => {
    setPhase('waiting');
    timer.current = window.setTimeout(() => {
      readyAt.current = performance.now();
      setPhase('ready');
    }, 1200 + Math.random() * 1300);
  };
  const click = () => {
    if (phase === 'idle') {
      startTrial();
      return;
    }
    if (phase === 'waiting') {
      window.clearTimeout(timer.current);
      setTimes((value) => [...value, 1000]);
      setPhase('early');
      return;
    }
    if (phase !== 'ready') return;
    const nextTimes = [...times, performance.now() - readyAt.current];
    setTimes(nextTimes);
    setPhase(nextTimes.length >= 5 ? 'done' : 'idle');
  };
  const average = times.length ? times.reduce((sum, time) => sum + time, 0) / times.length : 1000;
  const score = Math.max(0, Math.min(1000, Math.round((850 - average) / 0.55)));
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">Trial {Math.min(times.length + 1, 5)} of 5 · Average {Math.round(average)} ms</p>
      <button
        onClick={click}
        disabled={phase === 'done'}
        className={`w-full min-h-40 rounded-2xl text-xl font-bold text-white ${phase === 'ready' ? 'bg-emerald-500' : phase === 'waiting' ? 'bg-rose-500' : 'bg-brand-primary'}`}
      >
        {phase === 'idle' ? 'Tap to start trial' : phase === 'waiting' ? 'Wait for green…' : phase === 'ready' ? 'TAP NOW!' : phase === 'early' ? 'Too early — tap to try again' : 'All trials complete'}
      </button>
      <button className={buttonClass} onClick={() => onComplete(score)} disabled={phase !== 'done'}>Finish · Score {score}</button>
    </div>
  );
}

const QUESTIONS = [
  { q: 'Which planet is known as the Red Planet?', a: ['Venus', 'Mars', 'Jupiter'], correct: 1 },
  { q: 'How many sides does a hexagon have?', a: ['5', '6', '8'], correct: 1 },
  { q: 'What is 12 × 8?', a: ['86', '96', '108'], correct: 1 },
  { q: 'Which ocean is the largest?', a: ['Atlantic', 'Indian', 'Pacific'], correct: 2 },
  { q: 'How many minutes are in 2 hours?', a: ['100', '120', '140'], correct: 1 },
];

function TimedQuiz({ onComplete }) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  useEffect(() => {
    if (done) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer);
          setDone(true);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [done]);
  const answer = (choice) => {
    const right = choice === QUESTIONS[index].correct;
    const total = correct + (right ? 1 : 0);
    setCorrect(total);
    if (index === QUESTIONS.length - 1) setDone(true);
    else setIndex((value) => value + 1);
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Question {Math.min(index + 1, QUESTIONS.length)} of {QUESTIONS.length} · Correct: {correct} · {secondsLeft}s left</p>
      {done ? (
        <div className="text-center space-y-3">
          <p className="text-xl font-bold">Quiz complete</p>
          <button className={buttonClass} onClick={() => onComplete(correct * 200)}>Finish · Score {correct * 200}</button>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="text-lg font-bold">{QUESTIONS[index].q}</h3>
          {QUESTIONS[index].a.map((option, choice) => (
            <button key={option} onClick={() => answer(choice)} className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-brand-primary text-left">{option}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function getWinner(board) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'draw' : null;
}

function TicTacToe({ onComplete }) {
  const [board, setBoard] = useState(Array(9).fill(''));
  const [outcome, setOutcome] = useState(null);
  const play = (index) => {
    if (board[index] || outcome) return;
    const next = [...board];
    next[index] = 'X';
    let winner = getWinner(next);
    if (!winner) {
      const choices = next.map((cell, cellIndex) => cell ? -1 : cellIndex).filter((cellIndex) => cellIndex >= 0);
      const winningMove = choices.find((choice) => {
        const candidate = [...next];
        candidate[choice] = 'O';
        return getWinner(candidate) === 'O';
      });
      const blockingMove = choices.find((choice) => {
        const candidate = [...next];
        candidate[choice] = 'X';
        return getWinner(candidate) === 'X';
      });
      const bestMove = winningMove ?? blockingMove ??
        (choices.includes(4) ? 4 : choices.find((choice) => [0, 2, 6, 8].includes(choice)) ?? choices[0]);
      if (bestMove !== undefined) next[bestMove] = 'O';
      winner = getWinner(next);
    }
    setBoard(next);
    if (winner) setOutcome(winner);
  };
  const score = outcome === 'X' ? 1000 : outcome === 'draw' ? 300 : 0;
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">{outcome ? (outcome === 'draw' ? 'It is a draw.' : `${outcome === 'X' ? 'You win' : 'Bot wins'}.`) : 'You are X. Choose a square.'}</p>
      <div className="mx-auto grid w-60 grid-cols-3 gap-2">
        {board.map((cell, index) => (
          <button key={index} onClick={() => play(index)} className="aspect-square rounded-xl bg-slate-200 dark:bg-slate-700 text-3xl font-bold">{cell}</button>
        ))}
      </div>
      <button className={buttonClass} onClick={() => onComplete(score)} disabled={!outcome}>Finish Match</button>
    </div>
  );
}

function Runner({ onComplete }) {
  const [obstacles, setObstacles] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [ended, setEnded] = useState(false);
  const [message, setMessage] = useState('Jump when an obstacle appears.');
  const jumpingRef = useRef(false);
  const endedRef = useRef(false);
  useEffect(() => {
    let ticks = 0;
    const interval = window.setInterval(() => {
      if (endedRef.current) return;
      ticks += 1;
      if (ticks % 2 === 0) {
        if (jumpingRef.current) setObstacles((value) => value + 1);
        else {
          endedRef.current = true;
          setEnded(true);
          setMessage('You hit an obstacle.');
        }
      } else {
        setMessage('Obstacle approaching…');
      }
    }, 900);
    return () => window.clearInterval(interval);
  }, []);
  const jump = () => {
    if (ended) return;
    jumpingRef.current = true;
    setJumping(true);
    window.setTimeout(() => {
      jumpingRef.current = false;
      setJumping(false);
    }, 500);
  };
  const score = Math.min(1000, obstacles * 100);
  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-slate-500">{message} · Obstacles cleared: {obstacles}</p>
      <div className="h-32 rounded-2xl bg-sky-100 dark:bg-sky-950/50 border-b-4 border-emerald-500 flex items-end justify-around px-8">
        <span className={`mb-3 text-4xl transition-transform ${jumping ? '-translate-y-12' : ''}`}>🏃</span>
        {!ended && <span className="mb-3 text-3xl">▰</span>}
      </div>
      <div className="flex justify-center gap-2">
        <button className={buttonClass} onClick={jump} disabled={ended}>Jump</button>
        <button className={buttonClass} onClick={() => { endedRef.current = true; setEnded(true); }}>End Run</button>
      </div>
      <button className={buttonClass} onClick={() => onComplete(score)} disabled={!ended}>Finish · Score {score}</button>
    </div>
  );
}

export default function GamePlay({ gameId, onComplete }) {
  const games = {
    snake: Snake,
    '2048': Game2048,
    'memory-match': MemoryMatch,
    'whack-a-mole': WhackAMole,
    'reaction-timer': ReactionTimer,
    'timed-quiz': TimedQuiz,
    'tic-tac-toe': TicTacToe,
    runner: Runner,
  };
  const Game = games[gameId];
  return Game ? <Game key={gameId} onComplete={onComplete} /> : null;
}
