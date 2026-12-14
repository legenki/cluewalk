import { useState, type CSSProperties } from 'react';
import { ArrowRight, CheckCircle2, Flame, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import type { Lang } from '../data/i18n';
import { GameIcon, type DailyGameId } from './daily-games/GameIcons';
import { GameResultModal, formatClock, type GameCompletion } from './daily-games/GameShell';
import { RicochetRobotsGame } from './daily-games/RicochetRobotsGame';
import { CrackTheCodeGame } from './daily-games/CrackTheCodeGame';
import { WordFinderGame } from './daily-games/WordFinderGame';
import { AnagramGame } from './daily-games/AnagramGame';
import { MiniCrosswordGame } from './daily-games/MiniCrosswordGame';

interface Props {
  lang: Lang;
  onExploreWalks: () => void;
}

interface GameMeta {
  id: DailyGameId;
  nameEn: string;
  nameSv: string;
  descEn: string;
  descSv: string;
}

const DAILY_GAMES: GameMeta[] = [
  {
    id: 'robots',
    nameEn: 'Ricochet Robots',
    nameSv: 'Robotarna',
    descEn: 'Slide robots across a grid using walls to reach the target in the fewest moves.',
    descSv: 'Flytta robotar över spelbrädet med hjälp av väggar på så få drag som möjligt.',
  },
  {
    id: 'cipher',
    nameEn: 'Crack the Code',
    nameSv: 'Lös koden',
    descEn: 'Decode hidden quotes and historical phrases with smart letter-substitution logic.',
    descSv: 'Knäck dolda citat och ledtrådar genom smart bokstavssubstitution.',
  },
  {
    id: 'wordfinder',
    nameEn: 'Word Finder',
    nameSv: 'Hitta orden',
    descEn: 'Spot themed Nordic words woven through a compact letter grid.',
    descSv: 'Hitta gömda ord med nordiskt tema i ett kompakt bokstavsrutnät.',
  },
  {
    id: 'anagram',
    nameEn: 'Anagram',
    nameSv: 'Anagram',
    descEn: 'Rearrange scrambled letters to reveal a famous landmark or street name.',
    descSv: 'Kasta om bokstäverna för att avslöja ett känt torg eller landmärke.',
  },
  {
    id: 'crossword',
    nameEn: 'Mini Crossword',
    nameSv: 'Minikorsord',
    descEn: 'A crisp 5-minute word puzzle to sharpen your logic before heading outdoors.',
    descSv: 'Ett rappt fem-minuterspussel som värmer upp hjärnan inför stadspromenaden.',
  },
];

const STORAGE_KEY = 'cluewalk_daily_v1';

interface SavedDailyState {
  streak: number;
  solved: Partial<Record<DailyGameId, { timeSec: number; points: number }>>;
}

function loadDailyState(): SavedDailyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { streak: 12, solved: {} };
    const parsed = JSON.parse(raw) as SavedDailyState;
    return {
      streak: typeof parsed.streak === 'number' ? parsed.streak : 12,
      solved: parsed.solved ?? {},
    };
  } catch {
    return { streak: 12, solved: {} };
  }
}

