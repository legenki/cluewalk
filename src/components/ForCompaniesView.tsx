import { useState, type FormEvent } from 'react';
import { Briefcase, CheckCircle2, Sparkles, Trophy, Users } from 'lucide-react';
import { NORDIC_CITIES } from '../data/cluewalk';
import type { Lang } from '../data/i18n';
import { NordicMap } from './NordicMap';

interface Props {
  lang: Lang;
  onBrowseCity: (city: string) => void;
}

export function ForCompaniesView({ lang, onBrowseCity }: Props) {
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Stockholm');
  const [teamSize, setTeamSize] = useState(25);
  const [format, setFormat] = useState<'hosted' | 'self' | 'custom'>('hosted');
  const [sent, setSent] = useState(false);

  const cityHubs = NORDIC_CITIES.filter((c) => c.count > 0).map((c) => ({
    name: c.name,
    lat: c.lat,
    lng: c.lng,
    count: c.count,
    active: c.name === city,
  }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <section className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2">
          <Briefcase className="h-3.5 w-3.5 text-brand" />
          <span>{lang === 'sv' ? 'Kickoff · Konferens · AW' : 'Kickoff · Conference · Afterwork'}</span>
        </div>
        <h1 className="font-editorial mt-4 text-3xl font-semibold text-ink sm:text-5xl">
          {lang === 'sv' ? 'Cluewalk för företag' : 'Cluewalk for Companies'}
        </h1>
        <p className="mt-3 text-base text-ink-2 sm:text-lg">
          {lang === 'sv'
            ? 'Letar ni efter en teamaktivitet som kollegorna faktiskt kommer prata om efteråt? Med Cluewalk tävlar era lag mot varandra i ett interaktivt stadsäventyr — för 10 till 200+ deltagare.'
            : 'Looking for a team activity your colleagues will actually talk about afterward? Compete in teams through real city streets — built for 10 to 200+ participants.'}
        </p>
      </section>

      {/* 3 Corporate Formats */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Users,
            titleEn: 'Self-booked teams',
            titleSv: 'Boka själva – spela när det passar',
            descEn:
              'Pick any ready-made city walk and buy as many teams as you need. Each team gets its own invite link — start right after lunch or next week.',
            descSv:
              'Välj ett av våra färdiga stadsäventyr och köp så många lag ni behöver. Varje lag får en egen länk och ni startar när det passar er.',
          },
          {
            icon: Trophy,
            titleEn: 'Hosted live event (10–200+)',
            titleSv: 'Företagsevent – flera lag samtidigt',
            descEn:
              'All teams start simultaneously and compete in real time: live scores, leaderboard, and team positions on the map with our game master.',
            descSv:
              'Alla lag startar samtidigt och tävlar i realtid — poäng, topplista och lagens positioner uppdateras live med vår spelledare.',
          },
          {
            icon: Sparkles,
            titleEn: 'Custom-built adventure',
            titleSv: 'Skräddarsytt äventyr',
            descEn:
              'Want something unique? We weave your company history, products, or office neighborhood into a custom route with tailored difficulty.',
            descSv:
              'Vi bygger äventyr kring ert innehåll — företagets historia, era produkter eller kvarteren runt kontoret — anpassat efter gruppen.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.titleEn} className="rounded-2xl border border-line bg-white p-5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-4 w-4" />
              </span>
              <h2 className="mt-3 text-base font-semibold text-ink">
                {lang === 'sv' ? card.titleSv : card.titleEn}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                {lang === 'sv' ? card.descSv : card.descEn}
              </p>
            </div>
          );
        })}
      </section>

      {/* Nordic Corporate Coverage Map + Quote Form */}
      <section className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-editorial text-xl font-semibold text-ink">
              {lang === 'sv' ? 'Välj stad för ert event' : 'Available across the Nordics'}
            </h2>
            <button
              type="button"
              onClick={() => onBrowseCity(city)}
              className="text-xs font-semibold text-brand hover:underline"
            >
              {lang === 'sv' ? `Se rutter i ${city}` : `Browse ${city} walks`} →
            </button>
          </div>
          <NordicMap
            markers={[]}
            cityHubs={cityHubs}
            nordicWaterStyle
            showCoverageCorridors
            onCityClick={(name) => setCity(name)}
            overviewLabel={lang === 'sv' ? 'Översikt' : 'Overview'}
            openLabel={lang === 'sv' ? 'Öppna' : 'Open'}
            lang={lang}
            label="Corporate event cities"
            className="h-[340px] sm:h-[400px]"
          />
        </div>

        <div className="rounded-3xl border border-line bg-surface-2 p-6 lg:col-span-5">
          <h2 className="font-editorial text-xl font-semibold text-ink">
            {lang === 'sv' ? 'Begär upplägg eller offert' : 'Plan your team event'}
          </h2>
          <p className="mt-1 text-xs text-ink-2">
            {lang === 'sv'
              ? 'Berätta hur många ni är så återkommer vi snabbt med förslag.'
              : 'Tell us your group size and preferred city — we reply within one business day.'}
          </p>

          {!sent ? (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-ink-2">
                  {lang === 'sv' ? 'Företag / Organisation' : 'Company name'}
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Nordic Tech AB"
                  className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-2">
                  {lang === 'sv' ? 'Jobbmejl' : 'Work email'}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="team@company.se"
                  className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-ink-2">
                    {lang === 'sv' ? 'Stad' : 'City'}
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand"
                  >
                    {NORDIC_CITIES.filter((c) => c.count > 0).map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-2">
                    {lang === 'sv' ? `Deltagare (${teamSize})` : `People (${teamSize})`}
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    value={teamSize}
                    onChange={(e) => setTeamSize(Number(e.target.value))}
                    className="mt-3 w-full accent-brand"
                  />
                </div>
              </div>

              <div className="flex gap-1.5">
                {(
                  [
                    ['hosted', lang === 'sv' ? 'Live-event' : 'Hosted'],
                    ['self', lang === 'sv' ? 'Självspel' : 'Self-booked'],
                    ['custom', lang === 'sv' ? 'Skräddarsytt' : 'Custom'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFormat(k)}
                    className={`flex-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                      format === k ? 'bg-ink text-white' : 'border border-line bg-white text-ink-2'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                {lang === 'sv' ? 'Skicka förfrågan' : 'Request proposal'}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-2xl border border-brand/30 bg-brand-soft p-4 text-sm text-ink-2">
              <div className="flex items-center gap-2 font-semibold text-brand">
                <CheckCircle2 className="h-4 w-4" />
                <span>{lang === 'sv' ? 'Förfrågan mottagen!' : 'Request received!'}</span>
              </div>
              <p className="mt-1.5 text-xs">
                {lang === 'sv'
                  ? `Tack ${company}! Vi återkommer till ${email} om ert event i ${city} (${teamSize} pers).`
                  : `Thanks ${company}! We’ll email ${email} shortly with options for ${city} (${teamSize} people).`}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
