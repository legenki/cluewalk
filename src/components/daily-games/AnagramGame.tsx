import { useCallback, useEffect, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { GameShell, formatClock, type GameCompletion } from './GameShell';

const TARGET = 'STORTORGET';
const INITIAL_BANK = ['O', 'S', 'R', 'T', 'G', 'O', 'E', 'R', 'T', 'T'];

interface Props {
  onBack: () => void;
  onComplete: (result: GameCompletion) => void;
}

export function AnagramGame({ onBack, onComplete }: Props) {
  const [bank, setBank] = useState<string[]>(INITIAL_BANK);
  // Each slot holds the index into `bank`, or null if empty
  const [slots, setSlots] = useState<(number | null)[]>(() =>
    Array.from({ length: TARGET.length }, () => null),
  );
  const [lockedSlots, setLockedSlots] = useState<Set<number>>(new Set());
  const [errorFlash, setErrorFlash] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    if (solved) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [solved]);

  const usedBankIndices = new Set(slots.filter((v): v is number => v !== null));

  const placeBankIndex = useCallback(
    (bankIdx: number) => {
      if (solved || usedBankIndices.has(bankIdx)) return;
      const openIdx = slots.findIndex((v) => v === null);
      if (openIdx === -1) return;
      setErrorFlash(false);
      setSlots((prev) => {
        const next = [...prev];
        next[openIdx] = bankIdx;
        return next;
      });
    },
    [slots, solved, usedBankIndices],
  );

  const removeSlot = useCallback(
    (slotIdx: number) => {
      if (solved || lockedSlots.has(slotIdx) || slots[slotIdx] === null) return;
      setErrorFlash(false);
      setSlots((prev) => {
        const next = [...prev];
        next[slotIdx] = null;
        return next;
      });
    },
    [lockedSlots, slots, solved],
  );

  const handleBackspace = useCallback(() => {
    if (solved) return;
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i] !== null && !lockedSlots.has(i)) {
        removeSlot(i);
        break;
      }
    }
  }, [lockedSlots, removeSlot, slots, solved]);

  const handleSubmit = useCallback(() => {
    if (solved) return;
    const guess = slots.map((idx) => (idx === null ? '' : bank[idx])).join('');
    if (guess === TARGET) {
      setSolved(true);
      onComplete({
        timeSec: seconds,
        points: Math.max(25, 50 - hintsUsed * 8),
        hintsUsed,
        subtitle: 'Landmark revealed: STORTORGET',
        shareGrid: ['GGGGG', 'GGGGG'],
      });
    } else {
      setErrorFlash(true);
      window.setTimeout(() => setErrorFlash(false), 600);
    }
  }, [bank, hintsUsed, onComplete, seconds, slots, solved]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || solved) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        const ch = e.key.toUpperCase();
        const availIdx = bank.findIndex((b, idx) => b === ch && !usedBankIndices.has(idx));
        if (availIdx !== -1) {
          e.preventDefault();
          placeBankIndex(availIdx);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bank, handleBackspace, handleSubmit, placeBankIndex, solved, usedBankIndices]);

  const handleShuffle = () => {
    if (solved) return;
    // Shuffle only unplaced letters
    const unplacedIndices = bank
      .map((_, i) => i)
      .filter((i) => !usedBankIndices.has(i));
    const letters = unplacedIndices.map((i) => bank[i]);
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    setBank((prev) => {
      const next = [...prev];
      unplacedIndices.forEach((bankIdx, k) => {
        next[bankIdx] = letters[k];
      });
      return next;
    });
  };

  const handleClear = () => {
    if (solved) return;
    setErrorFlash(false);
    setSlots((prev) => prev.map((v, idx) => (lockedSlots.has(idx) ? v : null)));
  };

  const handleHint = () => {
    if (solved) return;
    const targetIdx = slots.findIndex(
      (bankIdx, sIdx) => bankIdx === null || bank[bankIdx] !== TARGET[sIdx],
    );
    if (targetIdx === -1) return;
    const neededChar = TARGET[targetIdx];

    // Find an unused bank tile with neededChar, or steal from a non-locked wrong slot
    let candidateBankIdx = bank.findIndex(
      (ch, idx) => ch === neededChar && !usedBankIndices.has(idx),
    );
    const nextSlots = [...slots];
    if (candidateBankIdx === -1) {
      const stealSlot = nextSlots.findIndex(
        (bIdx, sIdx) =>
          bIdx !== null && !lockedSlots.has(sIdx) && bank[bIdx] === neededChar && sIdx !== targetIdx,
      );
      if (stealSlot === -1) return;
      candidateBankIdx = nextSlots[stealSlot]!;
      nextSlots[stealSlot] = null;
    }
    nextSlots[targetIdx] = candidateBankIdx;
    setSlots(nextSlots);
    setLockedSlots((prev) => new Set(prev).add(targetIdx));
    setHintsUsed((h) => h + 1);
    setErrorFlash(false);
  };

  return (
    <GameShell
      title="Anagram"
      issue="#142"
      metaText={`${formatClock(seconds)} · Landmark`}
      rules={[
        'Tap letters from the bottom bank (or type on your keyboard) to fill the answer slots.',
        'Tap any placed letter to return it to the bank.',
        'Tap Submit once all 10 letters are in the right order.',
      ]}
      onBack={onBack}
      onHint={handleHint}
      dockLeft={
        <>
          <button
            type="button"
            onClick={handleShuffle}
            className="cp-press inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="cp-press rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-line"
          >
            Clear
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
          onClick={handleSubmit}
          className="cp-press rounded-full bg-brand px-5 py-2 text-xs font-bold text-white transition hover:bg-brand-hover"
        >
          Submit
        </button>
      }
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-surface-2 px-3.5 py-1.5 text-xs">
        <span className="font-bold text-brand">Hint:</span>
        <span className="font-medium text-ink-2">Famous cobblestone square in Gamla Stan</span>
      </div>

      {/* Answer Slots */}
      <div className="mt-6 flex flex-wrap justify-center gap-1.5 sm:gap-2">
        {slots.map((bankIdx, sIdx) => {
          const ch = bankIdx === null ? '' : bank[bankIdx];
          const isLocked = lockedSlots.has(sIdx);
          return (
            <button
              key={sIdx}
              type="button"
              onClick={() => removeSlot(sIdx)}
              className={`cp-press grid h-12 w-9 place-items-center rounded-[10px] border text-lg font-bold transition sm:h-[52px] sm:w-11 ${
                errorFlash
                  ? 'border-[#D6453A] bg-[#FDF0EE] text-[#B42318]'
                  : isLocked
                    ? 'border-[#E8B931] bg-[#FEF7E6] text-[#8A6100]'
                    : ch
                      ? 'border-2 border-brand bg-brand-soft text-ink'
                      : 'border-line bg-surface-2 text-ink'
              }`}
            >
              {ch || '\u00A0'}
            </button>
          );
        })}
      </div>

      {/* Scrambled Letter Bank */}
      <div className="mt-6 flex flex-col items-center gap-2.5">
        <p className="text-[11px] font-medium text-muted">Tap letters to place them in order</p>
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {bank.map((ch, idx) => {
            const isUsed = usedBankIndices.has(idx);
            return (
              <button
                key={idx}
                type="button"
                disabled={isUsed}
                onClick={() => placeBankIndex(idx)}
                className={`cp-press grid h-11 w-9 place-items-center rounded-[10px] border text-base font-bold transition sm:h-12 sm:w-11 ${
                  isUsed
                    ? 'cursor-default border-line bg-surface-2 text-line'
                    : 'border-ink-2 bg-white text-ink shadow-2xs hover:border-brand hover:bg-brand-soft'
                }`}
              >
                {ch}
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
