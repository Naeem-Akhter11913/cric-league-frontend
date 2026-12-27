import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  RotateCcw,
  Search,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMembers, removeMember } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';
import InternalPlayerRegistration from '../../components/InternalPlayerRegistration';
import { registerPlayer } from '../../store/action/auth.action';
import { clearAuthError, clearAuthSuccess } from '../../store/Slice/authSlice';

const PAGE_SIZE = 20;

const AVATAR_GRADIENTS = [
  'from-emerald-500 to-teal-500',
  'from-orange-500 to-amber-500',
  'from-violet-500 to-purple-600',
  'from-sky-500 to-blue-600',
  'from-indigo-500 to-violet-600',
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
  if (/all/i.test(label)) return 'bg-indigo-50 text-indigo-700 border-indigo-100';
  if (/bat/i.test(label)) return 'bg-teal-50 text-teal-700 border-teal-100';
  if (/keep/i.test(label)) return 'bg-cyan-50 text-cyan-700 border-cyan-100';
  if (/bowl/i.test(label)) return 'bg-violet-50 text-violet-700 border-violet-100';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const Chip = ({ active, onClick, count, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition ${
      active
        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
    }`}
  >
    <span>{children}</span>
    {count != null && (
      <span
        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
          active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
        }`}
      >
        {count}
      </span>
    )}
  </button>
);

const FilterSelect = ({ label, value, onChange, options }) => (
  <div className="relative">
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-600 shadow-sm outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
    >
      <option value="">{label}: All</option>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
    <ChevronDown
      size={14}
      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
    />
  </div>
);

function PlayerCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-slate-200/70" />
        <div className="space-y-2">
          <div className="h-4 w-28 rounded bg-slate-200/70" />
          <div className="h-4 w-16 rounded-full bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-2/3 rounded bg-slate-100" />
      </div>
      <div className="mt-4 h-8 w-full rounded-xl bg-slate-100" />
    </div>
  );
}

