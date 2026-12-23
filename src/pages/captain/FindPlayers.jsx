import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Search, UserPlus, Users, MapPin, Clock, CheckCircle2, AlertCircle, LayoutGrid,
  Info, ChevronLeft, ChevronRight, MoreHorizontal,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchFreeAgents, fetchMyTeam } from '../../store/action/captain.action';
import { sendInvite, fetchSentInvites, cancelInvite } from '../../store/action/membership.action';

const PAGE_SIZE = 20;
const MAX_ROSTER = 25;

/* ---------- Cricket icons (lucide has none) ---------- */
const BatIcon = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M6 18 15.5 8.5" strokeWidth="5.5" />
    <path d="m17 7 4-4" strokeWidth="2.5" />
  </svg>
);

const BallIcon = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="M7 19C9 12 12 9 19 7M5 16C7 10 10 7 16 5" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const CrossedBatsIcon = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="m4 4 11 11M20 4 9 15" strokeWidth="3.5" />
    <path d="m15 15 5 5M9 15l-5 5" strokeWidth="2.2" />
  </svg>
);

const StumpsIcon = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M6 7v14M12 7v14M18 7v14M5 3h5M14 3h5" />
  </svg>
);

const TYPES = [
  { value: '', label: 'All', Icon: LayoutGrid },
  { value: 'batter', label: 'Batters', Icon: BatIcon },
  { value: 'bowler', label: 'Bowlers', Icon: BallIcon },
  { value: 'all_rounder', label: 'All-rounders', Icon: CrossedBatsIcon },
  { value: 'wicket_keeper', label: 'Keepers', Icon: StumpsIcon },
];

const ROLE = {
  batter: { label: 'Batter', Icon: BatIcon, cls: 'bg-blue-100 text-blue-800' },
  bowler: { label: 'Bowler', Icon: BallIcon, cls: 'bg-rose-100 text-rose-800' },
  all_rounder: { label: 'All-rounder', Icon: CrossedBatsIcon, cls: 'bg-green-100 text-green-800' },
  wicket_keeper: { label: 'Wicket-keeper', Icon: StumpsIcon, cls: 'bg-violet-100 text-violet-800' },
};

const errText = (e) => (typeof e === 'string' ? e : 'Something went wrong');
const pretty = (v) => (v ? v.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '—');

// 1 2 3 4 5 ... / ... 6 7 8 ... / ... 4 5 6 7 8
const getPages = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'end'];
  if (current >= total - 3) return ['start', total - 4, total - 3, total - 2, total - 1, total];
  return ['start', current - 1, current, current + 1, 'end'];
};

/* ---------- Header artwork ---------- */
const HeaderArt = () => (
  <svg viewBox="0 0 700 250" preserveAspectRatio="xMaxYMax slice" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 md:block" aria-hidden="true">
    <path d="M0 250Q230 110 700 100V250Z" fill="#c7bfff" opacity=".45" />
    <path d="M80 250Q350 150 700 160V250Z" fill="#a99cfa" opacity=".35" />
    <path d="M40 250Q90 130 230 95M110 250Q140 150 250 110" stroke="#8b7cf6" strokeWidth="14" strokeLinecap="round" fill="none" opacity=".4" />
    {/* floodlights */}
    {[[80, 50], [640, 45]].map(([x, y]) => (
      <g key={x} fill="#8b80e8">
        <rect x={x + 21} y={y + 40} width="5" height="80" />
        {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
          <rect key={`${r}${c}`} x={x + c * 13} y={y + r * 13} width="10" height="10" rx="2" />
        )))}
      </g>
    ))}
    {/* batter */}
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M255 30 325 90" stroke="#d99a5b" strokeWidth="28" />
      <path d="M325 90 350 110" stroke="#1e3a8a" strokeWidth="11" />
      <path d="M430 215 380 250M455 215 505 250" stroke="#1e3a8a" strokeWidth="34" />
      <path d="M415 125 455 205" stroke="#1d4ed8" strokeWidth="62" />
      <path d="M410 125 385 160 355 115M440 120 410 150 360 118" stroke="#c98760" strokeWidth="17" />
      <path d="M410 125 392 150M440 120 420 140" stroke="#1d4ed8" strokeWidth="24" />
      <path d="M345 108 362 122" stroke="#f1f5f9" strokeWidth="24" />
    </g>
    <circle cx="418" cy="80" r="23" fill="#c98760" />
    <path d="M392 77a26 28 0 0 1 52-2l-2 14-10-14z" fill="#1e3a8a" />
    <path d="M396 82h24v24M398 94h22" stroke="#cbd5e1" strokeWidth="3" fill="none" />
    <circle cx="575" cy="100" r="22" fill="#be123c" />
    <path d="M562 118Q566 92 591 84" stroke="#fecdd3" strokeWidth="3" fill="none" />
  </svg>
);

