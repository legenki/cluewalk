import { useEffect, useState } from 'react';
import { GameShell, formatClock, type GameCompletion } from './GameShell';

const GRID: string[][] = [
  ['G', 'A', 'M', 'L', 'A', 'T', 'N', 'E'],
  ['R', 'O', 'S', 'K', 'I', 'P', 'S', 'V'],
  ['H', 'A', 'M', 'N', 'L', 'D', 'L', 'A'],
  ['B', 'K', 'R', 'O', 'N', 'A', 'O', 'S'],
  ['T', 'O', 'R', 'G', 'U', 'M', 'T', 'A'],
  ['E', 'N', 'V', 'I', 'K', 'R', 'T', 'L'],
  ['P', 'F', 'J', 'O', 'R', 'D', 'A', 'M'],
  ['S', 'K', 'A', 'R', 'G', 'A', 'R', 'D'],
];

const TARGET_WORDS = ['GAMLA', 'SLOTT', 'FJORD', 'KRONA', 'TORG', 'HAMN'] as const;

const WORD_HINTS: Record<string, string> = {
  GAMLA: '0,0',
  SLOTT: '1,6',
  FJORD: '6,1',
  KRONA: '3,1',
  TORG: '4,0',
  HAMN: '2,0',
};

const FOUND_COLORS = [
  'bg-[#2F7D44]/20 text-ink border-[#2F7D44]/40',
  'bg-[#2E6F95]/20 text-ink border-[#2E6F95]/40',
  'bg-[#D96B43]/20 text-ink border-[#D96B43]/40',
  'bg-[#D9A426]/20 text-ink border-[#D9A426]/40',
  'bg-[#2F7D44]/20 text-ink border-[#2F7D44]/40',
  'bg-[#2E6F95]/20 text-ink border-[#2E6F95]/40',
];

interface Cell {
  r: number;
  c: number;
}

function cellsBetween(a: Cell, b: Cell): Cell[] {
  const dr = b.r - a.r;
  const dc = b.c - a.c;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [a];
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return [];
  const stepR = dr === 0 ? 0 : dr / steps;
  const stepC = dc === 0 ? 0 : dc / steps;
  const out: Cell[] = [];
  for (let i = 0; i <= steps; i++) {
    out.push({ r: a.r + stepR * i, c: a.c + stepC * i });
  }
  return out;
}

interface Props {
  onBack: () => void;
  onComplete: (result: GameCompletion) => void;
}

export function WordFinderGame({ onBack, onComplete }: Props) {
  const [foundWords, setFoundWords] = useState<Record<string, string[]>>({});
  const [anchor, setAnchor] = useState<Cell | null>(null);
  const [hoverCell, setHoverCell] = useState<Cell | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hintCell, setHintCell] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (solved) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [solved]);

  const foundCount = Object.keys(foundWords).length;

  const commitSelection = (start: Cell, end: Cell) => {
    if (solved) return;
    const line = cellsBetween(start, end);
    if (line.length < 3) return;
    const word = line.map(({ r, c }) => GRID[r][c]).join('');
    const rev = word.split('').reverse().join('');
    const match = TARGET_WORDS.find((w) => w === word || w === rev);
    if (match && !foundWords[match]) {
      const next = {
        ...foundWords,
        [match]: line.map(({ r, c }) => `${r},${c}`),
      };
      setFoundWords(next);
      setHintCell(null);
      if (Object.keys(next).length === TARGET_WORDS.length) {
        setSolved(true);
        onComplete({
          timeSec: seconds,
          points: Math.max(25, 50 - hintsUsed * 5),
          hintsUsed,
          subtitle: `Found all ${TARGET_WORDS.length} Nordic words!`,
          shareGrid: ['GGGGGG', 'GGGGGG', 'GGGGGG'],
        });
      }
    }
  };

  const previewKeys = new Set(
    anchor && hoverCell ? cellsBetween(anchor, hoverCell).map(({ r, c }) => `${r},${c}`) : [],
  );

  const handleHint = () => {
    if (solved) return;
    const remaining = TARGET_WORDS.find((w) => !foundWords[w]);
    if (!remaining) return;
    setHintsUsed((h) => h + 1);
    setHintCell(WORD_HINTS[remaining]);
  };

  return (
    <GameShell
      title="Word Finder"
      issue="#142"
      metaText={`${formatClock(seconds)} · ${foundCount} / ${TARGET_WORDS.length} found`}
      rules={[
        'Find all 6 hidden Nordic words horizontally or vertically in the grid.',
        'Drag across letters, or tap the first letter and then the last letter of a word.',
        'Tap Hint to highlight the starting letter of an unfound word.',
      ]}
      onBack={onBack}
      onHint={handleHint}
      dockLeft={
        <button
          type="button"
          onClick={handleHint}
          className="cp-press rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
        >
          Hint
        </button>
      }
      dockRight={
        <span className="rounded-full bg-brand-soft px-4 py-2 text-xs font-bold text-brand">
          {foundCount} / {TARGET_WORDS.length} found
        </span>
      }
    >
      <p className="text-center text-xs font-medium text-muted sm:text-sm">
        Theme: Old Stockholm · Find {TARGET_WORDS.length} hidden Nordic words
      </p>

      {/* 8x8 Letter Grid */}
      <div
        className="mt-5 grid grid-cols-8 gap-1 rounded-2xl border border-line bg-surface-2 p-2.5 select-none touch-none"
        onPointerUp={() => {
          if (dragging && anchor && hoverCell) {
            commitSelection(anchor, hoverCell);
            if (anchor.r !== hoverCell.r || anchor.c !== hoverCell.c) {
              setAnchor(null);
              setHoverCell(null);
            }
          }
          setDragging(false);
        }}
        onPointerLeave={() => setDragging(false)}
      >
        {GRID.map((row, r) =>
          row.map((ch, c) => {
            const key = `${r},${c}`;
            const foundIdx = Object.values(foundWords).findIndex((keys) => keys.includes(key));
            const isPreview = previewKeys.has(key);
            const isHint = hintCell === key;

            return (
              <button
                key={key}
                type="button"
                onPointerDown={() => {
                  if (anchor && (anchor.r !== r || anchor.c !== c) && !dragging) {
                    commitSelection(anchor, { r, c });
                    setAnchor(null);
                    setHoverCell(null);
                  } else {
                    setAnchor({ r, c });
                    setHoverCell({ r, c });
                    setDragging(true);
                  }
                }}
                onPointerEnter={() => {
                  if (dragging) setHoverCell({ r, c });
                }}
                className={`grid h-9 w-9 place-items-center rounded-lg border text-sm font-bold transition sm:h-10 sm:w-10 ${
                  isPreview
                    ? 'border-brand bg-brand-soft text-brand'
                    : isHint
                      ? 'border-[#E8B931] bg-[#FEF7E6] text-[#8A6100]'
                      : foundIdx >= 0
                        ? FOUND_COLORS[foundIdx % FOUND_COLORS.length]
                        : 'border-transparent bg-transparent text-ink hover:bg-white'
                }`}
              >
                {ch}
              </button>
            );
          }),
        )}
      </div>

      {/* Word Pills */}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {TARGET_WORDS.map((word) => {
          const isFound = Boolean(foundWords[word]);
          return (
            <span
              key={word}
              className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                isFound
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line bg-surface-2 text-ink-2'
              }`}
            >
              {isFound ? `${word} ✓` : word}
            </span>
          );
        })}
      </div>
    </GameShell>
  );
}
