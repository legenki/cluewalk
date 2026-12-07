import { useEffect, useMemo, useState } from 'react';
import { ADVENTURES, type Adventure } from './data/cluewalk';
import type { Lang } from './data/i18n';
import { Header, type Screen } from './components/Header';
import { Footer } from './components/Footer';
import { CityLandingView } from './components/CityLandingView';
import { NordicRadarView } from './components/NordicRadarView';
import { AdventureDetailView } from './components/AdventureDetailView';
import { ForCompaniesView } from './components/ForCompaniesView';
import { DailyChallengesView } from './components/DailyChallengesView';
import { AboutUsView } from './components/AboutUsView';
import { FaqView } from './components/FaqView';
import { ContactView } from './components/ContactView';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { UserDashboardView, type UserTab } from './components/UserDashboardView';
import { CheckoutDrawer } from './components/CheckoutDrawer';

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function stripBase(pathname: string): string {
  if (BASE_PREFIX && (pathname === BASE_PREFIX || pathname.startsWith(`${BASE_PREFIX}/`))) {
    return pathname.slice(BASE_PREFIX.length) || '/';
  }
  return pathname;
}

function withBase(path: string): string {
  if (!BASE_PREFIX) return path;
  return path === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${path}`;
}

const USER_TABS: UserTab[] = [
  'dashboard',
  'events',
  'leaderboards',
  'daily',
  'favorites',
  'friends',
  'achievements',
  'settings',
  'install',
];

function parseRoute(pathname: string): { screen: Screen; city?: string; slug?: string; userTab?: UserTab } {
  const p = stripBase(pathname).replace(/\/+$/, '') || '/';
  const userMatch = p.match(/^\/user(?:\/([^/]+))?$/i);
  if (userMatch) {
    const rawTab = (userMatch[1] || 'dashboard').toLowerCase() as UserTab;
    return {
      screen: 'user',
      userTab: USER_TABS.includes(rawTab) ? rawTab : 'dashboard',
    };
  }
  if (p === '/for-companies' || p === '/sv/for-companies' || p === '/en/for-companies') {
    return { screen: 'companies' };
  }
  if (p === '/daily-challenges' || p === '/sv/daily-challenges' || p === '/en/daily-challenges') {
    return { screen: 'daily' };
  }
  if (p === '/about-us' || p === '/sv/about-us' || p === '/en/about-us') {
    return { screen: 'about' };
  }
  if (p === '/faq' || p === '/sv/faq' || p === '/en/faq') {
    return { screen: 'faq' };
  }
  if (p === '/contact' || p === '/sv/contact' || p === '/en/contact') {
    return { screen: 'contact' };
  }
  if (p === '/privacy-policy' || p === '/sv/privacy-policy' || p === '/en/privacy-policy') {
    return { screen: 'privacy' };
  }
  const zMatch = p.match(/\/(?:en|sv)\/z\/([^/]+)/i);
  if (zMatch) {
    return { screen: 'city', city: decodeURIComponent(zMatch[1]) };
  }
  const advMatch = p.match(/\/city-adventure\/[^/]+\/([^/]+)/i);
  if (advMatch) {
    return { screen: 'detail', slug: decodeURIComponent(advMatch[1]) };
  }
  return { screen: 'nordics' };
}

function routePath(screen: Screen, city: string, adv: Adventure, userTab: UserTab = 'dashboard'): string {
  switch (screen) {
    case 'user':
      return withBase(`/user/${userTab}`);
    case 'city':
      return withBase(`/en/z/${encodeURIComponent(city)}`);
    case 'detail':
      return withBase(`/city-adventure/${adv.id}/${adv.slug}`);
    case 'companies':
      return withBase('/for-companies');
    case 'daily':
      return withBase('/daily-challenges');
    case 'about':
      return withBase('/about-us');
    case 'faq':
      return withBase('/faq');
    case 'contact':
      return withBase('/contact');
    case 'privacy':
      return withBase('/privacy-policy');
    default:
      return withBase('/');
  }
}

export function App() {
  const initial = parseRoute(window.location.pathname);
  const [lang, setLang] = useState<Lang>('en');
  const [screen, setScreen] = useState<Screen>(initial.screen);
  const [userTab, setUserTab] = useState<UserTab>(initial.userTab ?? 'dashboard');
  const [selectedCity, setSelectedCity] = useState<string>(initial.city ?? 'Stockholm');
  const [selectedAdventure, setSelectedAdventure] = useState<Adventure>(
    () => (initial.slug ? ADVENTURES.find((a) => a.slug === initial.slug) : undefined) ?? ADVENTURES[0],
  );
  const [checkoutTarget, setCheckoutTarget] = useState<Adventure | null>(null);

  useEffect(() => {
    const onPop = () => {
      const next = parseRoute(window.location.pathname);
      setScreen(next.screen);
      if (next.userTab) setUserTab(next.userTab);
      if (next.city) setSelectedCity(next.city);
      if (next.slug) {
        const found = ADVENTURES.find((a) => a.slug === next.slug);
        if (found) setSelectedAdventure(found);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (
    nextScreen: Screen,
    opts?: { city?: string; adventure?: Adventure; userTab?: UserTab },
  ) => {
    const nextCity = opts?.city ?? selectedCity;
    const nextAdv = opts?.adventure ?? selectedAdventure;
    const nextUserTab = opts?.userTab ?? userTab;
    if (opts?.city) setSelectedCity(opts.city);
    if (opts?.adventure) setSelectedAdventure(opts.adventure);
    if (opts?.userTab) setUserTab(opts.userTab);
    setScreen(nextScreen);
    const url = routePath(nextScreen, nextCity, nextAdv, nextUserTab);
    if (window.location.pathname !== url) {
      window.history.pushState({}, '', url);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cityAdventures = useMemo(() => {
    const list = ADVENTURES.filter((a) => a.city === selectedCity);
    return list.length > 0 ? list : ADVENTURES.filter((a) => a.city === 'Stockholm');
  }, [selectedCity]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <Header
        screen={screen}
        selectedCity={selectedCity}
        lang={lang}
        onNavigate={(s) => navigate(s)}
        onLangChange={setLang}
      />

      <main className="flex-1">
        <div key={`${screen}-${selectedCity}-${selectedAdventure.id}`} className="cp-page-enter">
          {screen === 'nordics' && (
            <NordicRadarView
              lang={lang}
              onSelectCityLanding={(city) => navigate('city', { city })}
              onSelectAdventure={(adventure) => navigate('detail', { city: adventure.city, adventure })}
              onOpenDaily={() => navigate('daily')}
              onOpenFaq={() => navigate('faq')}
            />
          )}

          {screen === 'city' && (
            <CityLandingView
              city={selectedCity}
              adventures={cityAdventures}
              lang={lang}
              onSelectAdventure={(adventure) => navigate('detail', { city: adventure.city, adventure })}
              onBuyAdventure={(a) => setCheckoutTarget(a)}
              onOpenNordics={() => navigate('nordics')}
            />
          )}

          {screen === 'detail' && (
            <AdventureDetailView
              adventure={selectedAdventure}
              lang={lang}
              onBack={() => navigate('city')}
              onBuy={(a) => setCheckoutTarget(a)}
            />
          )}

          {screen === 'companies' && (
            <ForCompaniesView
              lang={lang}
              onBrowseCity={(city) => navigate('city', { city })}
            />
          )}

          {screen === 'user' && (
            <UserDashboardView
              tab={userTab}
              lang={lang}
              onTabChange={(nextTab) => navigate('user', { userTab: nextTab })}
              onLangChange={setLang}
              onSelectAdventure={(adventure) => navigate('detail', { city: adventure.city, adventure })}
              onOpenNordics={() => navigate('nordics')}
              onOpenPublicDaily={() => navigate('daily')}
            />
          )}

          {screen === 'daily' && (
            <DailyChallengesView
              lang={lang}
              onExploreWalks={() => navigate('city', { city: 'Stockholm' })}
            />
          )}

          {screen === 'about' && (
            <AboutUsView
              lang={lang}
              onExploreCity={(city) => navigate('city', { city })}
            />
          )}

          {screen === 'faq' && (
            <FaqView
              lang={lang}
              onContact={() => navigate('contact')}
              onExploreStockholm={() => navigate('city', { city: 'Stockholm' })}
            />
          )}

          {screen === 'contact' && <ContactView lang={lang} />}

          {screen === 'privacy' && <PrivacyPolicyView lang={lang} />}
        </div>
      </main>

      <Footer
        lang={lang}
        onNavigate={(s) => navigate(s)}
        onSelectCity={(city) => navigate('city', { city })}
      />

      <CheckoutDrawer
        adventure={checkoutTarget}
        lang={lang}
        onClose={() => setCheckoutTarget(null)}
      />
    </div>
  );
}

export default App;
