import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  MapPin,
  Play,
  Settings,
  Smartphone,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { ADVENTURES, type Adventure } from '../data/cluewalk';
import type { Lang } from '../data/i18n';
import { assetUrl } from '../lib/assets';

export type UserTab =
  | 'dashboard'
  | 'events'
  | 'leaderboards'
  | 'daily'
  | 'favorites'
  | 'friends'
  | 'achievements'
  | 'settings'
  | 'install';

interface Props {
  tab: UserTab;
  lang: Lang;
  onTabChange: (t: UserTab) => void;
  onLangChange: (l: Lang) => void;
  onSelectAdventure: (a: Adventure) => void;
  onOpenNordics: () => void;
  onOpenPublicDaily: () => void;
}

type StreakCellStatus =
  | 'completed'
  | 'recovered'
  | 'freezing'
  | 'frozen'
  | 'missed'
  | 'before'
  | 'today'
  | 'saved';

const STREAK_COLORS: Record<StreakCellStatus, string> = {
  completed: 'bg-brand text-white border-brand',
  recovered: 'bg-teal-600 text-white border-teal-600',
  freezing: 'bg-amber-400 text-ink border-amber-500',
  frozen: 'bg-sky-300 text-ink border-sky-400',
  missed: 'bg-surface-2 text-muted border-line',
  before: 'bg-white text-muted border-line/70',
  today: 'bg-white text-brand border-2 border-brand ring-2 ring-brand/20',
  saved: 'bg-emerald-100 text-brand border-brand/40',
};

const SEEDED_STREAK_PATTERN: StreakCellStatus[] = [
  'before', 'before', 'before', 'before', 'before', 'before', 'before', 'before', 'before', 'before',
  'before', 'before', 'before', 'before', 'before', 'before', 'completed', 'completed', 'completed', 'missed',
  'completed', 'completed', 'recovered', 'completed', 'completed', 'completed', 'completed', 'frozen', 'completed', 'completed',
  'completed', 'missed', 'completed', 'completed', 'completed', 'saved', 'completed', 'completed', 'completed', 'missed',
  'completed', 'completed', 'completed', 'completed', 'recovered', 'completed', 'completed', 'completed', 'completed', 'completed',
  'completed', 'completed', 'completed', 'completed', 'completed', 'completed', 'completed', 'completed', 'freezing', 'today',
];

