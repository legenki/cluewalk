import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Crosshair, MapPin, Route, Star, Users } from 'lucide-react';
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

  return (
    <div className="pb-24 sm:pb-16">
      {/* Full-bleed page cover */}
      {adventure.coverImage ? (
        <div className="relative h-[260px] w-full overflow-hidden bg-[#d2e6f1] sm:h-[380px]">
          <img
            src={adventure.coverImage}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/30 to-transparent" />
          <div className="absolute inset-x-0 top-4 mx-auto max-w-4xl px-4 sm:px-6">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur-md transition hover:bg-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.backToCity}
            </button>
          </div>
        </div>
      ) : null}

      <div className={`mx-auto max-w-4xl px-4 sm:px-6 ${adventure.coverImage ? 'pt-3 sm:pt-4' : 'pt-6 sm:pt-8'}`}>
        {!adventure.coverImage && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.backToCity}
          </button>
        )}

        <div className={adventure.coverImage ? '' : 'mt-4'}>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
            <MapPin className="h-3.5 w-3.5" />
            {adventure.city} · {adventure.neighborhood}
          </span>
          <h1 className="font-editorial mt-1.5 text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2.5 text-base text-ink-2">{story}</p>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-ink-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5">
              <Clock className="h-3.5 w-3.5 text-brand" />
              {adventure.duration}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5">
              <Route className="h-3.5 w-3.5 text-brand" />
              {adventure.distanceKm} km
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5">
              <Users className="h-3.5 w-3.5 text-brand" />
              2–5 players
            </span>
            <span className="rounded-full border border-line bg-surface-2 px-3 py-1.5">{diff}</span>
          </div>
        </div>

      {/* Starting Zone Map with Diamonds */}
      <section className="mt-6">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{t.startArea}</h2>
          {adventure.landmarks[0] && (
            <button
              type="button"
              onClick={() => centerOnLandmark(adventure.landmarks[0].id)}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink hover:border-brand"
            >
              <Crosshair className="h-3.5 w-3.5 text-brand" />
              {t.centerOnStart}
            </button>
          )}
        </div>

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
          className="h-[340px] sm:h-[420px]"
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          {adventure.landmarks.map((lm) => (
            <button
              key={lm.id}
              type="button"
              onClick={() => centerOnLandmark(lm.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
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
      </section>

      {/* Included */}
      <section className="mt-8 rounded-2xl border border-line bg-surface-2 p-5">
        <h2 className="text-base font-semibold text-ink">{t.includedTitle}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {t.includedItems.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-ink-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Description (Beskrivning) with editorial drop-cap */}
      <section className="mt-8 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          {lang === 'sv' ? 'Beskrivning' : 'Description'}
        </h2>
        <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-ink-2">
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
          <p className="italic text-muted">{note}</p>
        </div>
      </section>

      {/* Highlights (Höjdpunkter) */}
      <section className="mt-6 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          {lang === 'sv' ? 'Höjdpunkter' : 'Highlights'}
        </h2>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {highlights.map((hl) => (
            <li key={hl} className="flex items-start gap-2 text-sm text-ink-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>{hl}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Reviews (Recensioner) */}
      <section className="mt-6 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            {lang === 'sv' ? 'Recensioner' : 'Reviews'}
          </h2>
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <div className="flex items-center gap-0.5 text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(adventure.rating) ? 'fill-amber-400 text-amber-500' : 'text-line-strong'
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold text-ink">{adventure.rating}</span>
            <span>
              ({adventure.reviewsCount} {lang === 'sv' ? 'omdömen' : 'reviews'})
            </span>
          </div>
        </div>

        <div className="mt-5 divide-y divide-line">
          {extras.reviews.map((rev, idx) => (
            <article key={`${rev.name}-${idx}`} className="py-5 first:pt-0 last:pb-0">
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
                <span className="text-sm font-semibold text-ink">{rev.name}</span>
              </div>
              <div className="mt-0.5 text-xs text-muted">
                {lang === 'sv' ? 'Genomförd' : 'Completed'}: {rev.date}
              </div>

              {rev.headline && (
                <h3 className="mt-2 text-sm font-bold text-ink">{rev.headline}</h3>
              )}
              <p className="mt-1 text-sm leading-relaxed text-ink-2">
                {lang === 'sv' ? rev.bodySv : rev.bodyEn}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-medium text-ink-2">
                  {lang === 'sv' ? 'Kul' : 'Fun'}: {rev.fun}/5
                </span>
                <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-medium text-ink-2">
                  {lang === 'sv' ? 'Svårighet' : 'Difficulty'}: {rev.difficulty}/5
                </span>
                {rev.recommends && (
                  <span className="rounded-full border border-brand/40 bg-brand-soft px-2.5 py-0.5 font-medium text-brand">
                    {lang === 'sv' ? 'Rekommenderar' : 'Recommends'}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Leaderboard (Topplista) */}
      <section className="mt-8">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          {lang === 'sv' ? 'Topplista' : 'Leaderboard'}
        </h2>
        <div className="mt-3 overflow-hidden rounded-3xl border border-line bg-white">
          <div className="border-b border-line px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-muted">
            {lang === 'sv' ? 'Alla tider' : 'All time'}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold text-muted">
                  <th className="px-5 py-3">{lang === 'sv' ? 'Plats' : 'Rank'}</th>
                  <th className="px-3 py-3">{lang === 'sv' ? 'Lagnamn' : 'Team'}</th>
                  <th className="hidden px-3 py-3 sm:table-cell">{lang === 'sv' ? 'Lagledare' : 'Leader'}</th>
                  <th className="px-3 py-3 text-right">{lang === 'sv' ? 'Poäng' : 'Points'}</th>
                  <th className="px-5 py-3 text-right">{lang === 'sv' ? 'Godkända' : 'Solved'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {extras.leaderboard.map((row) => (
                  <tr key={row.rank} className={row.rank % 2 === 1 ? 'bg-surface-2/60' : 'bg-white'}>
                    <td className="px-5 py-2.5">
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
                          className="h-6 w-6 object-contain"
                        />
                      ) : (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-muted">
                          {row.rank}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-ink">{row.team}</td>
                    <td className="hidden px-3 py-2.5 text-ink-2 sm:table-cell">{row.leader}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-ink">
                      {row.points}
                    </td>
                    <td className="px-5 py-2.5 text-right font-mono text-xs text-ink-2">
                      {row.solved}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Sticky Mobile / Desktop Purchase Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:static sm:mt-6 sm:rounded-2xl sm:border sm:p-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div>
            <div className="text-lg font-bold text-ink">{adventure.priceSek} kr</div>
            <div className="text-xs text-muted">Per team (2–5 players) · Valid 12 months</div>
          </div>
          <button
            type="button"
            onClick={() => onBuy(adventure)}
            className="cp-btn-sheen cp-press rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover"
          >
            {t.buyNow}
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