function saveDailyState(state: SavedDailyState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function DailyChallengesView({ lang, onExploreWalks }: Props) {
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [activeGame, setActiveGame] = useState<DailyGameId | null>(null);
  const [completion, setCompletion] = useState<GameCompletion | null>(null);
  const [dailyState, setDailyState] = useState<SavedDailyState>(() => loadDailyState());

  const normalized = answer.trim().toUpperCase().replace(/\s+/g, ' ');
  const solved = normalized === 'GAMLA STAN';

  const handleCompleteGame = (id: DailyGameId, result: GameCompletion) => {
    setCompletion(result);
    setDailyState((prev) => {
      const alreadySolvedToday = Object.keys(prev.solved).length > 0;
      const next: SavedDailyState = {
        streak: alreadySolvedToday ? prev.streak : prev.streak + 1,
        solved: {
          ...prev.solved,
          [id]: { timeSec: result.timeSec, points: result.points },
        },
      };
      saveDailyState(next);
      return next;
    });
  };

  if (activeGame) {
    const idx = DAILY_GAMES.findIndex((g) => g.id === activeGame);
    const currentMeta = DAILY_GAMES[idx];
    const nextMeta = DAILY_GAMES[(idx + 1) % DAILY_GAMES.length];
    const gameTitle = lang === 'sv' ? currentMeta.nameSv : currentMeta.nameEn;
    const nextGameTitle = lang === 'sv' ? nextMeta.nameSv : nextMeta.nameEn;

    const closeGame = () => {
      setCompletion(null);
      setActiveGame(null);
    };

    const goNextGame = () => {
      setCompletion(null);
      setActiveGame(nextMeta.id);
    };

    return (
      <>
        {activeGame === 'robots' && (
          <RicochetRobotsGame
            onBack={closeGame}
            onComplete={(res) => handleCompleteGame('robots', res)}
          />
        )}
        {activeGame === 'cipher' && (
          <CrackTheCodeGame
            onBack={closeGame}
            onComplete={(res) => handleCompleteGame('cipher', res)}
          />
        )}
        {activeGame === 'wordfinder' && (
          <WordFinderGame
            onBack={closeGame}
            onComplete={(res) => handleCompleteGame('wordfinder', res)}
          />
        )}
        {activeGame === 'anagram' && (
          <AnagramGame
            onBack={closeGame}
            onComplete={(res) => handleCompleteGame('anagram', res)}
          />
        )}
        {activeGame === 'crossword' && (
          <MiniCrosswordGame
            onBack={closeGame}
            onComplete={(res) => handleCompleteGame('crossword', res)}
          />
        )}

        {completion && (
          <GameResultModal
            gameTitle={gameTitle}
            issue="#142"
            completion={completion}
            streakDays={dailyState.streak}
            nextGameTitle={nextGameTitle}
            onNextGame={goNextGame}
            onClose={() => setCompletion(null)}
          />
        )}
      </>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span>{lang === 'sv' ? 'Gratis varje dag' : 'Free daily brain warm-ups'}</span>
          </div>
          <h1 className="font-editorial mt-4 text-3xl font-semibold text-ink sm:text-5xl">
            {lang === 'sv' ? 'Dagens utmaningar' : 'Daily Challenges'}
          </h1>
          <p className="mt-3 text-base text-ink-2 sm:text-lg">
            {lang === 'sv'
              ? 'På Cluewalk kan du spela korta, smarta miniutmaningar varje dag — helt gratis. Välj ett spel nedan för att börja.'
              : 'Play short, clever mini-puzzles every day for free — pick any of the 5 daily games below to launch it right away.'}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand-soft px-4 py-2 text-xs font-bold text-brand">
          <Flame className="h-4 w-4" />
          <span>
            {dailyState.streak} {lang === 'sv' ? 'dagars streak' : 'day streak'}
          </span>
        </div>
      </section>

      {/* 5 Unified Playable Game Cards */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DAILY_GAMES.map((g) => {
          const record = dailyState.solved[g.id];
          const title = lang === 'sv' ? g.nameSv : g.nameEn;
          const desc = lang === 'sv' ? g.descSv : g.descEn;

          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className="cp-press group flex items-start gap-3.5 rounded-2xl border border-line bg-white p-5 text-left transition hover:border-brand/50 hover:shadow-sm"
            >
              <GameIcon id={g.id} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-[15px] font-bold text-ink">{title}</h3>
                  {record ? (
                    <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand">
                      ✓ {formatClock(record.timeSec)}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                      {lang === 'sv' ? 'Ny idag' : 'New today'}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{desc}</p>
                <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand opacity-80 transition group-hover:opacity-100">
                  <span>{record ? (lang === 'sv' ? 'Spela igen' : 'Play again') : lang === 'sv' ? 'Spela nu' : 'Play now'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Quick 15-second Inline Warm-Up */}
      <section className="mt-8 rounded-3xl border border-line bg-surface-2 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            {lang === 'sv' ? 'Prova dagens snabbgåta' : 'Quick 15-second warm-up'}
          </span>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 hover:text-ink"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
            <span>{lang === 'sv' ? 'Behöver du en ledtråd?' : 'Need a hint?'}</span>
          </button>
        </div>

        <h2 className="font-editorial mt-4 text-xl font-semibold text-ink sm:text-2xl">
          {lang === 'sv'
            ? 'Avkoda Stockholms äldsta stadsdel:'
            : 'Unscramble Stockholm’s oldest neighborhood:'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {['A', 'M', 'G', 'A', 'L', '·', 'N', 'T', 'A', 'S'].map((ch, idx) =>
            ch === '·' ? (
              <span
                key={idx}
                className="grid h-10 w-6 place-items-center font-mono text-base font-bold text-muted"
              >
                ·
              </span>
            ) : (
              <button
                key={idx}
                type="button"
                style={{ '--i': idx } as CSSProperties}
                onClick={() => {
                  if (solved) return;
                  setAnswer((prev) => {
                    const needsSpace = prev.length === 5 && !prev.endsWith(' ');
                    return `${prev}${needsSpace ? ' ' : ''}${ch}`;
                  });
                }}
                className={`cp-press grid h-10 w-10 place-items-center rounded-xl border font-mono text-base font-bold shadow-2xs ${
                  solved
                    ? 'cp-solved-wave border-brand bg-brand text-white'
                    : 'border-line-strong bg-white text-ink hover:border-brand hover:bg-brand-soft'
                }`}
              >
                {ch}
              </button>
            ),
          )}
        </div>

        {showHint && (
          <p className="cp-page-enter mt-3 text-xs text-ink-2">
            {lang === 'sv'
              ? 'Ledtråd: Två ord (5 + 4 bokstäver) — där vår klassiska runda "Turistens klagan" börjar!'
              : 'Hint: Two words (5 + 4 letters) — where our classic "The Tourist’s Lament" walk begins!'}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex w-full max-w-xs items-center gap-1.5">
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={lang === 'sv' ? 'Skriv eller tryck på brickorna…' : 'Type or tap tiles…'}
              className="w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
            {answer.length > 0 && (
              <button
                type="button"
                onClick={() => setAnswer('')}
                aria-label="Reset answer"
                className="cp-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line-strong bg-white text-muted hover:text-ink"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
          {solved && (
            <div className="cp-check-pop inline-flex items-center gap-2 rounded-xl bg-brand-soft px-3.5 py-2 text-xs font-semibold text-brand">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {lang === 'sv'
                  ? 'Rätt! Redo för ett riktigt äventyr i Gamla Stan?'
                  : 'Spot on! Ready to explore Gamla Stan for real?'}
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={onExploreWalks}
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          {lang === 'sv' ? 'Utforska våra stadsvandringar →' : 'Explore outdoor city walks →'}
        </button>
      </div>
    </div>
  );
}