export function UserDashboardView({
  tab,
  lang,
  onTabChange,
  onLangChange,
  onSelectAdventure,
  onOpenNordics,
  onOpenPublicDaily,
}: Props) {
  const sv = lang === 'sv';

  const [eventFilter, setEventFilter] = useState<'active' | 'scheduled' | 'completed'>('active');
  const [lbRouteFilter, setLbRouteFilter] = useState<string>('all');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    ADVENTURES.slice(0, 4).map((a) => a.id),
  );
  const [pendingFriends, setPendingFriends] = useState([
    { id: 'pf-1', name: 'Astrid Lindqvist', city: 'Stockholm', walks: 9, streak: 14 },
  ]);
  const [friends, setFriends] = useState([
    { id: 'f-1', name: 'Erik Holm', city: 'Göteborg', walks: 14, streak: 21 },
    { id: 'f-2', name: 'Maja Bergström', city: 'Stockholm', walks: 8, streak: 7 },
    { id: 'f-3', name: 'Oskar Nyström', city: 'Malmö', walks: 5, streak: 4 },
  ]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSent, setInviteSent] = useState<string | null>(null);

  const [profileName, setProfileName] = useState('Andy');
  const [profileEmail, setProfileEmail] = useState('andylegenki@gmail.com');
  const [notifWalks, setNotifWalks] = useState(true);
  const [notifDaily, setNotifDaily] = useState(true);
  const [notifFriends, setNotifFriends] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [installDone, setInstallDone] = useState(false);

  const navItems: Array<{ id: UserTab; label: string; icon: typeof LayoutGrid }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'events', label: sv ? 'Mina Event' : 'My Events', icon: Calendar },
    { id: 'leaderboards', label: sv ? 'Topplistor' : 'Leaderboards', icon: Trophy },
    { id: 'daily', label: sv ? 'Dagliga Utmaningar' : 'Daily Challenges', icon: Flame },
    { id: 'favorites', label: sv ? 'Favoriter' : 'Favorites', icon: Heart },
    { id: 'friends', label: sv ? 'Vänner' : 'Friends', icon: Users },
    { id: 'achievements', label: sv ? 'Prestationer' : 'Achievements', icon: Award },
    { id: 'settings', label: sv ? 'Inställningar' : 'Settings', icon: Settings },
    { id: 'install', label: sv ? 'Installera app' : 'Install App', icon: Smartphone },
  ];

  const userEvents = useMemo(
    () => [
      {
        id: 'ev-1',
        status: 'active' as const,
        adventure: ADVENTURES[2], // Hunt for the Lost Mask
        code: 'CW-4821',
        team: 'Nordic Foxes',
        players: 4,
        progressPct: 60,
        dateLabel: sv ? 'Pågående · Startad idag' : 'In progress · Started today',
      },
      {
        id: 'ev-2',
        status: 'scheduled' as const,
        adventure: ADVENTURES[5], // Heart of Gothenburg
        code: 'CW-9104',
        team: 'Haga Fika Crew',
        players: 3,
        progressPct: 0,
        dateLabel: sv ? 'Planerad · Lör 14:00' : 'Scheduled · Sat 14:00',
      },
      {
        id: 'ev-3',
        status: 'completed' as const,
        adventure: ADVENTURES[0], // Tourist's Lament
        code: 'CW-2039',
        team: 'Nordic Foxes',
        players: 4,
        progressPct: 100,
        dateLabel: sv ? 'Avslutad · 1 410 poäng' : 'Completed · 1,410 pts',
      },
      {
        id: 'ev-4',
        status: 'completed' as const,
        adventure: ADVENTURES[7], // King Hans
        code: 'CW-1187',
        team: 'Malmö Detectives',
        players: 2,
        progressPct: 100,
        dateLabel: sv ? 'Avslutad · 1 285 poäng' : 'Completed · 1,285 pts',
      },
    ],
    [sv],
  );

  const favoriteAdventures = useMemo(
    () => ADVENTURES.filter((a) => favoriteIds.includes(a.id)),
    [favoriteIds],
  );

  const activeEventsCount = userEvents.filter((e) => e.status === 'active').length;
  const scheduledEventsCount = userEvents.filter((e) => e.status === 'scheduled').length;
  const completedEventsCount = userEvents.filter((e) => e.status === 'completed').length;

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const acceptFriend = (id: string) => {
    const req = pendingFriends.find((p) => p.id === id);
    if (!req) return;
    setPendingFriends((prev) => prev.filter((p) => p.id !== id));
    setFriends((prev) => [{ ...req }, ...prev]);
  };

  const declineFriend = (id: string) => {
    setPendingFriends((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Mobile Horizontal Tab Strip */}
      <div className="no-scrollbar mb-5 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-ink text-white shadow-xs'
                  : 'border border-line bg-white text-ink-2 hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-7 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden rounded-2xl border border-line bg-white p-3 shadow-xs lg:sticky lg:top-24 lg:block">
          <div className="flex items-center gap-2.5 border-b border-line px-2 pb-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
              {profileName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-ink">{profileName}</div>
              <div className="truncate text-[11px] text-muted">{profileEmail}</div>
            </div>
          </div>

          <nav className="mt-2 space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? 'bg-brand-soft text-brand'
                      : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-3 space-y-0.5 border-t border-line pt-2.5">
            <button
              type="button"
              onClick={onOpenNordics}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>{sv ? 'Cluewalk hem' : 'Cluewalk home'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenNordics}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-muted hover:bg-surface-2 hover:text-red"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>{sv ? 'Logga ut' : 'Log out'}</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0 space-y-6">
          {tab === 'dashboard' && (
            <>
              <div>
                <h1 className="font-editorial text-3xl font-bold text-ink">
                  {sv ? `Välkommen, ${profileName}!` : `Welcome, ${profileName}!`}
                </h1>
                <p className="mt-1 text-sm text-muted">{profileEmail}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    label: sv ? 'Aktiva Event' : 'Active Events',
                    val: activeEventsCount,
                    icon: Play,
                    color: 'text-brand',
                    go: 'events' as UserTab,
                  },
                  {
                    label: sv ? 'Schemalagda Event' : 'Scheduled Events',
                    val: scheduledEventsCount,
                    icon: Calendar,
                    color: 'text-sky-600',
                    go: 'events' as UserTab,
                  },
                  {
                    label: sv ? 'Avslutade Event' : 'Completed Events',
                    val: completedEventsCount,
                    icon: Trophy,
                    color: 'text-amber-600',
                    go: 'events' as UserTab,
                  },
                  {
                    label: sv ? 'Favoriter' : 'Favorites',
                    val: favoriteAdventures.length,
                    icon: Heart,
                    color: 'text-rose-600',
                    go: 'favorites' as UserTab,
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <button
                      key={kpi.label}
                      type="button"
                      onClick={() => onTabChange(kpi.go)}
                      className="rounded-2xl border border-line bg-white p-4 text-left shadow-2xs transition hover:border-line-strong"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                        <Icon className={`h-3.5 w-3.5 ${kpi.color}`} />
                        <span>{kpi.label}</span>
                      </div>
                      <div className="font-editorial mt-2 text-2xl font-bold text-ink">{kpi.val}</div>
                    </button>
                  );
                })}
              </div>

              <div>
                <h2 className="font-editorial text-lg font-semibold text-ink">
                  {sv ? 'Snabbval' : 'Quick Actions'}
                </h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: sv ? 'Alla event' : 'All events', icon: Calendar, action: () => onTabChange('events') },
                    { label: sv ? 'Bläddra äventyr' : 'Browse walks', icon: Compass, action: onOpenNordics },
                    { label: sv ? 'Inställningar' : 'Settings', icon: Settings, action: () => onTabChange('settings') },
                    { label: sv ? 'Installera app' : 'Install app', icon: Smartphone, action: () => onTabChange('install') },
                  ].map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.label}
                        type="button"
                        onClick={qa.action}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand/30 bg-white px-4 py-2.5 text-xs font-semibold text-brand transition hover:bg-brand-soft"
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{qa.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Walk Resume Card */}
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xs">
                <div className="grid sm:grid-cols-[240px_minmax(0,1fr)]">
                  {userEvents[0].adventure.coverImage && (
                    <img
                      src={userEvents[0].adventure.coverImage}
                      alt=""
                      className="h-44 w-full object-cover sm:h-full"
                    />
                  )}
                  <div className="flex flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                        ● {sv ? 'Aktivt lagäventyr' : 'Active team walk'} · {userEvents[0].code}
                      </span>
                      <h3 className="font-editorial mt-2 text-xl font-bold text-ink">
                        {sv ? userEvents[0].adventure.titleSv : userEvents[0].adventure.titleEn}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {userEvents[0].team} · {userEvents[0].players}{' '}
                        {sv ? 'spelare' : 'players'} · {userEvents[0].adventure.city}
                      </p>
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px] font-semibold text-ink-2">
                          <span>{sv ? 'Framsteg' : 'Progress'}</span>
                          <span>6 / 10 {sv ? 'ledtrådar' : 'clues'}</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                          <div className="h-full w-3/5 rounded-full bg-brand" />
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectAdventure(userEvents[0].adventure)}
                        className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                      >
                        {sv ? 'Fortsätt äventyr →' : 'Continue walk →'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTabChange('daily')}
                        className="rounded-full border border-line bg-surface-2 px-4 py-2 text-xs font-semibold text-ink-2 hover:text-ink"
                      >
                        {sv ? 'Se 12-dagars streak' : 'View 12-day streak'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'events' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-editorial text-3xl font-bold text-ink">
                    {sv ? 'Mina Event' : 'My Events'}
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    {sv ? 'Hantera dina aktiva, planerade och avslutade vandringar.' : 'Manage your active, scheduled, and completed team walks.'}
                  </p>
                </div>
                <div className="flex rounded-full border border-line bg-surface-2 p-1 text-xs font-semibold">
                  {(['active', 'scheduled', 'completed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEventFilter(st)}
                      className={`rounded-full px-3 py-1 transition ${
                        eventFilter === st ? 'bg-white text-ink shadow-xs' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {st === 'active'
                        ? sv ? 'Aktiva' : 'Active'
                        : st === 'scheduled'
                          ? sv ? 'Planerade' : 'Scheduled'
                          : sv ? 'Avslutade' : 'Completed'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {userEvents
                  .filter((e) => e.status === eventFilter)
                  .map((ev) => (
                    <article
                      key={ev.id}
                      className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
                    >
                      {ev.adventure.coverImage && (
                        <img
                          src={ev.adventure.coverImage}
                          alt=""
                          className="aspect-[16/9] w-full object-cover"
                        />
                      )}
                      <div className="p-4">
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="text-brand">{ev.dateLabel}</span>
                          <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-ink-2">
                            {ev.code}
                          </span>
                        </div>
                        <h3 className="font-editorial mt-1.5 text-lg font-bold text-ink">
                          {sv ? ev.adventure.titleSv : ev.adventure.titleEn}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted">
                          {ev.team} · {ev.players} {sv ? 'spelare' : 'players'} · {ev.adventure.city}
                        </p>
                        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                          <span className="text-xs font-semibold text-ink-2">
                            {ev.progressPct}% {sv ? 'klart' : 'complete'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectAdventure(ev.adventure)}
                            className="text-xs font-semibold text-brand hover:underline"
                          >
                            {sv ? 'Öppna rutt →' : 'Open route →'}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </>
          )}

          {tab === 'leaderboards' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-editorial text-3xl font-bold text-ink">
                    {sv ? 'Topplistor' : 'Leaderboards'}
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    {sv ? 'Snabbaste lagen och högsta poängen i Norden.' : 'Top team scores and fastest completions across the Nordics.'}
                  </p>
                </div>
                <select
                  value={lbRouteFilter}
                  onChange={(e) => setLbRouteFilter(e.target.value)}
                  className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink"
                >
                  <option value="all">{sv ? 'Alla rutter' : 'All routes'}</option>
                  {ADVENTURES.slice(0, 6).map((a) => (
                    <option key={a.id} value={a.id}>
                      {sv ? a.titleSv : a.titleEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-hidden rounded-2xl border border-line bg-white">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-surface-2 text-xs font-semibold text-muted">
                      <th className="px-4 py-3">#</th>
                      <th className="px-3 py-3">{sv ? 'Lag' : 'Team'}</th>
                      <th className="hidden px-3 py-3 sm:table-cell">{sv ? 'Stad' : 'City'}</th>
                      <th className="px-3 py-3 text-right">{sv ? 'Poäng' : 'Points'}</th>
                      <th className="px-4 py-3 text-right">{sv ? 'Tid' : 'Time'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {[
                      { rank: 1, team: 'Skärgårdshjältarna', city: 'Stockholm', pts: 1465, time: '1h 12m', you: false },
                      { rank: 2, team: 'Nordic Foxes (You)', city: 'Stockholm', pts: 1410, time: '1h 18m', you: true },
                      { rank: 3, team: 'Haga Fika Crew', city: 'Göteborg', pts: 1380, time: '1h 24m', you: false },
                      { rank: 4, team: 'Gamla Stan Owls', city: 'Stockholm', pts: 1335, time: '1h 29m', you: false },
                      { rank: 5, team: 'Malmö Detectives', city: 'Malmö', pts: 1285, time: '1h 34m', you: false },
                    ].map((row) => (
                      <tr key={row.rank} className={row.you ? 'bg-brand-soft/60' : 'bg-white'}>
                        <td className="px-4 py-3">
                          {row.rank <= 3 ? (
                            <img
                              src={
                                row.rank === 1
                                  ? assetUrl('/images/medal_gold_96.png')
                                  : row.rank === 2
                                    ? assetUrl('/images/medal_silver_96.png')
                                    : assetUrl('/images/medal_bronze_96.png')
                              }
                              alt={`#${row.rank}`}
                              className="h-5 w-5 object-contain"
                            />
                          ) : (
                            <span className="text-xs font-semibold text-muted">{row.rank}</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-xs font-semibold text-ink">{row.team}</td>
                        <td className="hidden px-3 py-3 text-xs text-muted sm:table-cell">{row.city}</td>
                        <td className="px-3 py-3 text-right font-mono text-xs font-bold text-brand">{row.pts}</td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-ink-2">{row.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'daily' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-editorial text-3xl font-bold text-ink">
                    {sv ? 'Dagliga Utmaningar' : 'Daily Challenges'}
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    {sv ? 'Testa dina färdigheter varje dag och bygg din streak!' : 'Test your puzzle skills every day and build your Nordic streak.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenPublicDaily}
                  className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-hover"
                >
                  {sv ? 'Dagens utmaningar →' : "Play today's puzzles →"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    <Flame className="h-3.5 w-3.5 text-amber-500" />
                    <span>{sv ? 'Nuvarande Streak' : 'Current Streak'}</span>
                  </div>
                  <div className="font-editorial mt-2 text-2xl font-bold text-ink">12</div>
                  <div className="mt-1 text-[11px] text-muted">{sv ? 'Bästa: 19 dagar' : 'Best: 19 days'}</div>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand" />
                    <span>{sv ? 'Avklarade' : 'Completed'}</span>
                  </div>
                  <div className="font-editorial mt-2 text-2xl font-bold text-ink">28</div>
                  <div className="mt-1 text-[11px] text-muted">{sv ? '74% slutförda' : '74% completion'}</div>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    <Trophy className="h-3.5 w-3.5 text-sky-600" />
                    <span>{sv ? 'Totala Poäng' : 'Total Points'}</span>
                  </div>
                  <div className="font-editorial mt-2 text-2xl font-bold text-ink">2 480</div>
                  <div className="mt-1 text-[11px] text-brand">{sv ? 'Topp 15% i Sverige' : 'Top 15% in Sweden'}</div>
                </div>
                <div className="rounded-2xl border border-line bg-white p-4">
                  <div className="text-xs font-medium text-muted">{sv ? 'Framsteg' : 'Progress'}</div>
                  <div className="font-editorial mt-2 text-2xl font-bold text-ink">74%</div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full w-3/4 rounded-full bg-brand" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="font-editorial text-lg font-semibold text-ink">
                  {sv ? 'Din Streak-kalender (Senaste 60 dagarna)' : 'Your Streak Calendar (Last 60 Days)'}
                </h2>
                <div className="mt-3 grid grid-cols-15 gap-1.5 sm:grid-cols-20">
                  {SEEDED_STREAK_PATTERN.map((status, i) => (
                    <div
                      key={i}
                      title={`Day ${i + 1}: ${status}`}
                      className={`aspect-square rounded-md border transition hover:scale-110 ${STREAK_COLORS[status]}`}
                    />
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-ink-2">
                  {[
                    ['completed', sv ? 'Avklarad' : 'Completed'],
                    ['recovered', sv ? 'Återhämtning' : 'Recovered'],
                    ['freezing', sv ? 'Snart fryst' : 'Freezing soon'],
                    ['frozen', sv ? 'Fryst' : 'Frozen'],
                    ['missed', sv ? 'Ej avklarad' : 'Missed'],
                    ['before', sv ? 'Innan första' : 'Before first'],
                    ['today', sv ? 'Idag' : 'Today'],
                    ['saved', sv ? 'Streak räddad' : 'Streak saved'],
                  ].map(([k, lbl]) => (
                    <span key={k} className="inline-flex items-center gap-1.5">
                      <span
                        className={`inline-block h-3 w-3 rounded-xs border ${STREAK_COLORS[k as StreakCellStatus]}`}
                      />
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="font-editorial text-lg font-semibold text-ink">
                  {sv ? 'Senaste Utmaningarna' : 'Recent Challenges'}
                </h2>
                <div className="mt-3 divide-y divide-line">
                  {[
                    { name: sv ? 'Dagens Anagram · Gamla Stan' : 'Daily Anagram · Gamla Stan', date: sv ? 'Igår' : 'Yesterday', pts: '+120 pts' },
                    { name: sv ? 'Lös koden · Nobelcitat' : 'Crack the Code · Nobel Quote', date: sv ? '2 dagar sedan' : '2 days ago', pts: '+150 pts' },
                    { name: sv ? 'Robotarna · Nivå 4' : 'Ricochet Robots · Level 4', date: sv ? '3 dagar sedan' : '3 days ago', pts: '+110 pts' },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div>
                        <div className="text-xs font-semibold text-ink">{item.name}</div>
                        <div className="text-[11px] text-muted">{item.date}</div>
                      </div>
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                        {item.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'favorites' && (
            <>
              <div>
                <h1 className="font-editorial text-3xl font-bold text-ink">
                  {sv ? 'Favoriter' : 'Favorites'}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {sv ? 'Dina sparade stadsvandringar.' : 'Saved mystery walks you want to play next.'}
                </p>
              </div>
              {favoriteAdventures.length === 0 ? (
                <div className="rounded-2xl border border-line bg-white p-8 text-center">
                  <p className="text-sm text-muted">
                    {sv ? 'Inga favoriter sparade ännu.' : 'No favorite routes saved yet.'}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNordics}
                    className="mt-3 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white"
                  >
                    {sv ? 'Utforska rutter' : 'Browse routes'}
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {favoriteAdventures.map((adv) => (
                    <article
                      key={adv.id}
                      className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden">
                        {adv.coverImage && (
                          <img
                            src={adv.coverImage}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => toggleFavorite(adv.id)}
                          aria-label="Toggle favorite"
                          className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-rose-600 shadow-sm"
                        >
                          <Heart className="h-4 w-4 fill-rose-600" />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1 text-xs font-semibold text-brand">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{adv.city}</span>
                        </div>
                        <h3 className="font-editorial mt-1 text-lg font-bold text-ink">
                          {sv ? adv.titleSv : adv.titleEn}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onSelectAdventure(adv)}
                          className="mt-3 text-xs font-semibold text-brand hover:underline"
                        >
                          {sv ? 'Visa rutt →' : 'View route →'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'friends' && (
            <>
              <div>
                <h1 className="font-editorial text-3xl font-bold text-ink">
                  {sv ? 'Vänner' : 'Friends'}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {sv ? 'Bjud in vänner och jämför poäng och streaks.' : 'Invite friends to compare walk scores and daily streaks.'}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inviteEmail.trim()) return;
                  setInviteSent(inviteEmail.trim());
                  setInviteEmail('');
                }}
                className="flex flex-wrap gap-2 rounded-2xl border border-line bg-white p-4"
              >
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder={sv ? 'friend@example.com' : 'friend@example.com'}
                  className="min-w-[200px] flex-1 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-xs text-ink outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>{sv ? 'Bjud in vän' : 'Invite friend'}</span>
                </button>
                {inviteSent && (
                  <p className="w-full text-xs font-medium text-brand">
                    {sv ? `Inbjudan skickad till ${inviteSent}!` : `Invitation sent to ${inviteSent}!`}
                  </p>
                )}
              </form>

              {pendingFriends.length > 0 && (
                <div className="rounded-2xl border border-line bg-white p-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {sv ? 'Vänförfrågningar' : 'Pending Requests'}
                  </h2>
                  <div className="mt-3 space-y-2.5">
                    {pendingFriends.map((pf) => (
                      <div key={pf.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 p-3">
                        <div>
                          <div className="text-xs font-semibold text-ink">{pf.name}</div>
                          <div className="text-[11px] text-muted">{pf.city} · {pf.walks} walks</div>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => acceptFriend(pf.id)}
                            className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            {sv ? 'Acceptera' : 'Accept'}
                          </button>
                          <button
                            type="button"
                            onClick={() => declineFriend(pf.id)}
                            className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink-2"
                          >
                            {sv ? 'Avböj' : 'Decline'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                {friends.map((f) => (
                  <div key={f.id} className="flex items-center justify-between rounded-2xl border border-line bg-white p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                        {f.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-ink">{f.name}</div>
                        <div className="text-xs text-muted">{f.city} · {f.walks} walks</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      {f.streak}d
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'achievements' && (
            <>
              <div>
                <h1 className="font-editorial text-3xl font-bold text-ink">
                  {sv ? 'Prestationer' : 'Achievements'}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {sv ? 'Samla märken när du löser mysterier och bygger streaks.' : 'Unlock explorer badges as you solve city walks and daily streaks.'}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { title: sv ? 'Första Cluewalk' : 'First Cluewalk', desc: sv ? 'Slutförde ditt första stadsäventyr' : 'Completed your first outdoor mystery walk', unlocked: true, pct: 100 },
                  { title: sv ? '7-dagars Streak' : '7-Day Streak', desc: sv ? '7 dagliga utmaningar i rad' : 'Solved 7 daily challenges in a row', unlocked: true, pct: 100 },
                  { title: sv ? 'Gamla Stan-detektiv' : 'Gamla Stan Sleuth', desc: sv ? 'Löste alla 10 gåtor i Stockholm' : 'Solved all clues in historic Gamla Stan', unlocked: true, pct: 100 },
                  { title: sv ? 'Lagspelare' : 'Team Spirit', desc: sv ? 'Spelade med 4+ vänner i samma lag' : 'Completed a walk with a team of 4+ players', unlocked: true, pct: 100 },
                  { title: sv ? 'Nordisk Resenär' : 'Nordic Explorer', desc: sv ? 'Spela i 3 olika städer (2/3)' : 'Play walks in 3 different cities (2/3)', unlocked: false, pct: 66 },
                  { title: sv ? '30-dagars Mästare' : '30-Day Master', desc: sv ? 'Nå 30 dagars streak (12/30)' : 'Reach a 30-day puzzle streak (12/30)', unlocked: false, pct: 40 },
                ].map((ach) => (
                  <div
                    key={ach.title}
                    className={`rounded-2xl border p-4 ${
                      ach.unlocked ? 'border-brand/30 bg-white' : 'border-line bg-surface-2/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            ach.unlocked ? 'bg-brand-soft text-brand' : 'bg-white text-muted'
                          }`}
                        >
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-ink">{ach.title}</div>
                          <div className="text-xs text-muted">{ach.desc}</div>
                        </div>
                      </div>
                      {ach.unlocked && (
                        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">
                          {sv ? 'Upplåst' : 'Unlocked'}
                        </span>
                      )}
                    </div>
                    {!ach.unlocked && (
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${ach.pct}%` }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'settings' && (
            <>
              <div>
                <h1 className="font-editorial text-3xl font-bold text-ink">
                  {sv ? 'Inställningar' : 'Settings'}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {sv ? 'Profil, språk och aviseringar.' : 'Manage your profile, language preference, and notifications.'}
                </p>
              </div>

              <div className="space-y-5 rounded-2xl border border-line bg-white p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-ink-2">{sv ? 'Namn' : 'Display name'}</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-ink-2">Email</label>
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-sm text-ink outline-none focus:border-brand"
                    />
                  </div>
                </div>

                <div className="border-t border-line pt-4">
                  <div className="text-xs font-semibold text-ink-2">{sv ? 'Språk' : 'Language'}</div>
                  <div className="mt-2 inline-flex rounded-full border border-line bg-surface-2 p-1 text-xs font-semibold">
                    {(['en', 'sv'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onLangChange(code)}
                        className={`rounded-full px-3.5 py-1 uppercase ${
                          lang === code ? 'bg-ink text-white' : 'text-muted'
                        }`}
                      >
                        {code === 'en' ? 'English' : 'Svenska'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 border-t border-line pt-4">
                  {[
                    { label: sv ? 'Påminnelser om aktiva event' : 'Active walk reminders', val: notifWalks, set: setNotifWalks },
                    { label: sv ? 'Daglig utmanings-streak' : 'Daily challenge streak alerts', val: notifDaily, set: setNotifDaily },
                    { label: sv ? 'Vänaktivitet och topplistor' : 'Friend activity & leaderboard updates', val: notifFriends, set: setNotifFriends },
                  ].map((n) => (
                    <label key={n.label} className="flex cursor-pointer items-center justify-between gap-3 text-sm text-ink-2">
                      <span>{n.label}</span>
                      <input
                        type="checkbox"
                        checked={n.val}
                        onChange={(e) => n.set(e.target.checked)}
                        className="h-4 w-4 accent-brand"
                      />
                    </label>
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSavedToast(true);
                      window.setTimeout(() => setSavedToast(false), 2500);
                    }}
                    className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    {sv ? 'Spara ändringar' : 'Save changes'}
                  </button>
                  {savedToast && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
                      <Check className="h-3.5 w-3.5" />
                      {sv ? 'Sparat!' : 'Saved!'}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}

          {tab === 'install' && (
            <>
              <div>
                <h1 className="font-editorial text-3xl font-bold text-ink">
                  {sv ? 'Installera Cluewalk-appen' : 'Install the Cluewalk App'}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {sv
                    ? 'Lägg till Cluewalk på hemskärmen för snabb åtkomst och offline-stöd under promenaden.'
                    : 'Add Cluewalk to your home screen for full-screen gameplay and offline support during your walk.'}
                </p>
              </div>

              <div className="rounded-2xl border border-brand/30 bg-brand-soft p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-editorial text-lg font-bold text-ink">Cluewalk Web App (PWA)</div>
                    <div className="text-xs text-ink-2">
                      {sv ? 'Ingen App Store behövs · Tar under 5 MB' : 'No App Store needed · Under 5 MB'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInstallDone(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-brand-hover"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{installDone ? (sv ? 'Installerad!' : 'Added to Home Screen!') : (sv ? 'Installera nu' : 'Install Cluewalk App')}</span>
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white p-5">
                  <h3 className="font-editorial text-lg font-bold text-ink">iPhone / iPad (Safari)</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-ink-2">
                    <li>{sv ? 'Tryck på Dela-knappen längst ned i Safari.' : 'Tap the Share button at the bottom of Safari.'}</li>
                    <li>{sv ? 'Välj "Lägg till på hemskärmen".' : 'Scroll down and tap "Add to Home Screen".'}</li>
                    <li>{sv ? 'Tryck på "Lägg till" för att starta i helskärm.' : 'Tap "Add" to launch Cluewalk full-screen.'}</li>
                  </ol>
                </div>
                <div className="rounded-2xl border border-line bg-white p-5">
                  <h3 className="font-editorial text-lg font-bold text-ink">Android (Chrome)</h3>
                  <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-ink-2">
                    <li>{sv ? 'Öppna menyn (⋮) uppe till höger i Chrome.' : 'Tap the menu icon (⋮) in the top right of Chrome.'}</li>
                    <li>{sv ? 'Välj "Installera app" eller "Lägg till på startskärmen".' : 'Select "Install app" or "Add to Home screen".'}</li>
                    <li>{sv ? 'Bekräfta installationen.' : 'Confirm to add the Cluewalk icon.'}</li>
                  </ol>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
