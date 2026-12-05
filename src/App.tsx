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
import { CheckoutDrawer } from './components/CheckoutDrawer';

function parseRoute(pathname: string): { screen: Screen; city?: string; slug?: string } {
  const p = pathname.replace(/\/+$/, '') || '/';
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

function routePath(screen: Screen, city: string, adv: Adventure): string {
  switch (screen) {
    case 'city':
      return `/en/z/${encodeURIComponent(city)}`;
    case 'detail':
      return `/city-adventure/${adv.id}/${adv.slug}`;
    case 'companies':
      return '/for-companies';
    case 'daily':
      return '/daily-challenges';
    case 'about':
      return '/about-us';
    case 'faq':
      return '/faq';
    case 'contact':
      return '/contact';
    case 'privacy':
      return '/privacy-policy';
    default:
      return '/';
  }
}

export function App() {
  const initial = parseRoute(window.location.pathname);
  const [lang, setLang] = useState<Lang>('en');
  const [screen, setScreen] = useState<Screen>(initial.screen);
  const [selectedCity, setSelectedCity] = useState<string>(initial.city ?? 'Stockholm');
  const [selectedAdventure, setSelectedAdventure] = useState<Adventure>(
    () => (initial.slug ? ADVENTURES.find((a) => a.slug === initial.slug) : undefined) ?? ADVENTURES[0],
  );
  const [checkoutTarget, setCheckoutTarget] = useState<Adventure | null>(null);

  useEffect(() => {
    const onPop = () => {
      const next = parseRoute(window.location.pathname);
      setScreen(next.screen);
      if (next.city) setSelectedCity(next.city);
      if (next.slug) {
        const found = ADVENTURES.find((a) => a.slug === next.slug);
        if (found) setSelectedAdventure(found);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (nextScreen: Screen, opts?: { city?: string; adventure?: Adventure }) => {
    const nextCity = opts?.city ?? selectedCity;
    const nextAdv = opts?.adventure ?? selectedAdventure;
    if (opts?.city) setSelectedCity(opts.city);
    if (opts?.adventure) setSelectedAdventure(opts.adventure);
    setScreen(nextScreen);
    const url = routePath(nextScreen, nextCity, nextAdv);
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
