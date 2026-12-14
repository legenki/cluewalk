import { useCallback, useEffect, useState } from 'react';
import { GameKeyboard, GameShell, formatClock, type GameCompletion } from './GameShell';

// 5x5 verified crossword:
// # S T A R
// S T O N E
// T O W E L
// A N E W #
// R E L Y #
const SOLUTION: (string | null)[][] = [
  [null, 'S', 'T', 'A', 'R'],
  ['S', 'T', 'O', 'N', 'E'],
  ['T', 'O', 'W', 'E', 'L'],
  ['A', 'N', 'E', 'W', null],
  ['R', 'E', 'L', 'Y', null],
];

const NUMBERS: Record<string, number> = {
  '0,1': 1,
  '0,2': 2,
  '0,3': 3,
  '0,4': 4,
  '1,0': 5,
  '2,0': 6,
  '3,0': 7,
  '4,0': 8,
};

interface ClueDef {
  id: string;
  label: string;
  dir: 'across' | 'down';
  clue: string;
  cells: [number, number][];
}

const CLUES: ClueDef[] = [
  { id: '1A', label: '1A', dir: 'across', clue: 'Bright guide in the Nordic night sky', cells: [[0,1],[0,2],[0,3],[0,4]] },
  { id: '5A', label: '5A', dir: 'across', clue: 'Cobblestone building material', cells: [[1,0],[1,1],[1,2],[1,3],[1,4]] },
  { id: '6A', label: '6A', dir: 'across', clue: 'Sauna essential', cells: [[2,0],[2,1],[2,2],[2,3],[2,4]] },
  { id: '7A', label: '7A', dir: 'across', clue: 'Freshly, all over again', cells: [[3,0],[3,1],[3,2],[3,3]] },
  { id: '8A', label: '8A', dir: 'across', clue: 'Count on a teammate', cells: [[4,0],[4,1],[4,2],[4,3]] },
  { id: '5D', label: '5D', dir: 'down', clue: 'Celestial object (same as 1A)', cells: [[1,0],[2,0],[3,0],[4,0]] },
  { id: '1D', label: '1D', dir: 'down', clue: 'Stockholm rock', cells: [[0,1],[1,1],[2,1],[3,1],[4,1]] },
  { id: '2D', label: '2D', dir: 'down', clue: 'Drying cloth', cells: [[0,2],[1,2],[2,2],[3,2],[4,2]] },
  { id: '3D', label: '3D', dir: 'down', clue: 'Once more, freshly', cells: [[0,3],[1,3],[2,3],[3,3]] },
  { id: '4D', label: '4D', dir: 'down', clue: 'Depend (on)', cells: [[0,4],[1,4],[2,4]] },
];

interface Props {
  onBack: () => void;
  onComplete: (result: GameCompletion) => void;
}

