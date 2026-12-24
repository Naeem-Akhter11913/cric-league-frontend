import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Search, Users, ArrowRight, Bookmark, Star, MapPin, Calendar, Swords, Zap,
  Check, Lock, Sparkles, Plus, Wand2, ChevronDown, Flame,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { browseTeams, fetchMyRequests, sendJoinRequest } from '../../store/action/membership.action';
import { getMyProfile } from '../../store/action/player.action';

const PAGE_SIZE = 12;
const MAX_ROSTER = 25; // same limit as the backend
const SCALE = 1.25; // resize all text and spacing together

const idOf = (v) => (v && typeof v === 'object' ? v._id : v);

// STATIC DATA: replace these with API fields later. They repeat across teams.
const SAMPLE = [
  { type: 'urgent', league: 'Noida Premier Division', org: 'NCR Cricket League • Registered Club', role: 'Middle-Order Batter & Part-Timer', category: 'batter', venue: 'Greater Noida Sports Complex, Ground 2', date: 'Jan 10, 2027 • 02:00 PM', format: '40-Over', ball: 'Leather Ball', fee: '₹200/player • Balls provided' },
  { type: 'trials', league: 'Corporate T20 Championship', org: 'Noida Corporate Sports Federation', role: 'Wicket-Keeper Batter', category: 'keeper', venue: 'Apex Sports Arena, Sector 122', date: 'Jan 16, 2027 • 09:00 AM', format: 'T20', ball: 'Net Session', fee: 'Free • Kit & refreshments provided' },
  { type: 'urgent', league: 'Weekend T20 Challenge', org: 'Noida District Cricket Club', role: 'Strike Bowler (New Ball)', category: 'pace', venue: 'Sector 62 Sports Complex, Noida', date: 'Jan 23, 2027 • 03:30 PM', format: 'T20', ball: 'Leather Ball', fee: '₹250/player • Tea & refreshments' },
  { type: 'urgent', league: 'Noida Super League', org: 'Noida Amateur League', role: 'Spin All-Rounder', category: 'allrounder', venue: 'Noida Stadium, Sector 21', date: 'Jan 24, 2027 • 01:00 PM', format: 'T20', ball: 'Leather Ball', fee: '₹200/player • Full kit provided' },
];

const STYLES = {
  joined: { head: 'In Playing XI • Confirmed', color: 'text-emerald-700', pill: 'border-emerald-200 bg-emerald-50', icon: Check },
  urgent: { head: 'Urgent Call', color: 'text-amber-700', pill: 'border-amber-200 bg-amber-50', icon: Zap },
  trials: { head: 'Open for Trials', color: 'text-violet-700', pill: 'border-violet-200 bg-violet-50', icon: Sparkles },
  full: { head: 'Squad Full', color: 'text-slate-500', pill: 'border-slate-200 bg-slate-100', icon: Lock },
};

const FILTERS = [
  ['all', 'All Calls'], ['joined', 'In Playing XI'], ['urgent', 'Need Players'], ['pace', 'Pace Bowlers'],
  ['batter', 'Batters'], ['allrounder', 'All-Rounders'], ['keeper', 'Keepers'],
];
const matches = (c, key) => key === 'all' || c.type === key || c.category === key;

const btn = 'inline-flex h-[26px] items-center gap-2 rounded-md px-2.5 text-[11px] font-medium';
const disabledBtn = `${btn} border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed`;

