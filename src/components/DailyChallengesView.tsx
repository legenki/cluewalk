import { useState, type CSSProperties } from 'react';
import { CheckCircle2, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import type { Lang } from '../data/i18n';
import { assetUrl } from '../lib/assets';

interface Props {
  lang: Lang;
  onExploreWalks: () => void;
}

const DAILY_GAMES = [
  {
    id: 'robots',
    icon: assetUrl('/images/dc_icon_ricochet_robot.webp'),
    nameEn: 'Ricochet Robots',
    nameSv: 'Robotarna',
    descEn: 'Slide robots across a grid using walls to reach the target in the fewest moves.',
    descSv: 'Flytta robotar över spelbrädet med hjälp av väggar på så få drag som möjligt.',
  },
  {
    id: 'cipher',
    icon: assetUrl('/images/dc_icon_substitution_cipher.webp'),
    nameEn: 'Crack the Code',
    nameSv: 'Lös koden',
    descEn: 'Decode hidden quotes and historical phrases with smart letter-substitution logic.',
    descSv: 'Knäck dolda citat och ledtrådar genom smart bokstavssubstitution.',
  },
  {
    id: 'wordfinder',
    icon: assetUrl('/images/dc_icon_word_finder.webp'),
    nameEn: 'Word Finder',
    nameSv: 'Hitta orden',
    descEn: 'Spot themed Nordic words woven through a compact letter grid.',
    descSv: 'Hitta gömda ord med nordiskt tema i ett kompakt bokstavsrutnät.',
  },
  {
    id: 'anagram',
    icon: assetUrl('/images/dc_icon_anagram.webp'),
    nameEn: 'Anagram',
    nameSv: 'Anagram',
    descEn: 'Rearrange scrambled letters to reveal a famous landmark or street name.',
    descSv: 'Kasta om bokstäverna för att avslöja ett känt torg eller landmärke.',
  },
  {
    id: 'crossword',
    icon: assetUrl('/images/dc_icon_crossword.webp'),
    nameEn: 'Mini Crossword',
    nameSv: 'Minikorsord',
    descEn: 'A crisp 5-minute word puzzle to sharpen your logic before heading outdoors.',
    descSv: 'Ett rappt fem-minuterspussel som värmer upp hjärnan inför stadspromenaden.',
  },
];

export function DailyChallengesView({ lang, onExploreWalks }: Props) {
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const normalized = answer.trim().toUpperCase().replace(/\s+/g, ' ');
  const solved = normalized === 'GAMLA STAN';

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <section className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          <span>{lang === 'sv' ? 'Gratis varje dag' : 'Free daily brain warm-ups'}</span>
        </div>
        <h1 className="font-editorial mt-4 text-3xl font-semibold text-ink sm:text-5xl">
          {lang === 'sv' ? 'Dagens utmaningar' : 'Daily Challenges'}
        </h1>
        <p className="mt-3 text-base text-ink-2 sm:text-lg">
          {lang === 'sv'
            ? 'På Cluewalk kan du spela korta, smarta miniutmaningar varje dag — helt gratis. De ger en försmak av de logiska och språkliga pussel som kännetecknar våra stadsvandringar.'
            : 'Play short, clever mini-puzzles every day for free — a quick taste of the logic and wordcraft woven into our outdoor city adventures.'}
        </p>
      </section>

      {/* Playable Warm-Up Preview */}
      <section className="mt-8 rounded-3xl border border-line bg-surface-2 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            {lang === 'sv' ? 'Prova dagens snabbgåta' : 'Try today’s 15-second warm-up'}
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

      {/* 5 Daily Challenge Types */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DAILY_GAMES.map((g) => (
          <div key={g.id} className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5">
            <img
              src={g.icon}
              alt={lang === 'sv' ? g.nameSv : g.nameEn}
              className="h-14 w-14 shrink-0 rounded-2xl border border-line object-cover"
            />
            <div>
              <h3 className="text-base font-semibold text-ink">
                {lang === 'sv' ? g.nameSv : g.nameEn}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                {lang === 'sv' ? g.descSv : g.descEn}
              </p>
            </div>
          </div>
        ))}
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