const Chip = ({ Icon, children }) => (
  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-700">
    <Icon size={12} className="text-slate-500" />
    {children}
  </span>
);

const Avatar = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  const base = 'h-12 w-12 shrink-0 rounded-full';
  if (src && !failed) {
    return <img src={src} alt={name} onError={() => setFailed(true)} className={`${base} object-cover`} />;
  }
  return (
    <div className={`${base} flex items-center justify-center bg-indigo-100 text-sm font-bold text-indigo-600`}>
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
};

// Free agents. The captain invites; the player accepts or declines (so nobody is added without agreeing).
export default function FindPlayers() {
  const dispatch = useAppDispatch();
  const { players, playersLoading, myTeam, teamLoaded } = useAppSelector((s) => s.captain);
  const { sentInvites } = useAppSelector((s) => s.membership);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchFreeAgents({ search: query || undefined, playerType: type || undefined, page, limit: PAGE_SIZE }));
  }, [query, type, page]);

  useEffect(() => { dispatch(fetchMyTeam()); dispatch(fetchSentInvites({ status: 'pending' })); }, []);

  // Ctrl/⌘ + K focuses the search box
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // playerId -> the pending invitation I already sent to that player
  const inviteByPlayer = useMemo(() => {
    const m = {};
    sentInvites.forEach((i) => { m[i.playerId?._id] = i; });
    return m;
  }, [sentInvites]);

  const rosterCount = myTeam?.players?.length || 0;
  const rosterFull = rosterCount >= MAX_ROSTER;
  const spotsLeft = Math.max(0, MAX_ROSTER - rosterCount);

  const invite = async (p) => {
    setBusyId(p._id);
    try {
      await dispatch(sendInvite({ playerId: p._id })).unwrap();
      toast.success(`Invitation sent to ${p.userId?.name || 'player'}`);
      dispatch(fetchSentInvites({ status: 'pending' }));
    } catch (e) {
      toast.error(errText(e)); // e.g. "This player already asked to join. Approve the request in Join Requests."
    } finally {
      setBusyId(null);
    }
  };

  const cancel = async (inviteId, playerId) => {
    setBusyId(playerId);
    try {
      await dispatch(cancelInvite(inviteId)).unwrap();
      toast.success('Invitation cancelled');
      dispatch(fetchSentInvites({ status: 'pending' }));
    } catch (e) {
      toast.error(errText(e));
    } finally {
      setBusyId(null);
    }
  };

  const action = (p) => {
    if (teamLoaded && !myTeam) return <p className="py-2 text-center text-xs text-slate-500">Create your team to invite players.</p>;
    const sent = inviteByPlayer[p._id];
    if (sent) {
      return (
        <div className="flex h-9 items-stretch overflow-hidden rounded-lg bg-slate-100">
          <span className="flex flex-[3] items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-700">
            <Clock size={14} /> Invited
          </span>
          <button onClick={() => cancel(sent._id, p._id)} disabled={busyId === p._id}
            className="flex-1 text-xs font-medium text-slate-600 hover:underline hover:text-indigo-700 disabled:opacity-50">
            Cancel
          </button>
        </div>
      );
    }
    if (rosterFull) return <button disabled className="h-9 w-full cursor-not-allowed rounded-lg bg-slate-100 text-xs text-slate-400">Your team is full</button>;
    return (
      <button onClick={() => invite(p)} disabled={busyId === p._id || !myTeam}
        className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-[#4f35f0] to-[#3b1fd6] text-[13px] font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60">
        <UserPlus size={15} /> {busyId === p._id ? 'Sending...' : 'Invite to Team'}
      </button>
    );
  };

  const total = players.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(page * PAGE_SIZE, total);
  const navBtn = 'inline-flex h-8 items-center gap-1 rounded-lg border border-indigo-100 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400';

  return (
    <div className="h-full overflow-y-auto bg-[#f7f6fe] p-4 sm:p-5">
      {/* Header banner */}
      <div className="relative mb-4 overflow-hidden rounded-xl bg-gradient-to-r from-[#f5f4ff] to-[#e4e0ff] p-4 sm:p-5">
        <HeaderArt />
        <div className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5b3df5] to-[#3b1fd6] text-white ring-4 ring-indigo-200/70">
            <Users size={24} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-indigo-950 sm:text-2xl">Find Players</h1>
            <p className="text-xs text-slate-600 sm:text-sm">Invite free agents to your team. They join once they accept.</p>
          </div>
        </div>

        {myTeam && (
          <div className="relative mt-4 flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs text-slate-700">
                <Users size={15} fill="currentColor" />
                <span>Your Team: <b className="ml-1">{rosterCount} / {MAX_ROSTER}</b> Players</span>
              </div>
              <div className="hidden h-6 w-px bg-indigo-200 sm:block" />
              <div className="h-2 w-40 overflow-hidden rounded-full bg-indigo-200"
                role="progressbar" aria-valuenow={rosterCount} aria-valuemin={0} aria-valuemax={MAX_ROSTER}>
                <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.min(100, (rosterCount / MAX_ROSTER) * 100)}%` }} />
              </div>
            </div>
            <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${rosterFull ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-800'}`}>
              {rosterFull
                ? <><AlertCircle size={15} /> Roster Full</>
                : <><CheckCircle2 size={16} className="fill-green-600 text-white" /> Roster Available ({spotsLeft} {spotsLeft === 1 ? 'Spot' : 'Spots'} Left)</>}
            </div>
          </div>
        )}
      </div>

      {/* Search + filters */}
      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-sm xl:flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search players by name..."
            className="h-9 w-full rounded-lg border border-indigo-100 bg-white pl-9 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          <kbd className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded bg-indigo-50 px-1.5 py-0.5 font-sans text-[11px] text-slate-500 sm:block">⌘ K</kbd>
        </div>

        <div className="flex flex-wrap gap-2">
          {TYPES.map(({ value, label, Icon }) => (
            <button key={value} onClick={() => { setType(value); setPage(1); }} aria-pressed={type === value}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${type === value
                ? 'border-transparent bg-gradient-to-b from-[#4f35f0] to-[#3b1fd6] text-white'
                : 'border-indigo-100 bg-white text-slate-700 hover:bg-indigo-50'}`}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Player cards */}
      {!players.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {playersLoading ? 'Loading...' : 'No free agents match your search.'}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-3">
          {players.items.map((p) => {
            const name = p.userId?.name || 'Player';
            const role = ROLE[p.playerType];
            const { city, state } = p.personalInfo || {};
            const location = [city, state].filter(Boolean).join(', ');
            const isKeeper = p.isWicketKeeper || p.playerType === 'wicket_keeper';
            return (
              <div key={p._id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
                <div className="flex items-center gap-3">
                  {/* change p.userId?.avatar if your photo field has a different name */}
                  <Avatar src={p.userId?.avatar} name={name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <p className="max-w-full truncate text-sm font-bold text-slate-900">{name}</p>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${role?.cls || 'bg-slate-100 text-slate-600'}`}>
                        {role && <role.Icon size={11} />}
                        {role?.label || 'Role not set'}
                      </span>
                    </div>
                    {location && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin size={12} /> {location}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Chip Icon={BatIcon}>Bat: {pretty(p.battingStyle)}</Chip>
                  <Chip Icon={BallIcon}>Bowl: {pretty(p.bowlingStyle)}</Chip>
                  {isKeeper && <Chip Icon={StumpsIcon}>Keeper</Chip>}
                </div>

                <div className="mt-auto">{action(p)}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer + pagination */}
      {total > 0 && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm lg:flex-row lg:justify-between">
          <p className="flex items-center gap-2 text-xs text-slate-600">
            <Info size={15} />
            <span>Showing <b className="text-slate-900">{from} – {to}</b> of <b className="text-slate-900">{total}</b> players</span>
          </p>

          {totalPages > 1 && (
            <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={navBtn}>
                <ChevronLeft size={14} /> Previous
              </button>
              {getPages(page, totalPages).map((n) => (typeof n === 'string' ? (
                <span key={n} className="px-2 text-slate-500"><MoreHorizontal size={16} /></span>
              ) : (
                <button key={n} onClick={() => setPage(n)} aria-current={n === page ? 'page' : undefined}
                  className={`h-8 min-w-8 rounded-lg border px-2 text-xs font-semibold ${n === page
                    ? 'border-transparent bg-gradient-to-b from-[#4f35f0] to-[#3b1fd6] text-white'
                    : 'border-indigo-100 bg-white text-slate-800 hover:bg-indigo-50'}`}>
                  {n}
                </button>
              )))}
              <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className={navBtn}>
                Next <ChevronRight size={14} />
              </button>
            </nav>
          )}

          {/* keeps the pagination centred on wide screens */}
          <div className="hidden w-40 lg:block" />
        </div>
      )}
    </div>
  );
}