export default function FindTeams() {
  const dispatch = useAppDispatch();
  const { browse, browseLoading, myRequests } = useAppSelector((s) => s.membership);
  const profile = useAppSelector((s) => s.players.profile);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');     // debounced value
  const [page, setPage] = useState(1);
  const [sendingId, setSendingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [format, setFormat] = useState('');
  const [saved, setSaved] = useState([]);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { dispatch(browseTeams({ search: query || undefined, page, limit: PAGE_SIZE })); }, [query, page]);
  useEffect(() => { dispatch(fetchMyRequests()); dispatch(getMyProfile()); }, []);

  const myTeamId = idOf(profile?.currentTeam);
  const pendingTeamIds = useMemo(
    () => new Set(myRequests.filter((r) => r.status === 'pending').map((r) => String(idOf(r.teamId)))),
    [myRequests]
  );
  const totalPages = Math.max(1, Math.ceil((browse.total || 0) / PAGE_SIZE));

  const requestToJoin = async (team) => {
    setSendingId(team._id);
    try {
      await dispatch(sendJoinRequest({ teamId: team._id })).unwrap();
      toast.success(`Request sent to ${team.name}`);
      dispatch(fetchMyRequests());
    } catch (msg) {
      toast.error(typeof msg === 'string' ? msg : 'Could not send request');
    } finally {
      setSendingId(null);
    }
  };

  const isMine = (team) => !!myTeamId && String(myTeamId) === String(team._id);

  const action = (team) => {
    if (isMine(team))
      return <span className={`${btn} border border-emerald-300 bg-emerald-50 text-emerald-700`}><Check size={12} /> Joined • View XI <Users size={12} /></span>;
    if (myTeamId) return <button disabled className={disabledBtn}>Leave your team first</button>;
    if (pendingTeamIds.has(String(team._id)))
      return <button disabled className={`${btn} bg-amber-50 text-amber-600 cursor-not-allowed`}>Request pending</button>;
    if (team.playerCount >= MAX_ROSTER) return <button disabled className={disabledBtn}>Squad Full • Closed</button>;
    return (
      <button onClick={() => requestToJoin(team)} disabled={sendingId === team._id}
        className={`${btn} bg-gradient-to-r from-indigo-600 to-violet-500 text-white shadow-md disabled:opacity-60`}>
        {sendingId === team._id ? 'Sending...' : 'Join Squad'} <Wand2 size={12} />
      </button>
    );
  };

  const cards = browse.items.map((team, i) => {
    const extra = SAMPLE[i % SAMPLE.length];
    const type = isMine(team) ? 'joined' : team.playerCount >= MAX_ROSTER ? 'full' : extra.type;
    return { ...extra, type, team };
  });
  const visible = cards.filter((c) => matches(c, filter) && (!format || c.format === format));

  return (
    <div className="h-full overflow-y-auto bg-slate-50">
      <div className="mx-auto max-w-[1344px] p-[33px] text-slate-800" style={{ zoom: SCALE }}>
        <h1 className="text-[21px] font-bold text-slate-900">Match Squad Calls & Player Trials</h1>
        <p className="text-xs text-slate-600">Find local teams needing players for upcoming matches, nets, and tournaments.</p>

        <div className="mt-4 mb-[18px] flex flex-wrap items-end justify-between gap-3">
          <div className="flex max-w-[440px] flex-wrap gap-[7px]">
            {FILTERS.map(([key, label]) => (
              <button key={key} onClick={() => setFilter(key)}
                className={`flex h-[23px] items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium ${filter === key ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white'}`}>
                {key === 'joined' && <span className="size-1.5 rounded-full bg-emerald-500" />}
                {key === 'urgent' && <Flame size={11} className="text-orange-500" />}
                {label}
                {['all', 'joined', 'urgent'].includes(key) && ` (${cards.filter((c) => matches(c, key)).length})`}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <div className="relative">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search roles, clubs, grounds..."
                className="h-[29px] w-[242px] rounded-md border border-slate-200 bg-white pl-2.5 pr-8 text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              <Search size={12} className="absolute right-2.5 top-[9px] text-slate-500" />
            </div>
            <div className="relative">
              <select value={format} onChange={(e) => setFormat(e.target.value)}
                className="h-[29px] appearance-none rounded-md border border-slate-200 bg-white pl-2.5 pr-8 text-[11px] font-medium">
                <option value="">Format</option><option>T20</option><option>40-Over</option>
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-[9px]" />
            </div>
            <button className="flex h-[29px] items-center gap-2 rounded-md bg-gradient-to-r from-indigo-600 to-violet-500 px-3 text-[11px] font-medium text-white shadow-md">
              <Plus size={12} /> Post Squad Call
            </button>
          </div>
        </div>

        {/* {myTeamId && (
          <p className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-700">
            You are already in a team. To join another one, leave your current team first (My Team page).
          </p>
        )} */}

        {browseLoading && !browse.items.length ? (
          <p className="text-xs text-slate-500">Loading teams...</p>
        ) : !visible.length ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
            No teams found{query ? ` for "${query}"` : ''}.
          </div>
        ) : (
          <div className="grid gap-[17px] sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((c) => {
              const { team } = c;
              const s = STYLES[c.type];
              const PillIcon = s.icon;
              const spots = MAX_ROSTER - team.playerCount;
              const head = c.type === 'urgent' ? `${s.head} • ${spots} ${spots === 1 ? 'Spot' : 'Spots'} Left` : s.head;
              const starred = saved.includes(team._id);
              const SaveIcon = c.type === 'joined' ? Bookmark : Star;
              const rows = [
                [MapPin, c.venue],
                [Calendar, `${c.type === 'trials' ? 'Trial' : 'Match'} Date: ${c.date}`],
                [Swords, `Format: ${c.format} • ${c.ball}`],
                [Users, `Squad: ${team.playerCount}/${MAX_ROSTER} players`],
                [Zap, `Match Fee: ${c.fee}`],
              ];
              return (
                <article key={team._id} className="relative flex flex-col rounded-xl border border-slate-200 bg-white p-[17px] shadow-sm">
                  <button aria-label="Save" aria-pressed={starred}
                    onClick={() => setSaved((l) => (starred ? l.filter((x) => x !== team._id) : [...l, team._id]))}
                    className="absolute right-[17px] top-[17px]">
                    <SaveIcon size={15} className={starred ? 'fill-amber-400 text-amber-400' : 'text-slate-500'} />
                  </button>
                  <p className={`text-[10px] font-semibold uppercase ${s.color}`}>{head}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                    <span className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${s.pill} ${s.color}`}><PillIcon size={10} /> {head}</span>
                    <span>• {c.league}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2.5">
                    {team.logoUrl ? (
                      <img src={team.logoUrl} alt="" className="size-8 rounded-lg border border-slate-200 object-cover" />
                    ) : (
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-indigo-50 text-[11px] font-bold text-indigo-600">{team.name.slice(0, 2).toUpperCase()}</div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{team.name}</p>
                      <p className="truncate text-[11px] text-slate-600">{c.org}</p>
                    </div>
                  </div>
                  <h2 className="mt-3.5 mb-2 text-sm font-semibold">{c.role}</h2>
                  <ul className="text-[11px] leading-[15px]">
                    {rows.map(([Icon, text], i) => (
                      <li key={i} className={`flex items-center gap-1.5 ${i === 0 ? 'mb-1.5' : ''}`}><Icon size={12} className="shrink-0 text-slate-500" /> {text}</li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                    {action(team)}
                    <button className="flex items-center gap-2 text-[11px] font-medium">Match Details <ArrowRight size={12} /></button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3 text-xs">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-md border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40">Previous</button>
            <span className="text-slate-500">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-md border border-slate-200 bg-white px-3 py-1.5 disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}