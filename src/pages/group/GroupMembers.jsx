import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, UserMinus, UserPlus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMembers, removeMember } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';

const PAGE_SIZE = 20;

// PAGE 1 (captain + organizer): the players who belong to MY group
export default function GroupMembers() {
  const dispatch = useAppDispatch();
  const { members, membersLoading } = useAppSelector((s) => s.group);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState(null);
  const [busyId, setBusyId] = useState(null);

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

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Internal players <span className="text-slate-400 font-normal">({members.total})</span></h1>
          <p className="text-sm text-slate-500">Players in your group. You can remove anyone at any time.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search players..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <Link to="/dashboard/outsiders" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500">
            <UserPlus size={14} /> Add players
          </Link>
        </div>
      </div>

      {!members.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {membersLoading ? 'Loading...' : (
            <>
              {query ? 'No player matches your search.' : 'Your group is empty.'}{' '}
              {!query && <Link to="/dashboard/outsiders" className="text-indigo-600 hover:underline">Find players to add</Link>}
            </>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
          {members.items.map((p) => (
            <div key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 shrink-0 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-semibold">
                  {(p.userId?.name || '?').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{p.userId?.name || 'Player'}</p>
                  <p className="text-xs text-slate-500">
                    {TYPE_LABEL[p.playerType] || 'Role not set'}
                    {p.personalInfo?.city ? ` · ${p.personalInfo.city}` : ''}
                    {p.availability && p.availability !== 'Available' ? ` · ${p.availability}` : ''}
                  </p>
                </div>
              </div>

              {confirmId === p._id ? (
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-xs text-slate-500">They also leave your teams.</span>
                  <button onClick={() => remove(p)} disabled={busyId === p._id} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs text-white disabled:opacity-60">{busyId === p._id ? '...' : 'Remove'}</button>
                  <button onClick={() => setConfirmId(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600">No</button>
                </div>
              ) : (
                <button onClick={() => setConfirmId(p._id)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50">
                  <UserMinus size={13} /> Remove
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Previous</button>
          <span className="text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}