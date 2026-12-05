import { useState, type FormEvent } from 'react';
import { Building2, CheckCircle2, Mail, Phone } from 'lucide-react';
import type { Lang } from '../data/i18n';
import { NordicMap } from './NordicMap';

interface Props {
  lang: Lang;
}

export function ContactView({ lang }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('City Adventure');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <h1 className="font-editorial text-3xl font-semibold text-ink sm:text-5xl">
        {lang === 'sv' ? 'Kontakt' : 'Contact us'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-2 sm:text-base">
        {lang === 'sv'
          ? 'Vill du veta mer om Cluewalk, boka ett företagsevent eller har frågor om våra City Adventures? Hör gärna av dig!'
          : 'Want to learn more about Cluewalk, book a corporate event, or ask about our City Adventures? We’d love to hear from you.'}
      </p>

      {/* Contact Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-5">
          <Mail className="h-4 w-4 text-brand" />
          <div className="mt-2 text-xs font-medium text-muted">
            {lang === 'sv' ? 'E-post' : 'Email'}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-ink">contact@cluewalk.com</div>
          <div className="mt-1 text-xs text-muted">Press: henrik@cluewalk.com</div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <Phone className="h-4 w-4 text-brand" />
          <div className="mt-2 text-xs font-medium text-muted">
            {lang === 'sv' ? 'Telefon (snabbast svar)' : 'Phone (fastest reply)'}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-ink">+46 31 361 31 91</div>
          <div className="mt-1 text-xs text-muted">Direct: +46 739 803 313</div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <Building2 className="h-4 w-4 text-brand" />
          <div className="mt-2 text-xs font-medium text-muted">
            {lang === 'sv' ? 'Huvudkontor' : 'Gothenburg HQ'}
          </div>
          <div className="mt-0.5 text-sm font-semibold text-ink">Software Skills AB</div>
          <div className="mt-1 text-xs text-muted">Drottninggatan 38, 411 07 Göteborg</div>
        </div>
      </div>

      {/* HQ Map + Form */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <NordicMap
            markers={[]}
            landmarkMarkers={[
              {
                id: 'hq-gbg',
                lat: 57.7066,
                lng: 11.9686,
                title: 'Cluewalk HQ',
                subtitle: 'Drottninggatan 38, 411 07 Göteborg',
                isStart: true,
              },
            ]}
            zone={{ lat: 57.7066, lng: 11.9686, radiusKm: 0.45 }}
            nordicWaterStyle
            overviewLabel={lang === 'sv' ? 'Översikt' : 'Overview'}
            openLabel={lang === 'sv' ? 'Öppna' : 'Open'}
            lang={lang}
            label="Cluewalk HQ Göteborg"
            className="h-[340px] sm:h-[400px]"
          />
        </div>

        <div className="rounded-3xl border border-line bg-surface-2 p-6 lg:col-span-6">
          <h2 className="font-editorial text-xl font-semibold text-ink">
            {lang === 'sv' ? 'Skicka ett meddelande' : 'Send a message'}
          </h2>

          {!sent ? (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-2">
                    {lang === 'sv' ? 'Namn' : 'Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-2">
                    {lang === 'sv' ? 'E-post' : 'Email'}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-2">
                  {lang === 'sv' ? 'Ämne' : 'Topic'}
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                >
                  <option value="City Adventure">City Adventure</option>
                  <option value="Corporate Event">Corporate Event</option>
                  <option value="Press & Partnership">Press &amp; Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-2">
                  {lang === 'sv' ? 'Meddelande' : 'Message'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-line-strong bg-white px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                {lang === 'sv' ? 'Skicka meddelande' : 'Send message'}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-2xl border border-brand/30 bg-brand-soft p-4 text-sm text-ink-2">
              <div className="flex items-center gap-2 font-semibold text-brand">
                <CheckCircle2 className="h-4 w-4" />
                <span>{lang === 'sv' ? 'Tack för ditt meddelande!' : 'Message sent!'}</span>
              </div>
              <p className="mt-1.5 text-xs">
                {lang === 'sv'
                  ? `Vi återkommer till ${email} så snart som möjligt.`
                  : `We’ll get back to ${email} shortly.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
