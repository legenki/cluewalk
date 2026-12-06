import { useMemo, useState, type CSSProperties } from 'react';
import { adventureHref, assetUrl } from '../lib/assets';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Phone,
  Route,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { Adventure } from '../data/cluewalk';
import { COPY, type Lang } from '../data/i18n';
import { NordicMap } from './NordicMap';

interface Props {
  city: string;
  adventures: Adventure[];
  lang: Lang;
  onSelectAdventure: (a: Adventure) => void;
  onBuyAdventure: (a: Adventure) => void;
  onOpenNordics: () => void;
}

const REVIEWS = [
  {
    name: 'Maja & Erik',
    city: 'Stockholm',
    quoteEn: 'We walked Gamla Stan on a Sunday afternoon and noticed courtyards we had walked past for years.',
    quoteSv: 'Vi gick i Gamla Stan en söndagseftermiddag och upptäckte innergårdar vi gått förbi i åratal.',
  },
  {
    name: 'Jonas L.',
    city: 'Södermalm',
    quoteEn: 'Loved that we could pause for coffee halfway through without any timer stressing us out.',
    quoteSv: 'Skönt att kunna ta en fika halvvägs utan någon stressande timer.',
  },
  {
    name: 'Sofia K.',
    city: 'Göteborg',
    quoteEn: 'Zero app hassle — opened the link in Safari and our group of 4 was playing in 30 seconds.',
    quoteSv: 'Inget appkrångel — öppnade länken i Safari och vårt gäng på fyra var igång på 30 sekunder.',
  },
];