// PAGE 1 (captain + organizer): the players who belong to MY group
export default function GroupMembers() {
  const dispatch = useAppDispatch();
  const { members, membersLoading } = useAppSelector((s) => s.group);
  const { success, error } = useAppSelector((s) => s.auth);

  const [addPlayer, setAddPlayer] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [view, setView] = useState('grid'); // 'grid' | 'list'

  // view filters only
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = () => dispatch(fetchMembers({ search: query || undefined, page, limit: PAGE_SIZE }));
  useEffect(() => {
    load();
  }, [query, page]);

  useEffect(() => {
    if (success) {
      toast.success(success);
      dispatch(clearAuthSuccess());
      load();
    }
    if (error) {
      toast.error(error);
      dispatch(clearAuthError());
    }
  }, [success, error, dispatch]);

  const remove = async (p) => {
    setBusyId(p._id);
    try {
      await dispatch(removeMember(p._id)).unwrap();
      toast.success(`${p.userId?.name || 'Player'} removed from your group`);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
      setConfirmId(null);
      load();
    }
  };

  const totalPages = Math.max(1, Math.ceil((members.total || 0) / PAGE_SIZE));
  const items = members.items || [];
  const isAvailable = (p) => p.availability === 'Available';
  const isAway = (p) => !!p.availability && !isAvailable(p);

  const shown = useMemo(
    () =>
      items.filter(
        (p) =>
          (!role || p.playerType === role) &&
          (!city || p.personalInfo?.city === city) &&
          (!status || (status === 'available' ? isAvailable(p) : isAway(p)))
      ),
    [items, role, city, status]
  );

  const cities = useMemo(
    () => [...new Set(items.map((p) => p.personalInfo?.city).filter(Boolean))].sort(),
    [items]
  );
  const roles = Object.entries(TYPE_LABEL);
  const filtered = !!(role || status || city);
  const clearFilters = () => {
    setRole('');
    setStatus('');
    setCity('');
  };

  const availableCount = items.filter(isAvailable).length;
  const awayCount = items.filter(isAway).length;
  const first = items.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const last = (page - 1) * PAGE_SIZE + items.length;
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
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Internal Players</h1>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {members.total || 0}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Players in your private group. You can remove anyone at any time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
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

            <button
              type="button"
              onClick={() => setAddPlayer(true)}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
            >
              <UserPlus size={15} />
              Add players
            </button>
          </div>
        </div>

        {/* Summary strip */}
        {items.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Users size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Members</p>
                <p className="text-xl font-bold text-slate-900">{members.total || 0}</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <UserCheck size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Available (this page)</p>
                <p className="text-xl font-bold text-slate-900">{availableCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <MapPin size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Cities Represented</p>
                <p className="text-xl font-bold text-slate-900">{cities.length}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Chip active={!filtered} onClick={clearFilters} count={members.total || 0}>
              All players
            </Chip>
            {roles.map(([key, label]) => (
              <Chip
                key={key}
                active={role === key}
                onClick={() => setRole(role === key ? '' : key)}
                count={items.filter((p) => p.playerType === key).length}
              >
                {label}
              </Chip>
            ))}
            <Chip
              active={status === 'available'}
              onClick={() => setStatus(status === 'available' ? '' : 'available')}
              count={availableCount}
            >
              Available
            </Chip>
            <Chip
              active={status === 'away'}
              onClick={() => setStatus(status === 'away' ? '' : 'away')}
              count={awayCount}
            >
              Away
            </Chip>
            {filtered && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <FilterSelect
              label="City"
              value={city}
              onChange={setCity}
              options={cities.map((c) => [c, c])}
            />
            <FilterSelect label="Role" value={role} onChange={setRole} options={roles} />

            {/* View mode toggle */}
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
        </div>

        {/* Content: Skeleton / Empty / Grid / List */}
        {membersLoading && !items.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <PlayerCardSkeleton key={i} />
            ))}
          </div>
        ) : !shown.length ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Users size={22} />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              {filtered && items.length
                ? 'No player on this page matches these filters.'
                : query
                  ? 'No player matches your search.'
                  : 'Your group is empty.'}
            </p>
            {filtered && items.length ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 text-xs font-medium text-indigo-600 hover:underline"
              >
                Clear filters
              </button>
            ) : !query ? (
              <Link
                to="/dashboard/outsiders"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Find players to add
              </Link>
            ) : null}
          </div>
        ) : view === 'list' ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-400">
                    <th className="px-5 py-3 font-medium">Player</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">City</th>
                    <th className="px-5 py-3 font-medium">Teams</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {shown.map((p) => {
                    const name = p.userId?.name || 'Player';
                    const roleLabel = TYPE_LABEL[p.playerType] || 'Role not set';
                    const teams = p.teams?.length ?? p.teamCount;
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
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {p.userId?.email || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {p.personalInfo?.city || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                          {teams != null ? `${teams} ${teams === 1 ? 'Team' : 'Teams'}` : '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          {p.availability ? (
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                isAvailable(p)
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {p.availability}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {confirmId === p._id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => remove(p)}
                                disabled={busyId === p._id}
                                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                              >
                                {busyId === p._id ? '...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmId(null)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmId(p._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                            >
                              <UserMinus size={12} />
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {shown.map((p) => {
              const name = p.userId?.name || 'Player';
              const roleLabel = TYPE_LABEL[p.playerType] || 'Role not set';
              const teams = p.teams?.length ?? p.teamCount;
              return (
                <div
                  key={p._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                >
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-2">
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
                      {p.availability && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isAvailable(p)
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {p.availability}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Mail size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">{p.userId?.email || '—'}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={13} className="shrink-0 text-slate-400" />
                        <span>{p.personalInfo?.city || '—'}</span>
                      </p>
                      {teams != null && (
                        <p className="flex items-center gap-2">
                          <Users size={13} className="shrink-0 text-slate-400" />
                          <span className="font-medium text-slate-700">
                            {teams} {teams === 1 ? 'Team' : 'Teams'}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {confirmId === p._id ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rose-100 bg-rose-50/90 px-4 py-3">
                      <span className="text-[11px] font-medium text-rose-700">
                        Also leaves your teams.
                      </span>
                      <div className="ml-auto flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => remove(p)}
                          disabled={busyId === p._id}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {busyId === p._id ? '...' : 'Remove'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="px-4 pb-4">
                      <button
                        type="button"
                        onClick={() => setConfirmId(p._id)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50"
                      >
                        <UserMinus size={13} />
                        Remove player
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-700">{first}-{last}</span> of{' '}
            <span className="font-semibold text-slate-700">{members.total || 0}</span> players
          </span>
          {totalPages > 1 && (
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
          )}
        </div>
      </div>

      {addPlayer && (
        <InternalPlayerRegistration
          onClose={() => setAddPlayer(false)}
          onRegister={async (player) => {
            dispatch(registerPlayer(player));
          }}
        />
      )}
    </div>
  );
}