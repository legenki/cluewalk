import { ShieldCheck } from 'lucide-react';
import type { Lang } from '../data/i18n';

interface Props {
  lang: Lang;
}

export function PrivacyPolicyView({ lang }: Props) {
  const sections =
    lang === 'sv'
      ? [
          {
            title: '1. Vilken information vi samlar in',
            body: 'Vi samlar in den information du själv lämnar till oss när du köper ett äventyr, skapar ett konto eller kontaktar oss — exempelvis namn, e-postadress och lagnamn.',
          },
          {
            title: '2. Positionsdata under aktivt spel',
            body: 'När ni spelar ett utomhusäventyr kan positionsdata användas i realtid för att visa er på kartan och låsa upp platsbaserade ledtrådar. Vi säljer aldrig platsdata till tredje part.',
          },
          {
            title: '3. Cookies & samtycke (Consent Mode v2)',
            body: 'Nödvändiga cookies används för att spelet ska fungera. Analys- och marknadsföringscookies är avslagna som standard tills du själv lämnar samtycke.',
          },
          {
            title: '4. Dina rättigheter enligt GDPR',
            body: 'Du har alltid rätt att begära utdrag, rättelse eller radering av dina personuppgifter. Kontakta Software Skills AB på contact@cluewalk.com.',
          },
        ]
      : [
          {
            title: '1. Information we collect',
            body: 'We collect only the details you provide when purchasing a Cluewalk, creating an account, or contacting us — such as your name, email address, and team name.',
          },
          {
            title: '2. Location data during active walks',
            body: 'While playing an outdoor walk, your browser may share GPS coordinates to show your team on the map and unlock location-based clues. Location data is never sold.',
          },
          {
            title: '3. Cookies & Consent Mode v2',
            body: 'Essential storage is used to keep your game session working. Analytics and advertising storage remain denied by default unless you explicitly opt in.',
          },
          {
            title: '4. Your GDPR rights',
            body: 'You can request access, correction, or deletion of your personal data at any time by contacting Software Skills AB at contact@cluewalk.com.',
          },
        ];

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-medium text-ink-2">
        <ShieldCheck className="h-3.5 w-3.5 text-brand" />
        <span>GDPR · Software Skills AB</span>
      </div>
      <h1 className="font-editorial mt-4 text-3xl font-semibold text-ink sm:text-4xl">
        {lang === 'sv' ? 'Integritetspolicy' : 'Privacy Policy'}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-2 sm:text-base">
        {lang === 'sv'
          ? 'Vi värnar om din integritet och behandlar all personlig information i enlighet med EU:s dataskyddsförordning (GDPR).'
          : 'We respect your privacy and process all personal data in accordance with EU GDPR regulations.'}
      </p>

      <div className="mt-8 space-y-4">
        {sections.map((s) => (
          <section key={s.title} className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-base font-semibold text-ink">{s.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
