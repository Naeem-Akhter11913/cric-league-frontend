import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Pencil, Trash2, UserMinus, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchMyTeam, createMyTeam, updateMyTeam, deleteMyTeam, errMsg } from '../../store/action/captain.action';
import { removeTeamPlayer } from '../../store/action/membership.action';

const MAX_ROSTER = 25;
const TYPE_LABEL = { batter: 'Batter', bowler: 'Bowler', all_rounder: 'All-rounder', wicket_keeper: 'Wicket-keeper' };
const inputCls = 'w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';

// logoUrl must be a real URL (or empty) - the backend rejects anything else
const toPayload = (f) => ({ name: f.name.trim(), ...(f.logoUrl.trim() && { logoUrl: f.logoUrl.trim() }) });

function TeamForm({ initial, submitLabel, busy, onSubmit, onCancel }) {
  const [f, setF] = useState(initial);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(toPayload(f)); }} className="space-y-4">
      <label className="block">
        <span className="block text-xs font-medium text-slate-500 mb-1.5">Team name</span>
        <input required minLength={2} maxLength={60} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} />
      </label>
      <label className="block">
        <span className="block text-xs font-medium text-slate-500 mb-1.5">Logo URL (optional)</span>
        <input type="url" placeholder="https://..." value={f.logoUrl} onChange={(e) => setF({ ...f, logoUrl: e.target.value })} className={inputCls} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60">{busy ? 'Saving...' : submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">Cancel</button>}
      </div>
    </form>
  );
}

export default function MyTeam() {
  const dispatch = useAppDispatch();
  const { myTeam, teamLoaded, teamLoading } = useAppSelector((s) => s.captain);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [removeId, setRemoveId] = useState(null);

  useEffect(() => { dispatch(fetchMyTeam()); }, []);

  const run = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); if (okMsg) toast.success(okMsg); return true; }
    catch (e) { toast.error(errMsg(e)); return false; }
    finally { setBusy(false); }
  };

  const create = (payload) => run(async () => { await dispatch(createMyTeam(payload)).unwrap(); await dispatch(fetchMyTeam()); }, 'Team created');
  const save = async (payload) => { if (await run(async () => { await dispatch(updateMyTeam(payload)).unwrap(); await dispatch(fetchMyTeam()); }, 'Team updated')) setEditing(false); };
  const remove = () => run(() => dispatch(deleteMyTeam()).unwrap(), 'Team deleted');
  const kick = async (playerId) => {
    await run(async () => { await dispatch(removeTeamPlayer(playerId)).unwrap(); await dispatch(fetchMyTeam()); }, 'Player removed');
    setRemoveId(null);
  };

  if (!teamLoaded && teamLoading) return <div className="p-6 text-sm text-slate-500">Loading...</div>;

  /* ---------- no team yet ---------- */
  if (teamLoaded && !myTeam) {
    return (
      <div className="h-full overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-slate-800">Create your team</h1>
          <p className="mb-5 text-sm text-slate-500">You can captain one team. Players join by sending you a request.</p>
          <TeamForm initial={{ name: '', logoUrl: '' }} submitLabel="Create team" busy={busy} onSubmit={create} />
        </div>
      </div>
    );
  }
  if (!myTeam) return null;

  /* ---------- team page ---------- */
  const roster = myTeam.players || [];
  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6 space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {editing ? (
          <TeamForm initial={{ name: myTeam.name, logoUrl: myTeam.logoUrl || '' }} submitLabel="Save" busy={busy} onSubmit={save} onCancel={() => setEditing(false)} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {myTeam.logoUrl ? <img src={myTeam.logoUrl} alt="" className="h-14 w-14 rounded-xl object-cover" /> : (
                <div className="h-14 w-14 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-lg font-bold">{myTeam.name.slice(0, 2).toUpperCase()}</div>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-slate-800 truncate">{myTeam.name}</h1>
                <p className="text-sm text-slate-500 flex items-center gap-1"><Users size={14} /> {roster.length} / {MAX_ROSTER} players</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"><Pencil size={14} /> Edit</button>
              {!confirmDelete ? (
                <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><Trash2 size={14} /> Delete</button>
              ) : (
                <>
                  <button onClick={remove} disabled={busy} className="rounded-lg bg-rose-600 px-3 py-2 text-sm text-white disabled:opacity-60">Yes, delete team</button>
                  <button onClick={() => setConfirmDelete(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600">No</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <h2 className="font-semibold text-slate-700">Roster</h2>
          <Link to="/dashboard/join-requests" className="text-sm text-indigo-600 hover:underline">Join requests</Link>
        </div>
        {!roster.length ? (
          <p className="p-8 text-center text-sm text-slate-500">No players yet. Players will appear here once you approve their join requests.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {roster.map((p) => (
              <div key={p._id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 truncate">{p.userId?.name || 'Player'}</p>
                  <p className="text-xs text-slate-500">{TYPE_LABEL[p.playerType] || 'Role not set'}</p>
                </div>
                {removeId === p._id ? (
                  <div className="flex items-center gap-2">
                    <button onClick={() => kick(p._id)} disabled={busy} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs text-white disabled:opacity-60">Remove</button>
                    <button onClick={() => setRemoveId(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600">No</button>
                  </div>
                ) : (
                  <button onClick={() => setRemoveId(p._id)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"><UserMinus size={13} /> Remove</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
