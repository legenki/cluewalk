import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { COPY, type Lang } from '../data/i18n';
import { assetUrl } from '../lib/assets';

export type Screen =
  | 'nordics'
  | 'city'
  | 'detail'
  | 'companies'
  | 'daily'
  | 'about'
  | 'faq'
  | 'contact'
  | 'privacy'
  | 'user';

interface Props {
  screen: Screen;
  selectedCity: string;
  lang: Lang;
  onNavigate: (s: Screen) => void;
  onLangChange: (l: Lang) => void;
}

export function Header({ screen, selectedCity, lang, onNavigate, onLangChange }: Props) {
  const t = COPY[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(max > 12 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [screen]);

  const navItems: Array<{ id: Screen; label: string }> = [
    { id: 'nordics', label: t.navNordics },
    { id: 'city', label: selectedCity },
    { id: 'companies', label: t.navCompanies },
    { id: 'daily', label: t.navDaily },
    { id: 'about', label: t.navAbout },
    { id: 'faq', label: t.navFaq },
    { id: 'contact', label: t.navContact },
  ];

  const handleNav = (id: Screen) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('nordics')}
          className="cp-press flex items-center text-left"
        >
          <img
            src={assetUrl('/images/cw_logo_main.webp')}
            alt="Cluewalk"
            className="h-9 w-auto transition-transform duration-200 hover:scale-[1.03] sm:h-[42px]"
          />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 rounded-full bg-surface-2 p-1 text-xs font-medium md:flex">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`cp-press rounded-full px-3 py-1.5 ${
                screen === item.id ? 'bg-ink text-white shadow-xs' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleNav('user')}
            className={`cp-press hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition sm:inline-flex ${
              screen === 'user'
                ? 'border-ink bg-ink text-white shadow-xs'
                : 'border-line bg-white text-ink-2 hover:border-line-strong hover:text-ink'
            }`}
          >
            <span
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                screen === 'user' ? 'bg-white text-ink' : 'bg-brand text-white'
              }`}
            >
              A
            </span>
            <span>Andy</span>
          </button>

          <div className="flex items-center rounded-full border border-line bg-surface-2 p-0.5 text-xs font-semibold">
            {(['en', 'sv'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLangChange(code)}
                className={`cp-press rounded-full px-2.5 py-1 uppercase ${
                  lang === code ? 'bg-white text-ink shadow-xs' : 'text-muted hover:text-ink'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="cp-press inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Scroll reading progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Mobile Drawer */}
      {menuOpen && (
        <nav className="cp-page-enter border-t border-line bg-white px-4 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  screen === item.id
                    ? 'bg-ink text-white'
                    : 'bg-surface-2 text-ink-2 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('privacy')}
              className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                screen === 'privacy'
                  ? 'bg-ink text-white'
                  : 'bg-surface-2 text-ink-2 hover:text-ink'
              }`}
            >
              {t.navPrivacy}
            </button>
            <button
              type="button"
              onClick={() => handleNav('user')}
              className={`col-span-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                screen === 'user'
                  ? 'bg-brand text-white'
                  : 'bg-brand-soft text-brand hover:bg-brand-soft/80'
              }`}
            >
              {lang === 'sv' ? 'Mitt konto · Andy (Dashboard)' : 'My Account · Andy (Dashboard)'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
