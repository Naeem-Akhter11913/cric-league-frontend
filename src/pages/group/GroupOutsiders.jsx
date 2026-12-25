import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, UserPlus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchOutsiders, fetchSentInvites, fetchIncoming, sendInvite, cancelInvite } from '../../store/action/group.action';
import { errMsg, TYPE_LABEL } from '../../utils/errMsg';

const PAGE_SIZE = 20;
const TYPES = [
  { value: '', label: 'All' }, { value: 'batter', label: 'Batters' }, { value: 'bowler', label: 'Bowlers' },
  { value: 'all_rounder', label: 'All-rounders' }, { value: 'wicket_keeper', label: 'Keepers' },
];

// PAGE 2 (captain + organizer): players who belong to nobody yet. Invite them; once they accept they are internal.
export default function GroupOutsiders() {
  const dispatch = useAppDispatch();
  const { outsiders, outsidersLoading, sentInvites, incoming } = useAppSelector((s) => s.group);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchOutsiders({ search: query || undefined, playerType: type || undefined, page, limit: PAGE_SIZE }));
  }, [query, type, page]);

  useEffect(() => {
    dispatch(fetchSentInvites({ status: 'pending' }));
    dispatch(fetchIncoming({ status: 'pending' }));
  }, []);

  const inviteOf = useMemo(() => Object.fromEntries(sentInvites.map((i) => [i.playerId?._id, i])), [sentInvites]);
  const askedToJoin = useMemo(() => new Set(incoming.map((r) => r.playerId?._id)), [incoming]);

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

  const action = (p) => {
    if (askedToJoin.has(p._id)) {
      return <Link to="/dashboard/group-requests" className="block text-center rounded-lg bg-amber-50 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100">Asked to join. Review</Link>;
    }
    const sent = inviteOf[p._id];
    if (sent) {
      return (
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">Invited</span>
          <button onClick={() => cancel(sent, p._id)} disabled={busyId === p._id} className="text-xs text-slate-500 hover:underline disabled:opacity-50">Cancel</button>
        </div>
      );
    }
    return (
      <button onClick={() => invite(p)} disabled={busyId === p._id}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60">
        <UserPlus size={14} /> {busyId === p._id ? 'Sending...' : 'Invite to my group'}
      </button>
    );
  };

  const totalPages = Math.max(1, Math.ceil((outsiders.total || 0) / PAGE_SIZE));

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Outside players <span className="text-slate-400 font-normal">({outsiders.total})</span></h1>
          <p className="text-sm text-slate-500">Players who are not in any group. Once they accept, they are treated like your internal players.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search players..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button key={t.value} onClick={() => { setType(t.value); setPage(1); }}
            className={`rounded-full border px-3 py-1 text-sm transition ${type === t.value ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{t.label}</button>
        ))}
      </div>

      {!outsiders.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {outsidersLoading ? 'Loading...' : 'No outside players match your search.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {outsiders.items.map((p) => (
            <div key={p._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-semibold">{(p.userId?.name || '?').slice(0, 2).toUpperCase()}</div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{p.userId?.name || 'Player'}</p>
                  <p className="text-xs text-slate-500">{TYPE_LABEL[p.playerType] || 'Role not set'}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                {p.battingStyle && <span className="rounded-full bg-slate-100 px-2 py-1">Bat: {p.battingStyle.replace('_', ' ')}</span>}
                {p.bowlingStyle && <span className="rounded-full bg-slate-100 px-2 py-1">Bowl: {p.bowlingStyle}</span>}
                {p.isWicketKeeper && <span className="rounded-full bg-slate-100 px-2 py-1">Keeper</span>}
                {p.personalInfo?.city && <span className="rounded-full bg-slate-100 px-2 py-1">{p.personalInfo.city}</span>}
              </div>
              <div className="mt-auto">{action(p)}</div>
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