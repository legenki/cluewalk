import { useMemo, useState, type CSSProperties } from 'react';
import { HelpCircle, MapPin, Sparkles } from 'lucide-react';
import { ADVENTURES, ALL_NORDICS_ICON, NORDIC_CITIES, type Adventure } from '../data/cluewalk';
import { adventureHref, assetUrl } from '../lib/assets';
import { COPY, type Lang } from '../data/i18n';
import { NordicMap } from './NordicMap';

interface Props {
  lang: Lang;
  onSelectCityLanding: (city: string) => void;
  onSelectAdventure: (a: Adventure) => void;
  onOpenDaily?: () => void;
  onOpenFaq?: () => void;
}

export function NordicRadarView({
  lang,
  onSelectCityLanding,
  onSelectAdventure,
  onOpenDaily,
  onOpenFaq,
}: Props) {
  const t = COPY[lang];
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [focus, setFocus] = useState<{ id: string; nonce: number } | null>(null);

  const isZoomed = cityFilter !== 'ALL' || focus !== null;
  const selectedCityObj = useMemo(
    () => (cityFilter === 'ALL' ? null : NORDIC_CITIES.find((c) => c.name === cityFilter) ?? null),
    [cityFilter],
  );

  const filtered = useMemo(
    () => (cityFilter === 'ALL' ? ADVENTURES : ADVENTURES.filter((a) => a.city === cityFilter)),
    [cityFilter],
  );

  const cityHubs = useMemo(
    () =>
      NORDIC_CITIES.filter((c) => c.count > 0).map((c) => ({
        name: c.name,
        lat: c.lat,
        lng: c.lng,
        count: c.count,
        active: cityFilter === c.name,
      })),
    [cityFilter],
  );

  const mapMarkers = useMemo(
    () =>
      filtered.map((a) => ({
        id: a.id,
        lat: a.lat,
        lng: a.lng,
        title: lang === 'sv' ? a.titleSv : a.titleEn,
        subtitle: `${a.city} · ${a.neighborhood}`,
        priceLabel: `${a.priceSek} kr`,
        featured: a.featured,
        coverImage: a.coverImage,
      })),
    [filtered, lang],
  );

  const chooseCity = (name: string) => {
    setFocus(null);
    setCityFilter((prev) => (prev === name ? 'ALL' : name));
  };

  const resetToOverview = () => {
    setFocus(null);
    setCityFilter('ALL');
  };

  return (
    <div className="pb-16">
      {/* FULL-BLEED HERO: Live OpenFreeMap bottom layer + 1:1 original Cluewalk houses & animated characters */}
      <section className="relative h-[84svh] min-h-[600px] w-full overflow-hidden border-b border-line bg-surface-2 sm:h-[86svh] sm:min-h-[660px]">
        <NordicMap
          fullBleed
          nordicWaterStyle
          hideOverviewPoints={cityFilter === 'ALL'}
          viewKey={cityFilter}
          targetCenter={selectedCityObj ? { lat: selectedCityObj.lat, lng: selectedCityObj.lng } : null}
          markers={mapMarkers}
          cityHubs={cityFilter === 'ALL' ? cityHubs : []}
          showCoverageCorridors={cityFilter === 'ALL'}
          showPricePins={cityFilter !== 'ALL'}
          showHouses
          showCharacters
          maskRevealed={isZoomed}
          fitPadding={
            cityFilter === 'ALL'
              ? { top: 135, bottom: 290, left: 28, right: 28 }
              : { top: 145, bottom: 48, left: 32, right: 32 }
          }
          activeId={focus?.id ?? null}
          focus={focus}
          focusRadiusM={500}
          onFocusClear={resetToOverview}
          onCityClick={(name) => chooseCity(name)}
          onMarkerClick={(id) => setFocus((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }))}
          onMarkerOpen={(id) => {
            const found = ADVENTURES.find((a) => a.id === id);
            if (found) onSelectAdventure(found);
          }}
          overviewLabel={t.mapOverview}
          openLabel={t.exploreWalk}
          lang={lang}
          heroAnimMode="cinematic"
          label={t.nordicsTitle}
          className="h-full w-full"
        />

        {/* Floating Top Hero Header + Scrollable City Chips */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-white/94 via-white/78 to-transparent pt-4 pb-8">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="pointer-events-auto">
              <h1 className="font-editorial text-2xl font-semibold text-ink sm:text-4xl">
                {t.nordicsTitle}
              </h1>
              <p className="mt-0.5 text-xs text-ink-2 sm:text-sm">{t.nordicsSub}</p>
            </div>

            <div className="pointer-events-auto no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1.5 pr-14 [mask-image:linear-gradient(to_right,black_0%,black_calc(100%-56px),transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,black_0%,black_calc(100%-56px),transparent_100%)]">
              <button
                type="button"
                onClick={resetToOverview}
                className={`inline-flex shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 min-w-[84px] text-[11px] font-semibold transition ${
                  !isZoomed
                    ? 'border-2 border-ink bg-white text-ink shadow-sm'
                    : 'border border-line bg-white/95 text-ink-2 shadow-2xs hover:border-ink/25 hover:text-ink'
                }`}
              >
                <img
                  src={ALL_NORDICS_ICON}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 object-contain"
                />
                <span className="whitespace-nowrap">
                  {t.allNordics} ({ADVENTURES.length})
                </span>
              </button>
              {NORDIC_CITIES.filter((c) => c.count > 0).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => chooseCity(c.name)}
                  className={`inline-flex shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-2 min-w-[84px] text-[11px] font-semibold transition ${
                    cityFilter === c.name
                      ? 'border-2 border-brand bg-white text-brand shadow-sm'
                      : 'border border-line bg-white/95 text-ink-2 shadow-2xs hover:border-ink/25 hover:text-ink'
                  }`}
                >
                  {c.icon && (
                    <img
                      src={c.icon}
                      alt=""
                      width={48}
                      height={48}
                      className="h-12 w-12 object-contain"
                    />
                  )}
                  <span className="whitespace-nowrap">
                    {c.name} ({c.count})
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Frosted Bottom Pill Bar (inspired by original Cluewalk hero) */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4 transition-all duration-500 ${
            isZoomed ? 'translate-y-6 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="pointer-events-auto no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full bg-ink/70 p-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={() => onSelectCityLanding('Stockholm')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-ink shadow-xs transition hover:bg-surface-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand" />
              <span>{lang === 'sv' ? 'Upptäck Stockholm' : 'Explore Stockholm'}</span>
            </button>
            <button
              type="button"
              onClick={() => (onOpenDaily ? onOpenDaily() : document.getElementById('walks-list')?.scrollIntoView({ behavior: 'smooth' }))}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
            >
              <span>{lang === 'sv' ? 'Dagens utmaningar' : 'Daily challenges'}</span>
            </button>
            <button
              type="button"
              onClick={() => (onOpenFaq ? onOpenFaq() : document.getElementById('walks-list')?.scrollIntoView({ behavior: 'smooth' }))}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{lang === 'sv' ? 'Hur funkar det?' : 'How it works'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filtered Walks Grid */}
      <div id="walks-list" className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((adv, idx) => {
            const title = lang === 'sv' ? adv.titleSv : adv.titleEn;
            return (
              <div
                key={adv.id}
                style={{ '--i': idx } as CSSProperties}
                className="cp-card-lift cp-stagger group flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white hover:border-line-strong"
              >
                <a
                  href={adventureHref(adv)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectAdventure(adv);
                  }}
                  className="block cursor-pointer"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#d2e6f1]">
                    {adv.coverImage ? (
                      <img
                        src={adv.coverImage}
                        alt={title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <img
                        src={assetUrl('/images/houses_faded.webp')}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-cover object-bottom opacity-80"
                      />
                    )}
                  </div>
                  <div className="p-4 pb-0">
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="inline-flex items-center gap-1 font-medium text-brand">
                        <MapPin className="h-3.5 w-3.5" />
                        {adv.city}
                      </span>
                      <span>
                        {adv.duration} · {adv.distanceKm} km
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-ink">{title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-2">
                      {lang === 'sv' ? adv.teaserSv : adv.teaserEn}
                    </p>
                  </div>
                </a>
                <div className="mx-4 mb-4 mt-3 flex items-center justify-between border-t border-line pt-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onSelectCityLanding(adv.city)}
                    className="font-medium text-muted hover:text-ink"
                  >
                    {adv.city} →
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectAdventure(adv)}
                    className="cp-press inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                  >
                    <span>{t.exploreWalk}</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