export function MiniCrosswordGame({ onBack, onComplete }: Props) {
  const [grid, setGrid] = useState<string[][]>(() =>
    SOLUTION.map((row) => row.map((c) => (c === null ? '#' : ''))),
  );
  const [activeCell, setActiveCell] = useState<[number, number]>([0, 1]);
  const [dir, setDir] = useState<'across' | 'down'>('across');
  const [hinted, setHinted] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [seconds, setSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (solved) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [solved]);

  const activeClue =
    CLUES.find(
      (cl) =>
        cl.dir === dir &&
        cl.cells.some(([r, c]) => r === activeCell[0] && c === activeCell[1]),
    ) ?? CLUES[0];

  const activeWordKeys = new Set(activeClue.cells.map(([r, c]) => `${r},${c}`));

  const handleCellClick = (r: number, c: number) => {
    if (SOLUTION[r][c] === null) return;
    if (activeCell[0] === r && activeCell[1] === c) {
      setDir((d) => (d === 'across' ? 'down' : 'across'));
    } else {
      setActiveCell([r, c]);
    }
  };

  const moveStep = useCallback(
    (delta: 1 | -1) => {
      const idx = activeClue.cells.findIndex(
        ([r, c]) => r === activeCell[0] && c === activeCell[1],
      );
      if (idx === -1) return;
      const next = activeClue.cells[idx + delta];
      if (next) setActiveCell(next);
    },
    [activeCell, activeClue.cells],
  );

  const typeLetter = useCallback(
    (ch: string) => {
      if (solved) return;
      const [r, c] = activeCell;
      if (SOLUTION[r][c] === null) return;
      setErrors(new Set());
      setGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[r][c] = ch;
        return next;
      });
      moveStep(1);
    },
    [activeCell, moveStep, solved],
  );

  const handleBackspace = useCallback(() => {
    if (solved) return;
    const [r, c] = activeCell;
    setErrors(new Set());
    if (grid[r][c]) {
      setGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[r][c] = '';
        return next;
      });
    } else {
      moveStep(-1);
    }
  }, [activeCell, grid, moveStep, solved]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || solved) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        typeLetter(e.key.toUpperCase());
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setDir('across');
        moveStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setDir('across');
        moveStep(-1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDir('down');
        moveStep(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setDir('down');
        moveStep(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleBackspace, moveStep, solved, typeLetter]);

  const handleRevealLetter = () => {
    if (solved) return;
    const [r, c] = activeCell;
    const sol = SOLUTION[r][c];
    if (!sol) return;
    setHintsUsed((h) => h + 1);
    setHinted((prev) => new Set(prev).add(`${r},${c}`));
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = sol;
      return next;
    });
    setErrors(new Set());
  };

  const handleClearWord = () => {
    if (solved) return;
    setErrors(new Set());
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      for (const [r, c] of activeClue.cells) {
        if (!hinted.has(`${r},${c}`)) next[r][c] = '';
      }
      return next;
    });
  };

  const handleCheck = () => {
    if (solved) return;
    const bad = new Set<string>();
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const sol = SOLUTION[r][c];
        if (sol !== null && grid[r][c] !== sol) {
          bad.add(`${r},${c}`);
        }
      }
    }
    if (bad.size === 0) {
      setSolved(true);
      onComplete({
        timeSec: seconds,
        points: Math.max(25, 50 - hintsUsed * 5),
        hintsUsed,
        shareGrid: ['BGGGG', 'GGGGG', 'GGGGG', 'GGGGB', 'GGGGB'],
      });
    } else {
      setErrors(bad);
    }
  };

  const acrossClues = CLUES.filter((c) => c.dir === 'across').slice(0, 4);
  const downClues = CLUES.filter((c) => c.dir === 'down').slice(0, 4);

  return (
    <GameShell
      title="Mini Crossword"
      issue="#142"
      metaText={`${formatClock(seconds)} · 5×5`}
      rules={[
        'Tap any white square and type letters to fill the 5×5 crossword.',
        'Tap the same square again (or click a clue) to switch between Across and Down.',
        'Tap Check puzzle when all 22 squares are filled.',
      ]}
      onBack={onBack}
      onHint={handleRevealLetter}
      dockLeft={
        <>
          <button
            type="button"
            onClick={handleRevealLetter}
            className="cp-press rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
          >
            Reveal letter
          </button>
          <button
            type="button"
            onClick={handleClearWord}
            className="cp-press rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
          >
            Clear word
          </button>
        </>
      }
      dockRight={
        <button
          type="button"
          onClick={handleCheck}
          className="cp-press rounded-full bg-brand px-5 py-2 text-xs font-bold text-white transition hover:bg-brand-hover"
        >
          Check puzzle
        </button>
      }
    >
      {/* Active Clue Banner (especially handy on mobile) */}
      <div className="mb-4 flex w-full items-center justify-between gap-2 rounded-xl border border-brand/30 bg-brand-soft px-3.5 py-2 text-xs">
        <span>
          <strong className="mr-1.5 text-brand">{activeClue.label}</strong>
          <span className="font-medium text-ink">{activeClue.clue}</span>
        </span>
      </div>

      <div className="flex w-full flex-col items-center gap-6 md:flex-row md:items-start md:justify-center">
        {/* 5x5 Grid */}
        <div className="grid shrink-0 grid-cols-5 overflow-hidden rounded-xl border-2 border-ink bg-white select-none">
          {SOLUTION.map((row, r) =>
            row.map((sol, c) => {
              const key = `${r},${c}`;
              if (sol === null) {
                return <div key={key} className="h-12 w-12 bg-ink sm:h-[52px] sm:w-[52px]" />;
              }
              const isAct = activeCell[0] === r && activeCell[1] === c;
              const isWord = activeWordKeys.has(key);
              const isHint = hinted.has(key);
              const isErr = errors.has(key);
              const num = NUMBERS[key];

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  className={`relative grid h-12 w-12 place-items-center border border-line text-lg font-bold transition sm:h-[52px] sm:w-[52px] ${
                    isErr
                      ? 'bg-[#FDF0EE] text-[#B42318]'
                      : isHint
                        ? 'bg-[#FEF7E6] text-[#8A6100]'
                        : isAct
                          ? 'z-10 bg-brand-soft text-ink ring-2 ring-inset ring-brand'
                          : isWord
                            ? 'bg-brand-soft/60 text-ink'
                            : 'bg-white text-ink hover:bg-surface-2'
                  }`}
                >
                  {num && (
                    <span className="absolute left-1 top-0.5 text-[9px] font-bold leading-none text-muted">
                      {num}
                    </span>
                  )}
                  <span>{grid[r][c]}</span>
                </button>
              );
            }),
          )}
        </div>

        {/* Across & Down Clues */}
        <div className="grid w-full max-w-[300px] gap-4 text-left">
          <div>
            <div className="mb-1.5 text-[11px] font-bold tracking-wide text-muted">ACROSS</div>
            <div className="space-y-1">
              {acrossClues.map((cl) => {
                const isAct = cl.id === activeClue.id;
                return (
                  <button
                    key={cl.id}
                    type="button"
                    onClick={() => {
                      setDir('across');
                      setActiveCell(cl.cells[0]);
                    }}
                    className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isAct
                        ? 'border border-brand/40 bg-brand-soft font-semibold text-ink'
                        : 'text-ink-2 hover:bg-surface-2'
                    }`}
                  >
                    <span className={`font-bold ${isAct ? 'text-brand' : 'text-ink'}`}>
                      {cl.label}
                    </span>
                    <span>{cl.clue}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-bold tracking-wide text-muted">DOWN</div>
            <div className="space-y-1">
              {downClues.map((cl) => {
                const isAct = cl.id === activeClue.id;
                return (
                  <button
                    key={cl.id}
                    type="button"
                    onClick={() => {
                      setDir('down');
                      setActiveCell(cl.cells[0]);
                    }}
                    className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isAct
                        ? 'border border-brand/40 bg-brand-soft font-semibold text-ink'
                        : 'text-ink-2 hover:bg-surface-2'
                    }`}
                  >
                    <span className={`font-bold ${isAct ? 'text-brand' : 'text-ink'}`}>
                      {cl.label}
                    </span>
                    <span>{cl.clue}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <GameKeyboard onKey={typeLetter} onBackspace={handleBackspace} />
    </GameShell>
  );
}
