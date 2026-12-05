import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import type { Lang } from '../data/i18n';

interface Props {
  lang: Lang;
  onContact: () => void;
  onExploreStockholm: () => void;
}

type Category = 'all' | 'basics' | 'pricing' | 'companies' | 'practical';

const FAQ_ITEMS: Array<{
  cat: Exclude<Category, 'all'>;
  qEn: string;
  aEn: string;
  qSv: string;
  aSv: string;
}> = [
  {
    cat: 'basics',
    qEn: '1. What is Cluewalk?',
    aEn: 'Cluewalk is a city walk combined with a puzzle game — you and your team solve riddles, discover hidden places, and uncover stories in real neighborhoods via your phone.',
    qSv: '1. Vad är Cluewalk?',
    aSv: 'Cluewalk är en stadsvandring som möter ett spel – en upplevelse där du och ditt lag löser gåtor, upptäcker dolda platser och avslöjar berättelser i verkliga miljöer via mobilen.',
  },
  {
    cat: 'basics',
    qEn: '2. How does a Cluewalk work?',
    aEn: 'Open your private link on cluewalk.com in your mobile browser, head to the starting point on the map, and follow clues from stop to stop. Progressive hints are always built in.',
    qSv: '2. Hur går ett Cluewalk till?',
    aSv: 'Ni öppnar er spellänk på cluewalk.com i mobilen, får en startpunkt på kartan och följer ledtrådar till olika platser. Stegvisa tips finns alltid inbyggda.',
  },
  {
    cat: 'companies',
    qEn: '3. Is Cluewalk suitable for companies and large groups?',
    aEn: 'Yes! We run corporate events and team building for 10 to 200+ people. Teams compete simultaneously with live scores and map positions.',
    qSv: '3. Passar Cluewalk för företag och grupper?',
    aSv: 'Ja! Vi arrangerar företagsevent och teambuildingaktiviteter för 10 till 200+ personer där lagen tävlar samtidigt med live-topplista.',
  },
  {
    cat: 'practical',
    qEn: '4. Can we play whenever we want?',
    aEn: 'Yes. All City Adventures On-Demand can be started any day and any time — no booking slot or guide required.',
    qSv: '4. Kan man spela Cluewalk när som helst?',
    aSv: 'Absolut. Alla City Adventures On-Demand kan startas när som helst direkt i mobilen – perfekt för familjer, vänner eller turister.',
  },
  {
    cat: 'practical',
    qEn: '5. What do we need to participate?',
    aEn: 'Just a smartphone with internet access (no app download) and comfortable shoes. One phone per team is enough, though everyone can follow along on their own.',
    qSv: '5. Vad behöver man för att delta?',
    aSv: 'Endast en mobil med internetuppkoppling (ingen app behövs) och bekväma skor. Det räcker att en person i laget loggar in.',
  },
  {
    cat: 'basics',
    qEn: '6. What are Daily Challenges?',
    aEn: 'Free daily mini-puzzles like Ricochet Robots, Crack the Code, and Word Finder that give you a taste of our puzzle style before heading out.',
    qSv: '6. Vad är Dagliga Utmaningar?',
    aSv: 'Gratis dagliga miniutmaningar som Robotarna, Lös koden och Hitta orden — en försmak av våra större äventyr.',
  },
  {
    cat: 'pricing',
    qEn: '7. Is 299 kr per person or per team?',
    aEn: 'Per team (recommended 2–5 players). One single purchase covers your whole group.',
    qSv: '7. Är 299 kr per person eller för hela laget?',
    aSv: 'För hela laget (rekommenderas 2–5 spelare). Ett köp täcker hela gruppen.',
  },
  {
    cat: 'pricing',
    qEn: '8. What if it rains or our plans change?',
    aEn: 'Your game link stays valid for 12 months from purchase, and you can pause for fika or resume another day.',
    qSv: '8. Vad händer om det regnar eller planerna ändras?',
    aSv: 'Er länk gäller i 12 månader från köpet och ni kan pausa för fika eller fortsätta en annan dag.',
  },
];

export function FaqView({ lang, onContact, onExploreStockholm }: Props) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<Category>('all');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (cat !== 'all' && item.cat !== cat) return false;
      if (!q) return true;
      const hay = `${item.qEn} ${item.aEn} ${item.qSv} ${item.aSv}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, cat]);

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-5xl">
        {lang === 'sv' ? 'Vanliga frågor (FAQ)' : 'Frequently Asked Questions'}
      </h1>
      <p className="mt-2 text-sm text-ink-2 sm:text-base">
        {lang === 'sv'
          ? 'Allt du behöver veta innan du startar ditt första stadsäventyr.'
          : 'Everything you need to know before starting your first Cluewalk.'}
      </p>

      {/* Search + Category Pills */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'sv' ? 'Sök bland frågor…' : 'Search questions…'}
            className="w-full rounded-xl border border-line-strong bg-white py-2 pl-9 pr-3.5 text-sm text-ink outline-none focus:border-brand"
          />
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {(
            [
              ['all', lang === 'sv' ? 'Alla' : 'All'],
              ['basics', lang === 'sv' ? 'Grunder' : 'Basics'],
              ['pricing', lang === 'sv' ? 'Pris & biljett' : 'Pricing'],
              ['practical', lang === 'sv' ? 'Praktiskt' : 'Practical'],
              ['companies', lang === 'sv' ? 'Företag' : 'Companies'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setCat(k)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                cat === k ? 'bg-ink text-white' : 'bg-surface-2 text-ink-2 hover:text-ink'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Accordion */}
      <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
        {filtered.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.qEn}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-surface-2/50"
              >
                <span>{lang === 'sv' ? item.qSv : item.qEn}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted transition-transform duration-300 ${isOpen ? 'rotate-180 text-brand' : ''}`}
                />
              </button>
              <div className={`cp-accordion-content ${isOpen ? 'cp-accordion-open' : ''}`}>
                <div className="cp-accordion-inner">
                  <p className="px-5 pb-4 text-sm leading-relaxed text-ink-2">
                    {lang === 'sv' ? item.aSv : item.aEn}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-line bg-surface-2 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {lang === 'sv' ? 'Fick du inte svar på din fråga?' : 'Still have a question?'}
          </h2>
          <p className="mt-0.5 text-xs text-ink-2">
            {lang === 'sv'
              ? 'Hör av dig direkt till Henrik & teamet i Göteborg.'
              : 'Reach out directly to Henrik & the team in Gothenburg.'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onContact}
            className="rounded-xl border border-line-strong bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
          >
            {lang === 'sv' ? 'Kontakta oss' : 'Contact us'}
          </button>
          <button
            type="button"
            onClick={onExploreStockholm}
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
          >
            {lang === 'sv' ? 'Se Stockholm' : 'Explore Stockholm'}
          </button>
        </div>
      </div>
    </div>
  );
}