export function CityLandingView({
  city,
  adventures,
  lang,
  onSelectAdventure,
  onBuyAdventure,
  onOpenNordics,
}: Props) {
  const t = COPY[lang];
  const [focus, setFocus] = useState<{ id: string; nonce: number } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const mapMarkers = useMemo(
    () =>
      adventures.map((a) => ({
        id: a.id,
        lat: a.lat,
        lng: a.lng,
        title: lang === 'sv' ? a.titleSv : a.titleEn,
        subtitle: `${a.neighborhood} · ${a.duration} · ${a.distanceKm} km`,
        priceLabel: `${a.priceSek} kr · ${a.duration}`,
        featured: a.featured,
        coverImage: a.coverImage,
      })),
    [adventures, lang],
  );

  const focusAdventure = (id: string) => {
    setFocus((prev) => ({ id, nonce: (prev?.nonce ?? 0) + 1 }));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
      {/* Calm editorial hero (anti-scam, high-trust) */}
      <section className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2">
          <span className="h-2 w-2 rounded-full bg-brand" />
          <span>{lang === 'sv' ? `Självguidade stadsvandringar · ${city}` : `Self-guided puzzle walks · ${city}`}</span>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-semibold leading-[1.12] text-ink sm:text-5xl">
          {lang === 'sv'
            ? `Upptäck ${city} till fots, en riktig ledtråd i taget.`
            : `Explore ${city} on foot, one real clue at a time.`}
        </h1>

        <p className="mt-3 text-base text-ink-2 sm:text-lg">{t.heroSub}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {t.trustPills.map((pill) => (
            <span
              key={pill}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-ink-2"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-brand" />
              {pill}
            </span>
          ))}
        </div>
      </section>

      {/* Interactive CercaPro-style MapLibre Radar */}
      <section className="mt-6">
        <NordicMap
          markers={mapMarkers}
          showPricePins
          activeId={focus?.id ?? null}
          focus={focus}
          focusRadiusM={500}
          onFocusClear={() => setFocus(null)}
          onMarkerClick={(id) => focusAdventure(id)}
          onMarkerOpen={(id) => {
            const found = adventures.find((a) => a.id === id);
            if (found) onSelectAdventure(found);
          }}
          overviewLabel={t.mapOverview}
          openLabel={t.exploreWalk}
          lang={lang}
          label={`${city} walks map`}
          className="h-[360px] sm:h-[440px]"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
              {t.mapLegendPins}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-amber-600 bg-amber-100" />
              {t.mapLegendPopular}
            </span>
          </div>
          <button type="button" onClick={onOpenNordics} className="font-semibold text-brand hover:underline">
            {t.navNordics} →
          </button>
        </div>
      </section>

      {/* Synced Adventure Cards */}
      <section className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            {adventures.length} {t.availableIn} {city}
          </h2>
          <p className="text-xs text-muted">{t.tapCardHint}</p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {adventures.map((adv, idx) => {
            const isActive = focus?.id === adv.id;
            const title = lang === 'sv' ? adv.titleSv : adv.titleEn;
            const teaser = lang === 'sv' ? adv.teaserSv : adv.teaserEn;
            const diff = lang === 'sv' ? adv.difficultySv : adv.difficulty;

            return (
              <article
                key={adv.id}
                style={{ '--i': idx } as CSSProperties}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  focusAdventure(adv.id);
                }}
                className={`cp-card-lift cp-stagger group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border bg-white ${
                  isActive
                    ? 'border-brand ring-2 ring-brand/15 shadow-md'
                    : 'border-line hover:border-line-strong'
                }`}
              >
                <div>
                  <a
                    href={adventureHref(adv)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onSelectAdventure(adv);
                    }}
                    className="relative block aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[#d2e6f1]"
                  >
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
                    {adv.featured && (
                      <span className="absolute top-3 right-3 rounded-full border border-amber-300 bg-amber-50/95 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shadow-xs backdrop-blur-xs">
                        ★ {adv.rating}
                      </span>
                    )}
                  </a>

                  <div className="p-5 pb-0">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                      <MapPin className="h-3.5 w-3.5 text-brand" />
                      {adv.neighborhood}
                    </span>
                    <h3 className="mt-1 text-lg font-semibold text-ink">{title}</h3>

                    <p className="mt-2 text-sm text-ink-2">{teaser}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {adv.duration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Route className="h-3.5 w-3.5" />
                        {adv.distanceKm} km
                      </span>
                      <span className="rounded-full bg-surface-2 px-2 py-0.5 font-medium text-ink-2">
                        {diff}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        {adv.rating} ({adv.reviewsCount})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mx-5 mb-5 mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectAdventure(adv)}
                    className="cp-press inline-flex items-center gap-1 rounded-xl border border-line-strong bg-surface-2 px-3.5 py-2 text-xs font-semibold text-ink hover:border-ink"
                  >
                    <span>{t.exploreWalk}</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyAdventure(adv)}
                    className="cp-btn-sheen cp-press rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    {t.buyWalk}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Confidence / Anti-Scam Section */}
      <section className="mt-12 rounded-3xl border border-line bg-surface-2 p-5 sm:p-8">
        <h2 className="font-editorial text-2xl font-semibold text-ink">{t.howTitle}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {t.howSteps.map((step) => (
            <div key={step.num} className="rounded-2xl border border-line bg-white p-4">
              <span className="font-mono text-xs font-semibold text-brand">{step.num}</span>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-2">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Swedish Company Verification Card */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <span>{t.companyTitle}</span>
            </div>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-2">{t.companyBody}</p>
          </div>
          <div className="shrink-0 space-y-1 text-xs text-ink-2">
            <div className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-muted" />
              <span>{t.companyAddress}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-muted" />
              <span>{t.companyPhone} · {t.companyEmail}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Restrained Player Reviews */}
      <section className="mt-10">
        <h2 className="font-editorial text-2xl font-semibold text-ink">{t.reviewsTitle}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {REVIEWS.map((r) => (
            <blockquote key={r.name} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-2">
                “{lang === 'sv' ? r.quoteSv : r.quoteEn}”
              </p>
              <footer className="mt-3 text-xs font-medium text-muted">
                {r.name} · {r.city}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Honest FAQ Accordion */}
      <section className="mt-10">
        <h2 className="font-editorial text-2xl font-semibold text-ink">{t.faqTitle}</h2>
        <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white">
          {t.faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-ink"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div className={`cp-accordion-content ${isOpen ? 'cp-accordion-open' : ''}`}>
                  <div className="cp-accordion-inner">
                    <p className="px-5 pb-4 text-sm text-ink-2">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
