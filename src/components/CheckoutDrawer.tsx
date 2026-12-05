import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, MapPin, ShieldCheck, Tag, X } from 'lucide-react';
import type { Adventure } from '../data/cluewalk';
import { COPY, type Lang } from '../data/i18n';

interface Props {
  adventure: Adventure | null;
  lang: Lang;
  onClose: () => void;
}

export function CheckoutDrawer({ adventure, lang, onClose }: Props) {
  const t = COPY[lang];
  const [teamName, setTeamName] = useState('Team Gamla Stan');
  const [email, setEmail] = useState('player@example.com');
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  if (!adventure) return null;

  const title = lang === 'sv' ? adventure.titleSv : adventure.titleEn;
  const finalPrice = couponApplied ? 0 : adventure.priceSek;

  const handleApplyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'FREE2357') {
      setCouponApplied(true);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setConfirmed(true);
  };

  return (
    <div className="cp-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="cp-sheet-in w-full max-w-md rounded-t-3xl border border-line bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-brand">{adventure.city} · {adventure.neighborhood}</span>
            <h2 className="font-editorial mt-0.5 text-xl font-semibold text-ink">
              {confirmed ? t.confirmedTitle : t.checkoutTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!confirmed ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="rounded-2xl border border-line bg-surface-2 p-3.5 text-sm">
              <div className="font-semibold text-ink">{title}</div>
              <div className="mt-0.5 text-xs text-muted">
                {adventure.duration} · {adventure.distanceKm} km · 2–5 players
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-2">{t.teamNameLabel}</label>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-2">{t.emailLabel}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-line-strong px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-2">{t.couponLabel}</label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  placeholder="FREE2357"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="w-full rounded-xl border border-line-strong px-3.5 py-2 text-sm uppercase text-ink outline-none focus:border-brand"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="shrink-0 rounded-xl border border-line-strong bg-surface-2 px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
                >
                  {t.applyBtn}
                </button>
              </div>
              {couponApplied ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-brand">
                  <Tag className="h-3.5 w-3.5" />
                  {t.couponApplied}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-muted">{t.couponHint}</p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="text-sm font-medium text-ink-2">{t.totalLabel}</span>
              <div className="flex items-baseline gap-2">
                {couponApplied && (
                  <span className="text-sm text-muted line-through">{adventure.priceSek} kr</span>
                )}
                <span
                  key={finalPrice}
                  className={`cp-check-pop text-xl font-bold ${couponApplied ? 'text-brand' : 'text-ink'}`}
                >
                  {finalPrice} kr
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="cp-btn-sheen cp-press w-full rounded-xl bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              {t.confirmPay}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" />
              Software Skills AB · Valid 12 months
            </p>
          </form>
        ) : (
          <div className="cp-page-enter mt-4 space-y-4">
            <div className="rounded-2xl border border-brand/30 bg-brand-soft p-4">
              <div className="cp-check-pop flex items-center gap-2 text-sm font-semibold text-brand">
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.confirmedSub}</span>
              </div>
              <p className="mt-2 text-xs text-ink-2">
                Team: <strong>{teamName}</strong> · Sent to <strong>{email}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface-2 p-4 text-xs text-ink-2">
              <div className="flex items-center gap-1.5 font-semibold text-ink">
                <MapPin className="h-3.5 w-3.5 text-brand" />
                <span>Start: {adventure.neighborhood}, {adventure.city}</span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-xl border border-line bg-white px-3 py-2 font-mono text-[11px] text-ink">
                <span>cluewalk.com/play/{adventure.id.slice(0, 10)}</span>
                <ExternalLink className="h-3.5 w-3.5 text-brand" />
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-ink py-3 text-sm font-semibold text-white transition hover:bg-ink-2"
            >
              {t.doneBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
