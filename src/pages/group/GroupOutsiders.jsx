import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  LayoutGrid,
  List,
  MapPin,
  Search,
  Send,
  Shield,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchOutsiders,
  fetchSentInvites,
  fetchIncoming,
  sendInvite,
  cancelInvite,
} from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';

const PAGE_SIZE = 20;
const TYPES = [
  { value: '', label: 'All players' },
  { value: 'batter', label: 'Batters' },
  { value: 'bowler', label: 'Bowlers' },
  { value: 'all_rounder', label: 'All-rounders' },
  { value: 'wicket_keeper', label: 'Keepers' },
];

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-600',
  'from-emerald-500 to-teal-500',
  'from-sky-500 to-blue-600',
  'from-orange-500 to-amber-500',
  'from-violet-500 to-purple-600',
  'from-cyan-500 to-teal-600',
  'from-rose-500 to-pink-500',
];
const avatarGradient = (s = '') =>
  AVATAR_GRADIENTS[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_GRADIENTS.length];

const initials = (name = '?') =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const roleBadgeStyle = (label = '') => {
  if (/all/i.test(label)) return 'border-indigo-100 bg-indigo-50 text-indigo-700';
  if (/bat/i.test(label)) return 'border-emerald-100 bg-emerald-50 text-emerald-700';
  if (/keep/i.test(label)) return 'border-amber-100 bg-amber-50 text-amber-700';
  if (/bowl/i.test(label)) return 'border-sky-100 bg-sky-50 text-sky-700';
  return 'border-slate-200 bg-slate-100 text-slate-600';
};

const formatStyle = (val = '') =>
  val.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function PlayerCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-slate-200/70" />
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-slate-200/70" />
          <div className="h-4 w-16 rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <div className="h-5 w-20 rounded-full bg-slate-100" />
        <div className="h-5 w-24 rounded-full bg-slate-100" />
      </div>
      <div className="mt-5 h-9 w-full rounded-xl bg-slate-100" />
    </div>
  );
}

