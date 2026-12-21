import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Users, Send, CheckCircle2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { browseTeams, fetchMyRequests, sendJoinRequest } from '../../store/action/membership.action';
import { getMyProfile } from '../../store/action/player.action';

const PAGE_SIZE = 12;
const MAX_ROSTER = 25; // same limit as the backend

const idOf = (v) => (v && typeof v === 'object' ? v._id : v);

export default function FindTeams() {
  const dispatch = useAppDispatch();
  const { browse, browseLoading, myRequests } = useAppSelector((s) => s.membership);
  const profile = useAppSelector((s) => s.players.profile);

  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');     // debounced value
  const [page, setPage] = useState(1);
  const [sendingId, setSendingId] = useState(null);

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

  const action = (team) => {
    if (myTeamId && String(myTeamId) === String(team._id))
      return <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600"><CheckCircle2 size={14} /> Your team</span>;
    if (myTeamId)
      return <button disabled className="w-full rounded-lg bg-slate-100 text-slate-400 text-sm py-2 cursor-not-allowed">Leave your team first</button>;
    if (pendingTeamIds.has(String(team._id)))
      return <button disabled className="w-full rounded-lg bg-amber-50 text-amber-600 text-sm py-2 cursor-not-allowed">Request pending</button>;
    if (team.playerCount >= MAX_ROSTER)
      return <button disabled className="w-full rounded-lg bg-slate-100 text-slate-400 text-sm py-2 cursor-not-allowed">Team is full</button>;
    return (
      <button
        onClick={() => requestToJoin(team)}
        disabled={sendingId === team._id}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-medium py-2 transition"
      >
        <Send size={14} /> {sendingId === team._id ? 'Sending...' : 'Request to join'}
      </button>
    );
  };

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Find a team</h1>
          <p className="text-sm text-slate-500">Send a request. The captain approves or rejects it.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
      </div>

      {myTeamId && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          You are already in a team. To join another one, leave your current team first (My Team page).
        </div>
      )}

      {browseLoading && !browse.items.length ? (
        <p className="text-sm text-slate-500">Loading teams...</p>
      ) : !browse.items.length ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No teams found{query ? ` for "${query}"` : ''}.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {browse.items.map((team) => (
            <div key={team._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3">
                {team.logoUrl ? (
                  <img src={team.logoUrl} alt="" className="h-12 w-12 rounded-xl object-cover" />
                ) : (
                  <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    {team.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{team.name}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1"><Users size={12} /> {team.playerCount} players</p>
                </div>
              </div>
              {action(team)}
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
