import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Crosshair, MapPin, Star } from 'lucide-react';
import type { Adventure } from '../data/cluewalk';
import { getAdventureExtras } from '../data/adventureExtras';
import { COPY, type Lang } from '../data/i18n';
import { assetUrl } from '../lib/assets';
import { NordicMap } from './NordicMap';

interface Props {
  adventure: Adventure;
  lang: Lang;
  onBack: () => void;
  onBuy: (a: Adventure) => void;
}

export function AdventureDetailView({ adventure, lang, onBack, onBuy }: Props) {
  const t = COPY[lang];
  const [focus, setFocus] = useState<{ id: string; nonce: number } | null>(null);
  const [activeLandmarkId, setActiveLandmarkId] = useState<string | null>(
    adventure.landmarks[0]?.id ?? null,
  );

  const title = lang === 'sv' ? adventure.titleSv : adventure.titleEn;
  const story = lang === 'sv' ? adventure.storySv : adventure.storyEn;
  const diff = lang === 'sv' ? adventure.difficultySv : adventure.difficulty;
  const extras = useMemo(() => getAdventureExtras(adventure), [adventure]);
  const paragraphs = lang === 'sv' ? extras.paragraphsSv : extras.paragraphsEn;
  const highlights = lang === 'sv' ? extras.highlightsSv : extras.highlightsEn;
  const note = lang === 'sv' ? extras.noteSv : extras.noteEn;

  const landmarkMarkers = useMemo(
    () =>
      adventure.landmarks.map((lm) => ({
        id: lm.id,
        lat: lm.lat,
        lng: lm.lng,
        title: lang === 'sv' ? lm.labelSv : lm.labelEn,
        subtitle: lm.isStart
          ? lang === 'sv'
            ? 'Här börjar äventyret'
            : 'Starting point'
          : lang === 'sv'
            ? 'Riktmärke längs vägen (inga spoilers)'
            : 'Area landmark (no spoilers)',
        isStart: lm.isStart,
      })),
    [adventure.landmarks, lang],
  );

  const centerOnLandmark = (id: string) => {
    setActiveLandmarkId(id);
    setFocus((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  const statItems = [
    {
      label: lang === 'sv' ? 'Tid' : 'Duration',
      value: adventure.duration,
    },
    {
      label: lang === 'sv' ? 'Sträcka' : 'Distance',
      value: `${adventure.distanceKm} km`,
    },
    {
      label: lang === 'sv' ? 'Lagstorlek' : 'Team size',
      value: lang === 'sv' ? '2–5 spelare' : '2–5 players',
    },
    {
      label: lang === 'sv' ? 'Svårighetsgrad' : 'Difficulty',
      value: diff,
    },
  ];

  return (
    <div className="pb-24 lg:pb-16">
      {/* Full-bleed edge-to-edge Cover Hero */}
      {adventure.coverImage ? (
        <div className="relative h-[280px] w-full overflow-hidden bg-[#1a221e] sm:h-[360px]">
          <img
            src={adventure.coverImage}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-black/30 to-black/80" />
          <div className="absolute inset-0 mx-auto flex h-full max-w-5xl flex-col justify-between px-4 py-6 sm:px-6 sm:py-7">
            <div>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition hover:bg-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.backToCity}
              </button>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-ink shadow-xs backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                <span>
                  {adventure.rating} · {adventure.reviewsCount}{' '}
                  {lang === 'sv' ? 'omdömen' : 'reviews'}
                </span>
              </div>
              <h1 className="font-editorial text-3xl font-bold tracking-tight text-white drop-shadow-sm sm:text-4xl">
                {title}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-sm font-medium text-white/90">
                <MapPin className="h-4 w-4 text-white/80" />
                {adventure.city} · {adventure.neighborhood}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 sm:pt-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.backToCity}
          </button>
          <div className="mt-4">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
              <MapPin className="h-3.5 w-3.5" />
              {adventure.city} · {adventure.neighborhood}
            </span>
            <h1 className="font-editorial mt-1.5 text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
            <p className="mt-2 text-base text-ink-2">{story}</p>
          </div>
        </div>
      )}

      {/* Desktop 2-column layout matching Figma Screen 2 */}
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_336px] lg:items-start">
          {/* Left Column */}
          <div className="space-y-6">
            {/* 4-Stat Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {statItems.map((st) => (
                <div
                  key={st.label}
                  className="rounded-2xl border border-line bg-surface-2 px-4 py-3.5"
                >
                  <div className="text-[11px] font-medium text-muted">{st.label}</div>
                  <div className="mt-0.5 text-sm font-semibold text-ink">{st.value}</div>
                </div>
              ))}
            </div>

            {/* Description Card */}
            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {lang === 'sv' ? 'Beskrivning' : 'Description'}
              </h2>
              <div className="mt-3.5 space-y-3.5 text-[14.5px] leading-relaxed text-ink-2">
                {paragraphs.map((para, idx) => {
                  if (idx === 0 && para.length > 1) {
                    return (
                      <p key={idx}>
                        <span className="float-left mr-2.5 mt-1 font-editorial text-5xl font-bold leading-[0.82] text-brand">
                          {para.charAt(0)}
                        </span>
                        {para.slice(1)}
                      </p>
                    );
                  }
                  return <p key={idx}>{para}</p>;
                })}
                <p className="text-xs italic text-muted">{note}</p>
              </div>
            </section>

            {/* Highlights Card */}
            <section className="rounded-2xl border border-line bg-white p-6">
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {lang === 'sv' ? 'Höjdpunkter' : 'Highlights'}
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2.5 text-sm text-ink-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Traveler Reviews Card */}
            <section className="rounded-2xl border border-line bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {lang === 'sv' ? 'Recensioner' : 'Traveler Reviews'}
                </h2>
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  <span className="font-semibold text-ink">{adventure.rating}</span>
                  <span>
                    ({adventure.reviewsCount} {lang === 'sv' ? 'omdömen' : 'reviews'})
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {extras.reviews.map((rev, idx) => (
                  <article
                    key={`${rev.name}-${idx}`}
                    className="rounded-xl bg-surface-2 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < rev.stars ? 'fill-amber-400 text-amber-500' : 'text-line-strong'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-semibold text-ink">{rev.name}</span>
                      </div>
                      <span className="text-[11px] text-muted">{rev.date}</span>
                    </div>

                    {rev.headline && (
                      <h3 className="mt-1.5 text-xs font-bold text-ink">{rev.headline}</h3>
                    )}
                    <p className="mt-1 text-sm leading-relaxed text-ink-2">
                      {lang === 'sv' ? rev.bodySv : rev.bodyEn}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Top Teams Leaderboard Card */}
            <section className="rounded-2xl border border-line bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {lang === 'sv' ? 'Topplista' : 'Top Teams Leaderboard'}
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {lang === 'sv' ? 'Alla tider' : 'All time'}
                </span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-xs font-semibold text-muted">
                      <th className="py-2.5 pr-3">{lang === 'sv' ? 'Plats' : 'Rank'}</th>
                      <th className="px-3 py-2.5">{lang === 'sv' ? 'Lagnamn' : 'Team'}</th>
                      <th className="hidden px-3 py-2.5 sm:table-cell">{lang === 'sv' ? 'Lagledare' : 'Leader'}</th>
                      <th className="px-3 py-2.5 text-right">{lang === 'sv' ? 'Poäng' : 'Points'}</th>
                      <th className="py-2.5 pl-3 text-right">{lang === 'sv' ? 'Godkända' : 'Solved'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {extras.leaderboard.map((row) => (
                      <tr key={row.rank} className={row.rank % 2 === 1 ? 'bg-surface-2/60' : 'bg-white'}>
                        <td className="py-2.5 pr-3">
                          {row.rank <= 3 ? (
                            <img
                              src={
                                row.rank === 1
                                  ? assetUrl('/images/medal_gold_96.png')
                                  : row.rank === 2
                                    ? assetUrl('/images/medal_silver_96.png')
                                    : assetUrl('/images/medal_bronze_96.png')
                              }
                              alt={`#${row.rank}`}
                              className="h-5 w-5 object-contain"
                            />
                          ) : (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface-2 text-[11px] font-semibold text-muted">
                              {row.rank}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-xs font-semibold text-ink">{row.team}</td>
                        <td className="hidden px-3 py-2.5 text-xs text-ink-2 sm:table-cell">{row.leader}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-brand">
                          {row.points}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-xs text-ink-2">
                          {row.solved}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            {/* Booking Card */}
            <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <div className="flex items-baseline gap-1.5">
                <span className="font-editorial text-3xl font-bold text-ink">
                  {adventure.priceSek} kr
                </span>
                <span className="text-sm text-muted">
                  / {lang === 'sv' ? 'lag' : 'team'}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
                {lang === 'sv'
                  ? 'Ett köp gäller för hela gruppen (2–5 spelare).'
                  : 'One purchase covers your whole group (2–5 players).'}
              </p>

              <button
                type="button"
                onClick={() => onBuy(adventure)}
                className="cp-btn-sheen cp-press mt-4 w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover"
              >
                {t.buyNow}
              </button>

              <ul className="mt-4 space-y-2 border-t border-line pt-4">
                {t.includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-ink-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Start Location Card */}
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <NordicMap
                markers={[]}
                landmarkMarkers={landmarkMarkers}
                zone={{ lat: adventure.lat, lng: adventure.lng, radiusKm: 0.7 }}
                activeLandmarkId={activeLandmarkId}
                focus={focus}
                focusRadiusM={350}
                onFocusClear={() => setFocus(null)}
                onLandmarkClick={(id) => centerOnLandmark(id)}
                overviewLabel={t.mapOverview}
                openLabel={t.exploreWalk}
                lang={lang}
                label={title}
                fullBleed
                className="h-[240px] lg:h-[220px]"
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-ink">
                      {lang === 'sv' ? 'Startplats' : 'Start location'}
                    </div>
                    <div className="text-xs text-muted">
                      {adventure.neighborhood} · {adventure.city}
                    </div>
                  </div>
                  {adventure.landmarks[0] && (
                    <button
                      type="button"
                      onClick={() => centerOnLandmark(adventure.landmarks[0].id)}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-brand"
                    >
                      <Crosshair className="h-3 w-3 text-brand" />
                      {t.centerOnStart}
                    </button>
                  )}
                </div>

                {adventure.landmarks.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {adventure.landmarks.map((lm) => (
                      <button
                        key={lm.id}
                        type="button"
                        onClick={() => centerOnLandmark(lm.id)}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                          activeLandmarkId === lm.id
                            ? 'border-brand bg-brand-soft text-brand'
                            : 'border-line bg-white text-ink-2 hover:border-line-strong'
                        }`}
                      >
                        {lm.isStart ? '◆ ' : '◇ '}
                        {lang === 'sv' ? lm.labelSv : lm.labelEn}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div>
            <div className="text-lg font-bold text-ink">{adventure.priceSek} kr</div>
            <div className="text-xs text-muted">Per team (2–5 players) · Valid 12 months</div>
          </div>
          <button
            type="button"
            onClick={() => onBuy(adventure)}
            className="cp-btn-sheen cp-press rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover"
          >
            {t.buyNow}
          </button>
        </div>
      </div>
    </div>
  );
}