// PAGE 2 (captain + organizer): players who belong to nobody yet. Invite them; once they accept they are internal.
export default function GroupOutsiders() {
  const dispatch = useAppDispatch();
  const { outsiders, outsidersLoading, sentInvites, incoming } = useAppSelector((s) => s.group);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [view, setView] = useState('grid'); // 'grid' | 'list'

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(
      fetchOutsiders({
        search: query || undefined,
        playerType: type || undefined,
        page,
        limit: PAGE_SIZE,
      })
    );
  }, [query, type, page, dispatch]);

  useEffect(() => {
    dispatch(fetchSentInvites({ status: 'pending' }));
    dispatch(fetchIncoming({ status: 'pending' }));
  }, [dispatch]);

  const inviteOf = useMemo(
    () => Object.fromEntries((sentInvites || []).map((i) => [i.playerId?._id, i])),
    [sentInvites]
  );
  const askedToJoin = useMemo(
    () => new Set((incoming || []).map((r) => r.playerId?._id)),
    [incoming]
  );

  const invite = async (p) => {
    setBusyId(p._id);
    try {
      await dispatch(sendInvite({ playerId: p._id })).unwrap();
      toast.success(`Invitation sent to ${p.userId?.name || 'player'}`);
      dispatch(fetchSentInvites({ status: 'pending' }));
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  const cancel = async (inv, playerId) => {
    setBusyId(playerId);
    try {
      await dispatch(cancelInvite(inv._id)).unwrap();
      toast.success('Invitation cancelled');
      dispatch(fetchSentInvites({ status: 'pending' }));
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  const renderAction = (p, compact = false) => {
    if (askedToJoin.has(p._id)) {
      return (
        <Link
          to="/dashboard/group-requests"
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 font-semibold text-amber-800 transition hover:bg-amber-100 ${
            compact ? 'px-3 py-1.5 text-xs' : 'w-full py-2 text-xs'
          }`}
        >
          <UserCheck size={13} />
          Review request
        </Link>
      );
    }

    const sent = inviteOf[p._id];
    if (sent) {
      return (
        <div className={`flex items-center gap-2 ${compact ? 'justify-end' : 'justify-between'}`}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            <Clock size={12} />
            Invited
          </span>
          <button
            type="button"
            onClick={() => cancel(sent, p._id)}
            disabled={busyId === p._id}
            className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
          >
            {busyId === p._id ? '...' : 'Cancel'}
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => invite(p)}
        disabled={busyId === p._id}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:opacity-60 ${
          compact ? 'px-3.5 py-1.5 text-xs' : 'w-full py-2 text-xs'
        }`}
      >
        <UserPlus size={13} />
        {busyId === p._id ? 'Sending...' : 'Invite to group'}
      </button>
    );
  };

  const items = outsiders.items || [];
  const total = outsiders.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1
  );

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F9] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Outside Players</h1>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {total}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Free agents not in any group yet. Once they accept, they join your internal players.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search players..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Summary strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Globe size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-400">Available Players</p>
              <p className="text-xl font-bold text-slate-900">{total}</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Send size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-400">Pending Sent Invites</p>
              <p className="text-xl font-bold text-slate-900">{sentInvites?.length || 0}</p>
            </div>
          </div>
          <Link
            to="/dashboard/group-requests"
            className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <UserCheck size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Incoming Requests</p>
                <p className="text-xl font-bold text-slate-900">{incoming?.length || 0}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-slate-300" />
          </Link>
        </div>

        {/* Filter chips + view toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {TYPES.map((t) => {
              const active = type === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    setType(t.value);
                    setPage(1);
                  }}
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="hidden items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm sm:flex">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition ${
                view === 'grid'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              className={`rounded-lg p-1.5 transition ${
                view === 'list'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <List size={15} />
            </button>
          </div>
        </div>

        {/* Content: Skeleton / Empty / List / Grid */}
        {outsidersLoading && !items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <PlayerCardSkeleton key={i} />
            ))}
          </div>
        ) : !items.length ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Users size={22} />
            </div>
            <p className="text-sm font-semibold text-slate-800">No outside players found</p>
            <p className="mt-1 text-xs text-slate-500">
              {query || type
                ? 'Try clearing your search or selecting another role filter.'
                : 'There are no unassigned players available right now.'}
            </p>
            {(query || type) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setType('');
                  setPage(1);
                }}
                className="mt-3 text-xs font-semibold text-indigo-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : view === 'list' ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-3 font-medium">Player</th>
                    <th className="px-5 py-3 font-medium">Styles</th>
                    <th className="px-5 py-3 font-medium">City</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {items.map((p) => {
                    const name = p.userId?.name || 'Player';
                    const roleLabel = TYPE_LABEL[p.playerType] || 'Role not set';
                    return (
                      <tr key={p._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(
                                name
                              )} text-xs font-semibold text-white`}
                            >
                              {initials(name)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">{name}</p>
                              <span
                                className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${roleBadgeStyle(
                                  roleLabel
                                )}`}
                              >
                                {roleLabel}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                            {p.battingStyle && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5">
                                Bat: {formatStyle(p.battingStyle)}
                              </span>
                            )}
                            {p.bowlingStyle && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5">
                                Bowl: {formatStyle(p.bowlingStyle)}
                              </span>
                            )}
                            {p.isWicketKeeper && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                                <Shield size={11} />
                                Keeper
                              </span>
                            )}
                            {!p.battingStyle && !p.bowlingStyle && !p.isWicketKeeper && (
                              <span className="text-slate-400">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {p.personalInfo?.city || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-right">{renderAction(p, true)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((p) => {
              const name = p.userId?.name || 'Player';
              const roleLabel = TYPE_LABEL[p.playerType] || 'Role not set';
              return (
                <div
                  key={p._id}
                  className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(
                          name
                        )} text-sm font-semibold text-white shadow-sm`}
                      >
                        {initials(name)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">{name}</p>
                        <span
                          className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${roleBadgeStyle(
                            roleLabel
                          )}`}
                        >
                          {roleLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                    {p.battingStyle && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        Bat: {formatStyle(p.battingStyle)}
                      </span>
                    )}
                    {p.bowlingStyle && (
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        Bowl: {formatStyle(p.bowlingStyle)}
                      </span>
                    )}
                    {p.isWicketKeeper && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-medium text-amber-700">
                        <Shield size={11} />
                        Keeper
                      </span>
                    )}
                    {p.personalInfo?.city && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
                        <MapPin size={11} className="text-slate-400" />
                        {p.personalInfo.city}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto border-t border-slate-100 pt-4 mt-4">
                    {renderAction(p)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-500">
              Page <span className="font-semibold text-slate-700">{page}</span> of{' '}
              <span className="font-semibold text-slate-700">{totalPages}</span>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              {pages.map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setPage(n)}
                  className={`h-8 min-w-8 rounded-lg border px-2.5 text-xs font-semibold transition ${
                    n === page
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}