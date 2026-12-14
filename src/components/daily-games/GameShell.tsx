import { useState, type ReactNode } from 'react';
import { ArrowLeft, Check, Copy, HelpCircle, Lightbulb, X } from 'lucide-react';

export interface GameCompletion {
  timeSec: number;
  points: number;
  hintsUsed: number;
  shareGrid: string[];
  subtitle?: string;
}

export function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface GameShellProps {
  title: string;
  issue: string;
  metaText: string;
  rules: string[];
  onBack: () => void;
  onHint?: () => void;
  dockLeft?: ReactNode;
  dockRight?: ReactNode;
  children: ReactNode;
}

export function GameShell({
  title,
  issue,
  metaText,
  rules,
  onBack,
  onHint,
  dockLeft,
  dockRight,
  children,
}: GameShellProps) {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col bg-surface-2">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onBack}
              className="cp-press inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted transition hover:bg-surface-2 hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Daily Challenges</span>
            </button>
            <span className="h-4 w-px bg-line" aria-hidden="true" />
            <h1 className="font-editorial truncate text-base font-bold text-ink sm:text-lg">{title}</h1>
            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-muted">
              {issue}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="font-mono text-xs font-semibold tabular-nums text-ink-2 sm:mr-1">
              {metaText}
            </span>
            <button
              type="button"
              onClick={() => setShowRules((v) => !v)}
              aria-label="How to play"
              className={`cp-press grid h-8 w-8 place-items-center rounded-full border transition ${
                showRules
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line bg-surface-2 text-ink hover:border-line-strong'
              }`}
            >
              <HelpCircle className="h-4 w-4" />
            </button>
            {onHint && (
              <button
                type="button"
                onClick={onHint}
                aria-label="Hint"
                className="cp-press grid h-8 w-8 place-items-center rounded-full border border-line bg-surface-2 text-amber-600 transition hover:border-amber-300 hover:bg-[#FEF7E6]"
              >
                <Lightbulb className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {showRules && (
          <div className="border-t border-line bg-surface-2/80 px-4 py-3">
            <div className="mx-auto flex max-w-4xl items-start justify-between gap-4">
              <ul className="space-y-1 text-xs text-ink-2">
                {rules.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                className="rounded-lg p-1 text-muted hover:bg-white hover:text-ink"
                aria-label="Close rules"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Center Stage */}
      <div className="flex-1 px-3 py-5 sm:px-6 sm:py-8">
        <div className="mx-auto flex max-w-[680px] flex-col items-center rounded-[20px] border border-line bg-white p-4 shadow-sm sm:p-7">
          {children}
        </div>
      </div>

      {/* Bottom Action Dock */}
      <div className="sticky bottom-0 z-20 border-t border-line bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-7">
          <div className="flex flex-wrap items-center gap-2">{dockLeft}</div>
          <div className="flex items-center gap-2">{dockRight}</div>
        </div>
      </div>
    </div>
  );
}

interface GameKeyboardProps {
  onKey: (letter: string) => void;
  onBackspace: () => void;
  usedLetters?: string[];
  activeLetter?: string;
}

const KB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];

export function GameKeyboard({
  onKey,
  onBackspace,
  usedLetters = [],
  activeLetter = '',
}: GameKeyboardProps) {
  return (
    <div className="mt-5 flex w-full flex-col items-center gap-1.5 select-none">
      {KB_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="flex w-full justify-center gap-1 sm:gap-1.5">
          {row.map((ch) => {
            const isBack = ch === '⌫';
            const isActive = !isBack && ch === activeLetter;
            const isUsed = !isBack && usedLetters.includes(ch);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => (isBack ? onBackspace() : onKey(ch))}
                className={`cp-press grid h-10 place-items-center rounded-lg text-xs font-bold transition sm:h-10 ${
                  isBack ? 'w-11 sm:w-12' : 'w-8 sm:w-9'
                } ${
                  isActive
                    ? 'bg-brand text-white'
                    : isUsed
                      ? 'bg-line text-muted hover:bg-line-strong'
                      : 'bg-surface-2 text-ink hover:bg-line'
                }`}
              >
                {ch}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

interface GameResultModalProps {
  gameTitle: string;
  issue: string;
  completion: GameCompletion;
  streakDays: number;
  nextGameTitle: string;
  onNextGame: () => void;
  onClose: () => void;
}

export function GameResultModal({
  gameTitle,
  issue,
  completion,
  streakDays,
  nextGameTitle,
  onNextGame,
  onClose,
}: GameResultModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const emojiRows = completion.shareGrid
      .map((row) =>
        row
          .split('')
          .map((c) => (c === 'G' ? '🟩' : c === 'Y' ? '🟨' : '⬛'))
          .join(''),
      )
      .join('\n');
    const text = `Cluewalk · ${gameTitle} ${issue}\n⏱ ${formatClock(completion.timeSec)} · +${completion.points} pts · 🔥 ${streakDays}d\n\n${emojiRows}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-[2px]">
      <div className="cp-page-enter relative flex w-full max-w-[440px] flex-col items-center rounded-[20px] border border-line bg-white p-7 text-center shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white">
          <Check className="h-5 w-5" strokeWidth={2.5} />
        </div>

        <h2 className="font-editorial mt-3 text-2xl font-bold text-ink">
          {gameTitle} {issue}
        </h2>
        <p className="mt-1 text-xs font-medium text-brand">
          {completion.subtitle ??
            (completion.hintsUsed === 0
              ? 'Solved without hints!'
              : `Solved with ${completion.hintsUsed} hint${completion.hintsUsed > 1 ? 's' : ''}`)}
        </p>

        {/* 3 Stat Tiles */}
        <div className="mt-5 grid w-full grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-surface-2 px-3 py-2.5">
            <div className="font-mono text-sm font-bold tabular-nums text-ink">
              {formatClock(completion.timeSec)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-muted">Time</div>
          </div>
          <div className="rounded-xl bg-surface-2 px-3 py-2.5">
            <div className="text-sm font-bold text-ink">+{completion.points} pts</div>
            <div className="mt-0.5 text-[11px] font-medium text-muted">Score</div>
          </div>
          <div className="rounded-xl border border-brand bg-brand-soft px-3 py-2.5">
            <div className="text-sm font-bold text-brand">{streakDays} days</div>
            <div className="mt-0.5 text-[11px] font-medium text-muted">Streak</div>
          </div>
        </div>

        {/* Shareable Grid Preview */}
        <div className="mt-5 flex flex-col gap-1 rounded-xl bg-surface-2 px-4 py-3">
          {completion.shareGrid.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1">
              {row.split('').map((cell, cIdx) => (
                <span
                  key={cIdx}
                  className={`h-4 w-4 rounded-[3px] ${
                    cell === 'G'
                      ? 'bg-brand'
                      : cell === 'Y'
                        ? 'bg-[#E8B931]'
                        : 'bg-ink'
                  }`}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="cp-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white transition hover:bg-brand-hover"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied to clipboard!' : 'Copy result'}</span>
          </button>
          <button
            type="button"
            onClick={onNextGame}
            className="cp-press h-11 w-full rounded-xl border border-line bg-surface-2 text-sm font-semibold text-ink transition hover:bg-line"
          >
            Next puzzle: {nextGameTitle} →
          </button>
        </div>
      </div>
    </div>
  );
}
