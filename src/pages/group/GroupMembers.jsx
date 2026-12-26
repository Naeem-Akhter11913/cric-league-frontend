import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronDown, Mail, MapPin, Search, UserMinus, UserPlus, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMembers, removeMember } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';
import InternalPlayerRegistration from '../../components/InternalPlayerRegistration';
import { registerPlayer } from '../../store/action/auth.action';
import { clearAuthError, clearAuthSuccess } from '../../store/Slice/authSlice';

const PAGE_SIZE = 20;

const AVATAR_COLORS = ['bg-emerald-500', 'bg-orange-500', 'bg-purple-500', 'bg-blue-500', 'bg-amber-500', 'bg-cyan-600', 'bg-indigo-600'];
const avatarColor = (s = '') => AVATAR_COLORS[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
const initials = (name = '?') => name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const roleColor = (label = '') =>
  /all/i.test(label) ? 'bg-indigo-600' : /bat/i.test(label) ? 'bg-teal-600' : /keep/i.test(label) ? 'bg-cyan-500' : 'bg-slate-500';

const Chip = ({ active, onClick, children }) => (
  <button type="button" onClick={onClick} aria-pressed={active}
    className={`rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
    {children}
  </button>
);

const FilterSelect = ({ label, value, onChange, options }) => (
  <div className="relative">
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
      className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300">
      <option value="">{label}: All</option>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
    <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
  </div>
);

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
  // view filters only
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const load = () => dispatch(fetchMembers({ search: query || undefined, page, limit: PAGE_SIZE }));
  useEffect(() => { load(); }, [query, page]);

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
  useEffect(() => {
    if (success) {
      toast.success(success)
      dispatch(clearAuthSuccess());
      load()
    }
    if (error) {
      toast.error(error)
      dispatch(clearAuthError())
    }
  }, [success, dispatch,error])

  // Filters and their counts work on the players of the current page
  const items = members.items;
  const isAvailable = (p) => p.availability === 'Available';
  const isAway = (p) => !!p.availability && !isAvailable(p);
  const shown = items.filter((p) =>
    (!role || p.playerType === role) &&
    (!city || p.personalInfo?.city === city) &&
    (!status || (status === 'available' ? isAvailable(p) : isAway(p))));
  const cities = [...new Set(items.map((p) => p.personalInfo?.city).filter(Boolean))].sort();
  const roles = Object.entries(TYPE_LABEL);
  const filtered = !!(role || status || city);
  const first = items.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const last = (page - 1) * PAGE_SIZE + items.length;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1);
  const pageBtn = 'h-8 min-w-8 rounded-lg border px-3 text-sm disabled:opacity-40';

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-4 sm:p-6">
      <div className="mb-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            Internal players
            <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-sm font-semibold text-white">({members.total || 0})</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">Players in your group. You can remove anyone at any time.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search players..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <button type="button" onClick={() => setAddPlayer(true)} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">
            <UserPlus size={14} /> Add players
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Chip active={!filtered} onClick={() => { setRole(''); setStatus(''); setCity(''); }}>All players ({members.total || 0})</Chip>
          {roles.map(([key, label]) => (
            <Chip key={key} active={role === key} onClick={() => setRole(role === key ? '' : key)}>
              {label} ({items.filter((p) => p.playerType === key).length})
            </Chip>
          ))}
          <Chip active={status === 'available'} onClick={() => setStatus(status === 'available' ? '' : 'available')}>Available ({items.filter(isAvailable).length})</Chip>
          <Chip active={status === 'away'} onClick={() => setStatus(status === 'away' ? '' : 'away')}>Away ({items.filter(isAway).length})</Chip>
        </div>
        <div className="flex gap-2">
          <FilterSelect label="City" value={city} onChange={setCity} options={cities.map((c) => [c, c])} />
          <FilterSelect label="Role" value={role} onChange={setRole} options={roles} />
        </div>
      </div>

      {!shown.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {membersLoading ? 'Loading...' : filtered && items.length ? 'No player on this page matches these filters.' : (
            <>
              {query ? 'No player matches your search.' : 'Your group is empty.'}{' '}
              {!query && <Link to="/dashboard/outsiders" className="text-indigo-600 hover:underline">Find players to add</Link>}
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {shown.map((p) => {
            const name = p.userId?.name || 'Player';
            const teams = p.teams?.length ?? p.teamCount;
            return (
              <div key={p._id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex-1 p-4">
                  <div className="flex items-center gap-3">
                    <div className={`h-11 w-11 shrink-0 rounded-full flex items-center justify-center text-sm font-semibold text-white ${avatarColor(name)}`}>
                      {initials(name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{name}</p>
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium text-white ${roleColor(TYPE_LABEL[p.playerType])}`}>
                        {TYPE_LABEL[p.playerType] || 'Role not set'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2"><Mail size={13} className="shrink-0" /><span className="truncate">{p.userId?.email || '—'}</span></span>
                      {p.availability && (
                        <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${isAvailable(p) ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />{p.availability}
                        </span>
                      )}
                    </div>
                    <p className="flex items-center gap-2"><MapPin size={13} />{p.personalInfo?.city || '—'}</p>
                    {teams != null && <p className="flex items-center gap-2"><Users size={13} />{teams} {teams === 1 ? 'Team' : 'Teams'}</p>}
                  </div>
                </div>

                {confirmId === p._id ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rose-100 bg-rose-50 px-3 py-3">
                    <span className="text-xs text-rose-700">They also leave your teams.</span>
                    <div className="ml-auto flex gap-2">
                      <button onClick={() => remove(p)} disabled={busyId === p._id} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs text-white disabled:opacity-60">{busyId === p._id ? '...' : 'Remove'}</button>
                      <button onClick={() => setConfirmId(null)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 pb-4">
                    <button onClick={() => setConfirmId(p._id)} className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50">
                      <UserMinus size={13} /> Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">Showing {first}-{last} of {members.total || 0} players</span>
        {totalPages > 1 && (
          <div className="mx-auto flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={`${pageBtn} border-slate-200 bg-white`}>Previous</button>
            {pages.map((n) => (
              <button key={n} onClick={() => setPage(n)} className={`${pageBtn} ${n === page ? 'border-indigo-300 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white'}`}>{n}</button>
            ))}
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className={`${pageBtn} border-slate-200 bg-white`}>Next</button>
          </div>
        )}
      </div>

      {addPlayer && (
        <InternalPlayerRegistration
          onClose={() => setAddPlayer(false)}
          onRegister={async (player) => {
            // call your API here
            dispatch(registerPlayer(player));
          }}
        />
      )}
    </div>
  );
}