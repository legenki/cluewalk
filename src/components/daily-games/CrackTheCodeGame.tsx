import { useCallback, useEffect, useMemo, useState } from 'react';
import { GameKeyboard, GameShell, formatClock, type GameCompletion } from './GameShell';

const PHRASE_WORDS = ['THE', 'NORTH', 'REMEMBERS', 'EVERY', 'STEP'];
const PREFILLED = new Set(['T', 'H', 'E', 'O', 'R', 'S']);

const CODE_MAP: Record<string, number> = {
  T: 20,
  H: 8,
  E: 5,
  N: 14,
  O: 15,
  R: 18,
  M: 13,
  B: 2,
  V: 22,
  Y: 25,
  S: 19,
  P: 16,
};

interface Props {
  onBack: () => void;
  onComplete: (result: GameCompletion) => void;
}

export function CrackTheCodeGame({ onBack, onComplete }: Props) {
  const [guesses, setGuesses] = useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    for (const ch of PREFILLED) {
      init[CODE_MAP[ch]] = ch;
    }
    return init;
  });
  const [lockedCodes, setLockedCodes] = useState<Set<number>>(() => {
    const s = new Set<number>();
    for (const ch of PREFILLED) s.add(CODE_MAP[ch]);
    return s;
  });
  const [hintedCodes, setHintedCodes] = useState<Set<number>>(new Set());
  const [selectedCode, setSelectedCode] = useState<number>(14); // N
  const [errorCodes, setErrorCodes] = useState<Set<number>>(new Set());
  const [seconds, setSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (solved) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [solved]);

  const usedLetters = useMemo(() => Object.values(guesses).filter(Boolean), [guesses]);

  const assignLetter = useCallback(
    (letter: string) => {
      if (solved || lockedCodes.has(selectedCode)) return;
      setErrorCodes(new Set());
      setGuesses((prev) => ({ ...prev, [selectedCode]: letter }));
    },
    [lockedCodes, selectedCode, solved],
  );

  const clearSelected = useCallback(() => {
    if (solved || lockedCodes.has(selectedCode)) return;
    setErrorCodes(new Set());
    setGuesses((prev) => {
      const next = { ...prev };
      delete next[selectedCode];
      return next;
    });
  }, [lockedCodes, selectedCode, solved]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || solved) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        clearSelected();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        assignLetter(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [assignLetter, clearSelected, solved]);

  const handleHint = () => {
    if (solved) return;
    const unsolvedEntry = Object.entries(CODE_MAP).find(
      ([ch, code]) => guesses[code] !== ch,
    );
    if (!unsolvedEntry) return;
    const [ch, code] = unsolvedEntry;
    setHintsUsed((h) => h + 1);
    setGuesses((prev) => ({ ...prev, [code]: ch }));
    setLockedCodes((prev) => new Set(prev).add(code));
    setHintedCodes((prev) => new Set(prev).add(code));
    setSelectedCode(code);
    setErrorCodes(new Set());
  };

  const handleCheck = () => {
    if (solved) return;
    const wrong = new Set<number>();
    for (const [ch, code] of Object.entries(CODE_MAP)) {
      if (guesses[code] !== ch) {
        wrong.add(code);
      }
    }
    if (wrong.size === 0) {
      setSolved(true);
      onComplete({
        timeSec: seconds,
        points: Math.max(25, 50 - hintsUsed * 8),
        hintsUsed,
        subtitle: 'Decoded: "THE NORTH REMEMBERS EVERY STEP"',
        shareGrid: ['GGGGG', 'GGGGG', 'GGGGG', 'GGGGG'],
      });
    } else {
      setErrorCodes(wrong);
    }
  };

  return (
    <GameShell
      title="Crack the Code"
      issue="#142"
      metaText={`${formatClock(seconds)} · ${hintsUsed} hints`}
      rules={[
        'Each number stands for a unique letter across the entire quote.',
        'Tap any tile to highlight all matching numbers, then type or tap a letter below.',
        'Pre-filled letters are locked; tap Check answer when the full quote is decoded.',
      ]}
      onBack={onBack}
      onHint={handleHint}
      dockLeft={
        <>
          <button
            type="button"
            onClick={clearSelected}
            disabled={lockedCodes.has(selectedCode)}
            className="cp-press rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line disabled:opacity-40"
          >
            Clear letter
          </button>
          <button
            type="button"
            onClick={handleHint}
            className="cp-press rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
          >
            Hint
          </button>
        </>
      }
      dockRight={
        <button
          type="button"
          onClick={handleCheck}
          className="cp-press rounded-full bg-brand px-5 py-2 text-xs font-bold text-white transition hover:bg-brand-hover"
        >
          Check answer
        </button>
      }
    >
      <p className="text-center text-xs font-medium text-muted sm:text-sm">
        Nordic Quote · Substitute numbers for letters to reveal the phrase
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-3">
        {PHRASE_WORDS.map((word, wIdx) => (
          <div key={wIdx} className="flex gap-1">
            {word.split('').map((ch, cIdx) => {
              const code = CODE_MAP[ch];
              const val = guesses[code] ?? '';
              const isSelected = selectedCode === code;
              const isHinted = hintedCodes.has(code);
              const isErr = errorCodes.has(code);
              const isLocked = lockedCodes.has(code);

              return (
                <button
                  key={`${wIdx}-${cIdx}`}
                  type="button"
                  onClick={() => setSelectedCode(code)}
                  className={`cp-press flex h-12 w-8 flex-col items-center justify-center rounded-lg border transition sm:w-9 ${
                    isErr
                      ? 'border-[#D6453A] bg-[#FDF0EE] text-[#B42318]'
                      : isHinted
                        ? 'border-[#E8B931] bg-[#FEF7E6] text-[#8A6100]'
                        : isSelected
                          ? 'border-2 border-brand bg-brand-soft text-ink'
                          : 'border-line bg-surface-2 text-ink hover:border-line-strong'
                  }`}
                >
                  <span className={`text-sm font-bold leading-none ${isLocked && !isHinted ? 'text-ink-2' : ''}`}>
                    {val || '\u00A0'}
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-medium leading-none text-muted">
                    {code}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <GameKeyboard
        onKey={assignLetter}
        onBackspace={clearSelected}
        usedLetters={usedLetters}
        activeLetter={guesses[selectedCode] ?? ''}
      />
    </GameShell>
  );
}
