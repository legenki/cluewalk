import { Building2, Compass, HeartHandshake, Sparkles } from 'lucide-react';
import { NORDIC_CITIES } from '../data/cluewalk';
import type { Lang } from '../data/i18n';
import { assetUrl } from '../lib/assets';
import { NordicMap } from './NordicMap';

interface Props {
  lang: Lang;
  onExploreCity: (city: string) => void;
}

export function AboutUsView({ lang, onExploreCity }: Props) {
  const cityHubs = NORDIC_CITIES.filter((c) => c.count > 0).map((c) => ({
    name: c.name,
    lat: c.lat,
    lng: c.lng,
    count: c.count,
    active: c.name === 'Göteborg',
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      {/* Hero + Authentic Founders Photo */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2">
            <Compass className="h-3.5 w-3.5 text-brand" />
            <span>
              {lang === 'sv'
                ? 'Byggt i Göteborg · Software Skills AB'
                : 'Built in Gothenburg · Software Skills AB'}
            </span>
          </div>
          <h1 className="font-editorial mt-4 text-3xl font-semibold text-ink sm:text-5xl">
            {lang === 'sv' ? 'Om oss' : 'About Cluewalk'}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-2 sm:text-lg">
            {lang === 'sv'
              ? 'Cluewalk startade med en enkel idé: att göra städer mer levande genom äventyr som bygger på nyfikenhet och problemlösning. Bakom Cluewalk står två vänner som kombinerat teknik, kreativitet och berättarglädje för att skapa unika upplevelser som blandar verklighet och spel.'
              : 'Cluewalk started with a simple idea: making cities come alive through adventures built on curiosity and problem-solving. Two friends combined technology, storytelling, and puzzle craft so anyone can discover hidden corners directly in their mobile browser.'}
          </p>
        </div>

        <figure className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-line bg-white p-2.5 shadow-sm">
            <img
              src={assetUrl('/images/founders-henrik-max.png')}
              alt={
                lang === 'sv'
                  ? 'Henrik och Max — grundarna bakom Cluewalk'
                  : 'Henrik and Max — founders of Cluewalk'
              }
              className="aspect-[6/5] w-full rounded-2xl object-cover object-top"
            />
            <figcaption className="px-2 pb-1 pt-2.5 text-xs font-medium text-muted">
              {lang === 'sv'
                ? 'Henrik & Max — vännerna bakom Cluewalk'
                : 'Henrik & Max — the two friends behind Cluewalk'}
            </figcaption>
          </div>
        </figure>
      </section>

      {/* Henrik & Max */}
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-white p-6">
          <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            Henrik Enström · Tech &amp; Design
          </span>
          <h2 className="font-editorial mt-3 text-2xl font-semibold text-ink">Henrik</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            {lang === 'sv'
              ? 'Henrik är hjärnan bakom plattformen och den som byggt tekniken som gör Cluewalk möjligt. Med bakgrund inom teknik och spelutveckling har han skapat ett system som gör varje äventyr både smart och lättillgängligt — direkt i mobilen utan appar.'
              : 'Henrik is the mind behind the platform, idea, design, and code. With a background in software engineering and game development, he built Cluewalk so every route runs smoothly in any mobile browser without app friction.'}
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-white p-6">
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            Max · Story &amp; Puzzles
          </span>
          <h2 className="font-editorial mt-3 text-2xl font-semibold text-ink">Max</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            {lang === 'sv'
              ? 'Max är Cluewalks berättare och kreativa kraft — en mästare på att väva in historia, humor och mysterium i våra City Adventures, där verkliga platser får nytt liv genom gåtor och dramatik.'
              : 'Max is Cluewalk’s storyteller and creative force — weaving local history, humor, and mystery into every City Adventure so real facades, statues, and squares come alive.'}
          </p>
        </div>
      </section>

      {/* Trail Photo + Stats + HQ Map */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <figure className="overflow-hidden rounded-2xl border border-line bg-white p-2 shadow-sm">
            <img
              src={assetUrl('/images/founders-on-trail.png')}
              alt={
                lang === 'sv'
                  ? 'Henrik och Max ute på fältet och testar en Cluewalk-runda'
                  : 'Henrik and Max out on the trail testing a Cluewalk route'
              }
              className="aspect-[4/3] w-full rounded-xl object-cover object-top"
            />
            <figcaption className="px-1.5 pb-1 pt-2 text-xs font-medium text-muted">
              {lang === 'sv'
                ? 'Ute på fältet och testar nya stadsgåtor'
                : 'Out on the trail playtesting new city clues'}
            </figcaption>
          </figure>

          {[
            {
              icon: Building2,
              label: lang === 'sv' ? 'Svenskt företag' : 'Swedish company',
              val: 'Software Skills AB · Drottninggatan 38, Göteborg',
            },
            {
              icon: Sparkles,
              label: lang === 'sv' ? 'Aktiva städer' : 'Active Nordic cities',
              val: '12 cities · 24 crafted routes',
            },
            {
              icon: HeartHandshake,
              label: lang === 'sv' ? 'Spelarnas frihet' : 'Player-first guarantee',
              val: lang === 'sv' ? 'Ingen app · Giltig 12 månader' : 'No app required · 12-month validity',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-line bg-surface-2 p-4">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div>
                  <div className="text-xs font-medium text-muted">{item.label}</div>
                  <div className="text-sm font-semibold text-ink">{item.val}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <NordicMap
            markers={[]}
            cityHubs={cityHubs}
            nordicWaterStyle
            showCoverageCorridors
            onCityClick={(name) => onExploreCity(name)}
            overviewLabel={lang === 'sv' ? 'Översikt' : 'Overview'}
            openLabel={lang === 'sv' ? 'Öppna' : 'Open'}
            lang={lang}
            label="Cluewalk Nordic footprint"
            className="h-full min-h-[360px]"
          />
        </div>
      </section>
    </div>
  );
}
