import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Plus,
  Shirt,
  X,
  Search,
  Users,
  ArrowRight,
  Lock,
  Image as ImageIcon,
  ChevronDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchTeams, createTeam } from '../../store/action/teams.action';
import { errMsg } from '../../utils/errMsg';

const inputCls =
  'h-10 w-full rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10';

const SORT_OPTIONS = [
  { value: 'name_asc', label: 'Name (A-Z)' },
  { value: 'players_desc', label: 'Most players' },
  { value: 'newest', label: 'Newest first' },
];

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'TM';

// Deterministic subtle accent gradient per team so cards feel distinct
const BADGE_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-sky-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-orange-500 to-amber-500',
  'from-rose-500 to-pink-500',
];
const badgeGradient = (seed = '') => {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) sum += seed.charCodeAt(i);
  return BADGE_GRADIENTS[sum % BADGE_GRADIENTS.length];
};

function TeamBadge({ name, logoUrl, size = 'md' }) {
  const [imgErr, setImgErr] = useState(false);
  const dim = size === 'lg' ? 'h-14 w-14 rounded-2xl text-base' : 'h-12 w-12 rounded-xl text-sm';

  useEffect(() => {
    setImgErr(false);
  }, [logoUrl]);

  if (logoUrl && !imgErr) {
    return (
      <img
        src={logoUrl}
        alt={name || 'Team logo'}
        onError={() => setImgErr(true)}
        className={`${dim} shrink-0 object-cover ring-1 ring-slate-200/80`}
      />
    );
  }

  return (
    <div
      className={`${dim} flex shrink-0 items-center justify-center bg-gradient-to-br ${badgeGradient(
        name
      )} font-bold text-white shadow-sm`}
    >
      {name?.trim() ? getInitials(name) : <Shirt size={size === 'lg' ? 24 : 20} />}
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status === 'active' || !status;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
        active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
      {active ? 'Active' : status}
    </span>
  );
}

function TeamCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-slate-200/70" />
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-200/70" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
        </div>
        <div className="h-5 w-14 rounded-full bg-slate-100" />
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <div className="h-3 w-24 rounded bg-slate-100" />
        <div className="h-3 w-16 rounded bg-slate-100" />
      </div>
    </div>
  );
}

// Captain + organizer: my teams. A team is a squad picked from MY group, and it is private to my group.
export default function TeamsList() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { list = [], listLoaded, listLoading } = useAppSelector((s) => s.teams);

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('name_asc');

  useEffect(() => {
    dispatch(fetchTeams());
  }, [dispatch]);

  const stats = useMemo(() => {
    const active = list.filter((t) => (t.status || 'active') === 'active').length;
    const totalPlayers = list.reduce((sum, t) => sum + (Number(t.playerCount) || 0), 0);
    return { total: list.length, active, totalPlayers };
  }, [list]);

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = list.filter((t) => {
      const matchName = !q || t.name?.toLowerCase().includes(q);
      const st = t.status || 'active';
      const matchStatus = statusFilter === 'all' || st === statusFilter;
      return matchName && matchStatus;
    });

    return [...rows].sort((a, b) => {
      if (sort === 'players_desc') return (b.playerCount || 0) - (a.playerCount || 0);
      if (sort === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [list, search, statusFilter, sort]);

  const create = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Team name must be at least 2 characters.');
      return;
    }
    setBusy(true);
    try {
      const res = await dispatch(
        createTeam({
          name: name.trim(),
          ...(logoUrl.trim() && { logoUrl: logoUrl.trim() }),
        })
      ).unwrap();
      toast.success('Team created. Now pick its players.');
      navigate(`/dashboard/teams/${res.data._id}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const resetForm = () => {
    setCreating(false);
    setName('');
    setLogoUrl('');
  };

  const isLoading = !listLoaded || listLoading;

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F9] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Teams</h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 shadow-sm">
                <Lock size={11} className="text-slate-400" />
                Private to group
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Build squads from your group members and manage rosters for upcoming matches.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            className={`inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition sm:self-auto ${
              creating
                ? 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                : 'bg-indigo-600 text-white shadow-indigo-600/20 hover:bg-indigo-700'
            }`}
          >
            {creating ? <X size={16} /> : <Plus size={16} />}
            {creating ? 'Close Form' : 'New Team'}
          </button>
        </div>

        {/* Summary stat strip */}
        {list.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Shirt size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Total Teams</p>
                <p className="text-xl font-bold text-slate-900">{stats.total}</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Active Squads</p>
                <p className="text-xl font-bold text-slate-900">{stats.active}</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Users size={18} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Roster Slots Filled</p>
                <p className="text-xl font-bold text-slate-900">{stats.totalPlayers}</p>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Create Team Panel with Live Preview */}
        {creating && (
          <form
            onSubmit={create}
            className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 via-white to-white px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Sparkles size={17} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Create a new team</h2>
                  <p className="text-xs text-slate-500">Pick players right after creating the squad.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Close create team form"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-5 p-5 lg:grid-cols-[1fr_260px]">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="team-name" className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Team Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Shirt size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="team-name"
                      required
                      minLength={2}
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`${inputCls} pl-9 pr-12`}
                      placeholder="e.g. Sunday Reds"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400">
                      {name.length}/60
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="team-logo" className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Logo URL <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <ImageIcon size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="team-logo"
                      type="url"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      className={`${inputCls} pl-9 pr-3`}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={busy || name.trim().length < 2}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busy ? 'Creating...' : 'Create & Pick Players'}
                    {!busy && <ArrowRight size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {/* Live card preview */}
              <div className="flex flex-col justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
                <span className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Live Preview
                </span>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">
                  <TeamBadge name={name} logoUrl={logoUrl.trim()} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {name.trim() || 'Your Team Name'}
                    </p>
                    <p className="text-xs text-slate-400">0 players · Private</p>
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Filter & Sort Toolbar */}
        {list.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams by name..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              {['all', 'active', 'inactive'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                    statusFilter === st
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-slate-600 shadow-sm outline-none transition hover:border-slate-300 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        )}

        {/* Loading / Empty / Grid */}
        {isLoading && !list.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <TeamCardSkeleton key={i} />
            ))}
          </div>
        ) : !list.length ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Shirt size={26} />
            </div>
            <h3 className="text-base font-bold text-slate-800">No teams yet</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Create your first private team and start picking players from your group.
            </p>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={16} />
              Create your first team
            </button>
          </div>
        ) : !filteredTeams.length ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No teams match your current filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
              className="mt-3 text-sm font-medium text-indigo-600 hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredTeams.map((t) => (
              <Link
                key={t._id}
                to={`/dashboard/teams/${t._id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <TeamBadge name={t.name} logoUrl={t.logoUrl} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-slate-800 transition-colors group-hover:text-indigo-600">
                        {t.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Users size={12} className="text-slate-400" />
                        {t.playerCount} player{t.playerCount === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={t.status} />
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-medium">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Lock size={11} />
                    Private squad
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-600">
                    Manage roster
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}