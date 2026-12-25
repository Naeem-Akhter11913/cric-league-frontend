import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut, Search, Send, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyGroup, fetchDirectory, fetchMyRequests, requestToJoin, leaveGroup, fetchMyInvites } from '../../store/action/group.action';
import { getMyProfile } from '../../store/action/player.action';
import { errMsg, ROLE_LABEL } from '../../utils/errMsg';

const PAGE_SIZE = 12;

export default function MyGroup() {
  const dispatch = useAppDispatch();
  const { myGroup, myGroupLoaded, directory, directoryLoading, myRequests, myInvites } = useAppSelector((s) => s.group);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    dispatch(fetchMyGroup());
    dispatch(fetchMyRequests());
    dispatch(fetchMyInvites({ status: 'pending' }));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  // the directory is only needed while the player has no group
  useEffect(() => {
    if (myGroupLoaded && !myGroup) dispatch(fetchDirectory({ search: query || undefined, page, limit: PAGE_SIZE }));
  }, [myGroupLoaded, myGroup, query, page]);

  const pendingOwnerIds = useMemo(
    () => new Set(myRequests.filter((r) => r.status === 'pending').map((r) => r.ownerId?._id)),
    [myRequests]
  );

  const sendRequest = async (owner) => {
    setBusyId(owner._id);
    try {
      await dispatch(requestToJoin({ ownerId: owner._id })).unwrap();
      toast.success(`Request sent to ${owner.name}`);
      dispatch(fetchMyRequests());
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
    }
  };

  const doLeave = async () => {
    setBusyId('leave');
    try {
      await dispatch(leaveGroup()).unwrap();
      toast.success('You left the group');
      dispatch(fetchMyGroup());
      dispatch(getMyProfile());
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyId(null);
      setConfirmLeave(false);
    }
  };

  if (!myGroupLoaded) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

  /* ---------------- I am in a group ---------------- */
  if (myGroup) {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6">
        <h1 className="mb-5 text-xl font-bold text-slate-800">My group</h1>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Users size={22} /></div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800 truncate">{myGroup.name}</p>
              <p className="text-sm text-slate-500">{ROLE_LABEL[myGroup.role] || 'Group owner'}</p>
            </div>
          </div>
          {!confirmLeave ? (
            <button onClick={() => setConfirmLeave(true)} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
              <LogOut size={14} /> Leave group
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">You will also leave its teams.</span>
              <button onClick={doLeave} disabled={busyId === 'leave'} className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm text-white disabled:opacity-60">{busyId === 'leave' ? '...' : 'Yes, leave'}</button>
              <button onClick={() => setConfirmLeave(false)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600">No</button>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm text-slate-500">You can be in one group at a time. The captain or organizer can also remove you at any time.</p>
      </div>
    );
  }

  /* ---------------- no group yet: ask a captain / organizer ---------------- */
  const totalPages = Math.max(1, Math.ceil((directory.total || 0) / PAGE_SIZE));
  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Join a group</h1>
          <p className="text-sm text-slate-500">Ask a captain or organizer to add you. They can also invite you.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search captains / organizers..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300" />
        </div>
      </div>

      {myInvites.length > 0 && (
        <Link to="/dashboard/invitations" className="mb-4 block rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 hover:bg-amber-100">
          You have {myInvites.length} invitation{myInvites.length > 1 ? 's' : ''} waiting. Open Invitations.
        </Link>
      )}

      {!directory.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          {directoryLoading ? 'Loading...' : 'No captain or organizer found.'}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {directory.items.map((o) => (
            <div key={o._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">{o.name.slice(0, 2).toUpperCase()}</div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{o.name}</p>
                  <p className="text-xs text-slate-500">{ROLE_LABEL[o.role]} · {o.memberCount} player{o.memberCount === 1 ? '' : 's'}</p>
                </div>
              </div>
              {pendingOwnerIds.has(o._id) ? (
                <button disabled className="w-full rounded-lg bg-amber-50 py-2 text-sm text-amber-600 cursor-not-allowed">Request pending</button>
              ) : (
                <button onClick={() => sendRequest(o)} disabled={busyId === o._id}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60">
                  <Send size={14} /> {busyId === o._id ? 'Sending...' : 'Request to join'}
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