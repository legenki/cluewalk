import { COPY, type Lang } from '../data/i18n';
import { assetUrl } from '../lib/assets';
import type { Screen } from './Header';

interface Props {
  lang: Lang;
  onNavigate: (s: Screen) => void;
  onSelectCity: (city: string) => void;
}

export function Footer({ lang, onNavigate, onSelectCity }: Props) {
  const t = COPY[lang];

  return (
    <footer className="border-t border-line bg-surface-2">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="sm:col-span-2 md:col-span-1">
            <img src={assetUrl('/images/cw_logo_main.webp')} alt="Cluewalk" className="h-7 w-auto" />
            <p className="mt-3 text-xs leading-relaxed text-ink-2">{t.footerTagline}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              {lang === 'sv' ? 'Utforska' : 'Explore'}
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium text-ink-2">
              <li>
                <button type="button" onClick={() => onNavigate('nordics')} className="hover:text-brand">
                  {t.navNordics}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCity('Stockholm')} className="hover:text-brand">
                  Stockholm
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCity('Göteborg')} className="hover:text-brand">
                  Göteborg
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCity('Malmö')} className="hover:text-brand">
                  Malmö
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('daily')} className="hover:text-brand">
                  {t.navDaily}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              {lang === 'sv' ? 'Cluewalk' : 'Company'}
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium text-ink-2">
              <li>
                <button type="button" onClick={() => onNavigate('companies')} className="hover:text-brand">
                  {t.navCompanies}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-brand">
                  {t.navAbout}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('faq')} className="hover:text-brand">
                  {t.navFaq}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-brand">
                  {t.navContact}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
              {lang === 'sv' ? 'Trygghet & Juridik' : 'Legal & Contact'}
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-ink-2">
              <li>
                <button type="button" onClick={() => onNavigate('privacy')} className="font-medium hover:text-brand">
                  {t.navPrivacy}
                </button>
              </li>
              <li>Software Skills AB</li>
              <li>Drottninggatan 38, Göteborg</li>
              <li>contact@cluewalk.com</li>
              <li>+46 31 361 31 91</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-[11px] text-muted">
          <span>© {new Date().getFullYear()} Cluewalk · Software Skills AB</span>
          <span>cluewalk.com</span>
        </div>
      </div>
    </footer>
  );
}
